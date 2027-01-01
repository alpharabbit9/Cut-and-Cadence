// Lab figures on a throttled phone profile: node scripts/perf.mjs (production server on BASE_URL)
import { chromium } from "@playwright/test";
const base = process.env.BASE_URL ?? "http://localhost:3100";
const browser = await chromium.launch();
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
for (const route of ["/", "/services", "/gallery", "/book"]) {
  const runs = [];
  for (let run = 0; run < 3; run++) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const bytes = { Script: 0, Image: 0, Font: 0, Stylesheet: 0, Document: 0 };
    const kinds = new Map();
    cdp.on("Network.responseReceived", (e) => kinds.set(e.requestId, e.type));
    cdp.on("Network.loadingFinished", (e) => { const kind = kinds.get(e.requestId); if (kind in bytes) bytes[kind] += e.encodedDataLength; });
    await page.addInitScript(() => {
      window.__p = { lcp: 0, el: "", cls: 0, tbt: 0 };
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__p.lcp = e.startTime; window.__p.el = e.element?.tagName + "." + (e.element?.className ?? ""); })).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__p.cls += e.value; })).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__p.tbt += Math.max(0, e.duration - 50); })).observe({ type: "longtask", buffered: true });
    });
    await page.goto(base + route, { waitUntil: "load" });
    await page.waitForTimeout(1800);
    runs.push({ ...(await page.evaluate(() => window.__p)), ...bytes });
    await context.close();
  }
  const kb = (key) => Math.round(median(runs.map((r) => r[key])) / 1024);
  console.log(`${route} LCP ${Math.round(median(runs.map((r) => r.lcp)))}ms (${runs[0].el.slice(0, 40)}) CLS ${median(runs.map((r) => r.cls)).toFixed(3)} TBT ${Math.round(median(runs.map((r) => r.tbt)))}ms | KB js ${kb("Script")} img ${kb("Image")} font ${kb("Font")} css ${kb("Stylesheet")} html ${kb("Document")}`);
}
await browser.close();
