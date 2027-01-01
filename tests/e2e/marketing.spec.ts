import { expect, test } from "@playwright/test";

// Reveal motion has its own spec; here it would only slow the scroll-through.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const routes = ["/", "/services", "/team", "/gallery", "/studio", "/studio-preview"];

for (const route of routes) {
  test(`${route} has one H1, no overflow, no broken images and a clean console`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => message.type() === "error" && problems.push(`${message.text()} ${message.location().url}`));
    page.on("pageerror", (error) => problems.push(String(error)));
    page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));
    await page.goto(route);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      // WebKit needs a frame to re-measure viewport-sized type after a resize.
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `overflow at ${width}`).toBe(0);
    }
    // Ask for every lazy photo at once, then confirm each one decoded.
    const broken = await page.evaluate(async () => {
      const photos = [...document.querySelectorAll<HTMLImageElement>("main img")];
      photos.forEach((photo) => (photo.loading = "eager"));
      await Promise.all(photos.map((photo) => photo.decode().catch(() => undefined)));
      return photos.filter((photo) => !photo.naturalWidth).map((photo) => photo.src);
    });
    expect(broken).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test("service filters update the list, count and pressed state", async ({ page }) => {
  await page.goto("/services");
  const cards = page.getByRole("region", { name: "Service menu" }).getByRole("listitem");
  await expect(cards).toHaveCount(6);
  await page.getByRole("button", { name: "Beard", exact: true }).click();
  await expect(cards).toHaveCount(1);
  await expect(page.getByRole("status")).toHaveText("1 service");
  await expect(page.getByRole("button", { name: "Beard", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(cards.getByRole("link")).toHaveAttribute("href", "/book?service=beard");
});

test("gallery dialog steps through photos by key and button, then returns focus", async ({ page }) => {
  await page.goto("/gallery");
  await page.getByRole("button", { name: /View Textured quiff/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Photo 1 of 9");
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toContainText("Studio craftsmanship");
  await dialog.getByRole("button", { name: "Next photo" }).click();
  await expect(dialog).toContainText("Skin fade");
  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toContainText("Photo 2 of 9");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: /View Studio craftsmanship/ })).toBeFocused();
});
