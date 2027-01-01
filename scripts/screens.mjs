// Visual QA helper: node scripts/screens.mjs <route,..> <width,..> <theme,..> [name]
// Captures full-page screenshots into .artifacts/ and reports overflow and console errors.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const [routes = "/", widths = "390,768,1440", themes = "light,dark", tag = ""] = process.argv.slice(2);
const base = process.env.BASE_URL ?? "http://localhost:3000";
mkdirSync(".artifacts", { recursive: true });
const browser = await chromium.launch();

async function shoot(route, width, theme) {
  const context = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 900 }, colorScheme: theme, hasTouch: width < 1000 });
  const page = await context.newPage();
  const problems = [];
  page.on("console", (message) => message.type() === "error" && problems.push(message.text().slice(0, 300)));
  page.on("pageerror", (error) => problems.push(String(error).slice(0, 300)));
  await page.goto(base + route, { waitUntil: "load" });
  await page.waitForTimeout(900);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(90);
  }
  await page.waitForFunction(() => [...document.images].every((i) => i.complete || !i.offsetParent), null, { timeout: 15000 }).catch(() => problems.push("images still pending"));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(700);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth && i.offsetParent).map((i) => i.src));
  const slug = route.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";
  const path = `.artifacts/${slug}-${width}-${theme}${tag && `-${tag}`}.jpg`;
  await page.screenshot({ path, fullPage: true, type: "jpeg", quality: 80 });
  console.log(`${path} h=${height} overflow=${overflow} broken=${broken.length} ${problems.length ? "ERRORS " + [...new Set(problems)].join(" | ") : "console clean"}`);
  await context.close();
}

const jobs = routes.split(",").flatMap((r) => widths.split(",").flatMap((w) => themes.split(",").map((t) => [r, Number(w), t])));
const worker = async () => { while (jobs.length) await shoot(...jobs.shift()); };
await Promise.all([worker(), worker(), worker()]);
await browser.close();
