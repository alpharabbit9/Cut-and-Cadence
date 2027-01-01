import { expect, test, type Page } from "@playwright/test";

const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme);
const supportsTransitions = (page: Page) => page.evaluate(() => typeof document.startViewTransition === "function");

/** Freezes the reveal and reads the clip-path animation driving the new snapshot. */
const readReveal = (page: Page) =>
  page.evaluate(async () => {
    const deadline = performance.now() + 3000;
    while (performance.now() < deadline) {
      const reveal = document.getAnimations().find((a) => (a as CSSAnimation).animationName === "theme-reveal");
      if (reveal) {
        const effect = reveal.effect as KeyframeEffect;
        const frames = effect.getKeyframes().map((f) => String(f.clipPath));
        const fades = document
          .getAnimations()
          .filter((a) => (a.effect as KeyframeEffect | null)?.pseudoElement?.startsWith("::view-transition"))
          .map((a) => (a as CSSAnimation).animationName);
        return { pseudo: effect.pseudoElement, frames, duration: effect.getTiming().duration, fades, hypot: Math.ceil(Math.hypot(innerWidth, innerHeight)) + 2, radius: getComputedStyle(document.documentElement).getPropertyValue("--theme-reveal-radius").trim() };
      }
      await new Promise(requestAnimationFrame);
    }
    return null;
  });

test.use({ colorScheme: "light" });

test("reveals from the exact bottom-left corner in both directions", async ({ page }) => {
  await page.goto("/");
  test.skip(!(await supportsTransitions(page)), "View Transitions unavailable: instant fallback covered separately");
  const toggle = page.getByRole("switch", { name: "Dark theme" });
  for (const next of ["dark", "light"]) {
    await toggle.click();
    const reveal = await readReveal(page);
    expect(reveal).not.toBeNull();
    expect(reveal!.pseudo).toBe("::view-transition-new(root)");
    expect(reveal!.duration).toBe(650);
    expect(reveal!.radius).toBe(`${reveal!.hypot}px`);
    expect(reveal!.frames[0]).toMatch(/circle\(0(px)? at 0(px)? 100%\)/);
    expect(reveal!.frames[1]).toMatch(/at 0(px)? 100%\)/);
    expect(new Set(reveal!.fades)).toEqual(new Set(["theme-reveal"]));
    await expect(page.locator("html")).not.toHaveAttribute("data-theme-reveal", "");
    expect(await theme(page)).toBe(next);
    await expect(toggle).toHaveAttribute("aria-checked", String(next === "dark"));
  }
});

test("keyboard toggle keeps focus and scroll, survives rapid repeats and persists", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("switch", { name: "Dark theme" });
  await page.evaluate(() => window.scrollTo(0, 400));
  await page.waitForTimeout(300);
  await toggle.focus();
  const before = await page.evaluate(() => window.scrollY);
  await page.keyboard.press("Space");
  await page.keyboard.press("Space");
  await page.keyboard.press("Space");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme-reveal", "");
  await expect(toggle).toBeFocused();
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(2);
  const chosen = await theme(page);
  await expect(toggle).toHaveAttribute("aria-checked", String(chosen === "dark"));
  await page.reload();
  expect(await theme(page)).toBe(chosen);
});

test("follows the OS preference on a first visit", async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: "dark" });
  const page = await context.newPage();
  await page.goto("/");
  expect(await theme(page)).toBe("dark");
  await context.close();
});

test("switches instantly with reduced motion or without the API", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("switch", { name: "Dark theme" }).click();
  expect(await theme(page)).toBe("dark");
  expect(await page.locator("html").getAttribute("data-theme-reveal")).toBeNull();

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => Object.defineProperty(Document.prototype, "startViewTransition", { value: undefined, configurable: true }));
  await page.reload();
  await page.getByRole("switch", { name: "Dark theme" }).click();
  expect(await theme(page)).toBe("light");
});
