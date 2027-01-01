// Captures every booking step: node scripts/booking-screens.mjs <width,..> <theme,..>
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
const [widths = "1440,390", themes = "dark,light"] = process.argv.slice(2);
const base = process.env.BASE_URL ?? "http://localhost:3100";
mkdirSync(".artifacts", { recursive: true });
const browser = await chromium.launch();
await Promise.all(widths.split(",").flatMap((w) => themes.split(",").map(async (theme) => {
  const page = await browser.newPage({ viewport: { width: Number(w), height: Number(w) < 700 ? 844 : 900 }, colorScheme: theme });
  const shot = async (name) => { await page.waitForTimeout(700); await page.screenshot({ path: `.artifacts/book-${name}-${w}-${theme}.jpg`, type: "jpeg", quality: 80, fullPage: Number(w) < 700 && name !== "3" }); };
  const go = () => page.getByRole("button", { name: "Continue" }).click();
  await page.goto(`${base}/book`); await page.getByRole("radio", { name: /Precision Cut/ }).check({ force: true }); await shot("1");
  await go(); await page.getByRole("radio", { name: /Any available/ }).check({ force: true }); await shot("2");
  await go(); await page.getByRole("button", { name: /First available/ }).click(); await shot("3");
  await go(); await shot("4");
  await page.getByRole("checkbox").check(); await page.getByRole("button", { name: "Confirm demo" }).click(); await shot("5");
  await page.goto(`${base}/book?service=cut&barber=malik`); await page.getByRole("radio", { name: /^Wednesday/ }).check({ force: true }); await shot("empty");
  await page.close();
})));
await browser.close();
