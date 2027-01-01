// Release sweep: every route at six widths, both themes, 200% zoom and enlarged text, plus every internal link and asset.
import { chromium } from "@playwright/test";
const base = process.env.BASE_URL ?? "http://localhost:3100";
const routes = ["/", "/services", "/team", "/gallery", "/studio", "/book", "/book?service=cut&barber=malik", "/studio-preview"];
const browser = await chromium.launch();
const failures = [];
const links = new Set();
let checks = 0;
const inspect = async (page, label) => {
  checks++;
  const found = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const clipped = [...document.querySelectorAll("h1,h2,h3,p,a,button,dt,dd,label")].filter((node) => {
      const box = node.getBoundingClientRect();
      return box.width > 2 && box.height > 2 && !node.closest(".sr-only") && getComputedStyle(node).visibility !== "hidden" && (box.right > width + 1 || box.left < -1);
    }).map((node) => `${node.tagName} "${node.textContent.trim().slice(0, 30)}"`);
    const tiny = [...document.querySelectorAll("p,a,button,li,dt,dd,span")].filter((node) => node.offsetParent && [...node.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && parseFloat(getComputedStyle(node).fontSize) < 12).map((node) => node.textContent.trim().slice(0, 30));
    return { overflow: document.documentElement.scrollWidth - width, clipped: clipped.slice(0, 4), tiny: tiny.slice(0, 4), h1: document.querySelectorAll("h1").length };
  });
  if (found.overflow > 0 || found.clipped.length || found.tiny.length || found.h1 !== 1) failures.push(`${label} ${JSON.stringify(found)}`);
};
const jobs = routes.flatMap((route) => ["light", "dark"].map((theme) => [route, theme]));
const worker = async () => {
  while (jobs.length) {
    const [route, theme] = jobs.shift();
    const page = await browser.newPage({ colorScheme: theme, reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    page.on("console", (m) => m.type() === "error" && failures.push(`${route} ${theme} console: ${m.text().slice(0, 200)}`));
    page.on("pageerror", (e) => failures.push(`${route} ${theme} ${e}`));
    page.on("request", (r) => !r.url().startsWith(base) && !/^(data|blob):/.test(r.url()) && failures.push(`${route} outside request ${r.url()}`));
    await page.goto(base + route);
    for (const width of [1440, 1024, 768, 390, 375, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.waitForTimeout(250);
      await inspect(page, `${route} ${theme} ${width}`);
    }
    // 200% zoom of a 1280px window is a 640px layout viewport.
    await page.setViewportSize({ width: 640, height: 450 });
    await page.waitForTimeout(250);
    await inspect(page, `${route} ${theme} zoom200`);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addStyleTag({ content: "html{font-size:200%!important}" });
    await page.waitForTimeout(250);
    await inspect(page, `${route} ${theme} text200`);
    for (const url of await page.evaluate(() => [...document.querySelectorAll("a[href],img[src],link[href]")].map((n) => n.currentSrc || n.href || n.src))) links.add(url);
    await page.close();
  }
};
await Promise.all([worker(), worker(), worker()]);
await browser.close();
for (const url of links) {
  if (!url.startsWith(base)) { if (/^http/.test(url)) failures.push(`outside link ${url}`); continue; }
  const response = await fetch(url);
  const hash = new URL(url).hash.slice(1);
  if (!response.ok) failures.push(`${response.status} ${url}`);
  else if (hash && !(await response.text()).includes(`id="${hash}"`)) failures.push(`missing #${hash} ${url}`);
}
console.log(`${checks} layouts and ${links.size} links/assets checked, ${failures.length} problems`);
console.log([...new Set(failures)].slice(0, 50).join("\n"));
process.exitCode = failures.length ? 1 : 0;
