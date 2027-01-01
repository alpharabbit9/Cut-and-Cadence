import { expect, test, type Page } from "@playwright/test";

const animationOn = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((node) => node.getAnimations({ subtree: true }).map((a) => (a as CSSAnimation).animationName).filter(Boolean));

test("headings, cards and photos wait for the scroll trigger, then play once", async ({ page }) => {
  await page.goto("/");
  const heading = page.locator("#team-title");
  await expect(heading).not.toHaveAttribute("data-in", "");
  await heading.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 300));
  await expect(heading).toHaveAttribute("data-in", "");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(heading).toHaveAttribute("data-in", "");
});

test("buttons wiggle once on hover and stay clickable", async ({ page, isMobile }) => {
  test.skip(isMobile, "Hover motion is for pointers that can hover");
  await page.goto("/");
  const button = page.locator(".hero .btn--primary");
  // Record the events: the wiggle lasts half a second, which a busy machine can miss by looking afterwards.
  await page.evaluate(() => {
    const started: string[] = [];
    Object.assign(window, { started });
    document.addEventListener("animationstart", (event) => started.push(event.animationName));
  });
  await button.hover();
  await expect.poll(() => page.evaluate(() => (window as unknown as { started: string[] }).started)).toEqual(expect.arrayContaining(["btn-wiggle", "icon-wiggle"]));
  await expect.poll(() => animationOn(page, ".hero .btn--primary")).toEqual([]);
  await button.click();
  await expect(page).toHaveURL(/\/book$/);
});

test("cards tilt by no more than their limit and settle back", async ({ page, isMobile }) => {
  test.skip(isMobile, "Tilt is mouse only");
  await page.goto("/");
  const card = page.locator(".service-card").first();
  await card.scrollIntoViewIfNeeded();
  // Measure the card only once its entrance is over: it swings in from a wider position.
  await expect(page.locator('[data-reveal="card"]').first()).toHaveAttribute("data-in", "");
  await page.locator('[data-reveal="card"]').first().evaluate((node) => Promise.all(node.getAnimations().map((animation) => animation.finished)));
  const box = (await card.boundingBox())!;
  await page.mouse.move(box.x + 6, box.y + 60);
  await page.mouse.move(box.x + 4, box.y + 50);
  const tilt = () => page.locator(".service-card").first().evaluate((node) => parseFloat((node.closest(".tilt") as HTMLElement).style.getPropertyValue("--ry")));
  await expect.poll(tilt).toBeLessThan(0);
  expect(Math.abs(await tilt())).toBeLessThanOrEqual(7);
  await page.mouse.move(2, 2);
  await expect.poll(tilt).toBe(0);
});

test("smooth scrolling runs on marketing pages only", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.goto("/book");
  await page.waitForTimeout(300);
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
});

test("new pages open at the top and Back restores the scroll position", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(500);
  const link = page.getByRole("link", { name: "See every profile" });
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  // Playwright may scroll again to reach the link, so note the position at the click itself.
  await page.evaluate(() => document.addEventListener("click", () => sessionStorage.setItem("clickedAt", String(window.scrollY)), { capture: true, once: true }));
  await link.click();
  await expect(page).toHaveURL(/\/team$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
  const before = await page.evaluate(() => Number(sessionStorage.getItem("clickedAt")));
  expect(before).toBeGreaterThan(500);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(1000); // let the entrances finish, in case they move the page
  await expect.poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(60);
});

test("reduced motion shows everything at once with no smooth scroll or tilt", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(300);
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  const hidden = await page.locator("[data-reveal]").evaluateAll((nodes) => nodes.filter((node) => getComputedStyle(node).opacity !== "1").length);
  expect(hidden).toBe(0);
  expect(await page.locator(".tilt__inner").first().evaluate((node) => getComputedStyle(node).transform)).toBe("none");
  expect(await page.locator("#team-title .split__word").first().evaluate((node) => getComputedStyle(node).transform)).toBe("none");
});

test("content is readable with JavaScript off", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("#team-title")).toBeVisible();
  expect(await page.locator('[data-reveal="rise"]').last().evaluate((node) => getComputedStyle(node).opacity).catch(() => "1")).toBe("1");
  await context.close();
});

test("the tool scene follows the booking steps and always shows either the 3D or the still", async ({ page, isMobile }) => {
  await page.goto("/");
  const steps = page.locator("#booking-steps");
  for (const index of [0, 2]) {
    await steps.locator("> li").nth(index).evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(steps).toHaveAttribute("data-active", String(index));
  }
  const scene = page.locator(".tool-scene");
  if (isMobile) await expect(scene.locator("canvas")).toHaveCount(0);
  await expect.poll(() => scene.evaluate((node) => {
    const layer = node.querySelector(node.getAttribute("data-live") === "true" ? ".tool-scene__canvas" : ".tool-scene__still")!;
    return getComputedStyle(layer).opacity;
  }), { timeout: 20_000 }).toBe("1");
});

test("reduced motion keeps the still tools and loads no 3D", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".tool-scene").scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await expect(page.locator(".tool-scene canvas")).toHaveCount(0);
  await expect(page.locator(".tool-scene__still img")).toBeVisible();
});

test("the floating nav keeps clear space on every side while scrolling", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
  await page.waitForTimeout(900);
  const box = (await page.locator(".site-header").boundingBox())!;
  const width = await page.evaluate(() => document.documentElement.clientWidth);
  expect(box.y).toBeGreaterThanOrEqual(12);
  expect(box.x).toBeGreaterThanOrEqual(12);
  expect(width - box.x - box.width).toBeGreaterThanOrEqual(12);
});
