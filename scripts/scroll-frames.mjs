// Viewport frames while scrolling: node scripts/scroll-frames.mjs <route> <width> <theme> <y or #id+offset,...>
import { chromium } from "@playwright/test";
const [route = "/", width = "1440", theme = "light", stops = "0"] = process.argv.slice(2);
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: Number(width), height: Number(width) < 700 ? 844 : 900 }, colorScheme: theme });
page.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log(m.type(), m.text().slice(0, 300)));
page.on("pageerror", (e) => console.log(String(e).slice(0, 300)));
await page.goto((process.env.BASE_URL ?? "http://localhost:3100") + route);
await page.waitForTimeout(1200);
for (const [index, stop] of stops.split(",").entries()) {
  const y = await page.evaluate((s) => { const [id, offset = "0"] = s.split(":"); return id.startsWith("#") ? document.querySelector(id).getBoundingClientRect().top + scrollY + Number(offset) : Number(s); }, stop);
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await page.waitForTimeout(stop.startsWith("#booking") ? 7000 : 1300);
  await page.screenshot({ path: `.artifacts/f${index}.jpg`, type: "jpeg", quality: 80 });
}
console.log("3D live:", await page.evaluate(() => document.querySelector(".tool-scene")?.dataset.live));
await browser.close();
