// Captures the theme reveal frozen mid-way in both directions: node scripts/theme-frame.mjs [route]
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
mkdirSync(".artifacts", { recursive: true });
const browser = await chromium.launch();
await Promise.all([1440, 390].map(async (width) => {
  const page = await browser.newPage({ viewport: { width, height: 844 }, colorScheme: "light" });
  await page.goto((process.env.BASE_URL ?? "http://localhost:3000") + (process.argv[2] ?? "/"));
  await page.waitForTimeout(1500);
  const cdp = await page.context().newCDPSession(page);
  for (const to of ["dark", "light"]) {
    await cdp.send("Animation.enable");
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 0.02 });
    await page.getByRole("switch").click();
    await page.waitForTimeout(3200);
    const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
    (await import("node:fs")).writeFileSync(`.artifacts/reveal-${width}-to-${to}.jpg`, Buffer.from(data, "base64"));
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 50 });
    await page.waitForFunction(() => !document.documentElement.hasAttribute("data-theme-reveal"));
  }
  await page.close();
}));
await browser.close();
