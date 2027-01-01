import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const scan = async (page: Page, label: string) => {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
  expect(violations.map((v) => `${label}: ${v.id} (${v.impact}) ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
};

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });
    for (const route of ["/", "/services", "/team", "/gallery", "/studio", "/studio-preview", "/missing-page"]) {
      test(`${route} has no accessibility violations`, async ({ page }) => {
        await page.goto(route);
        await scan(page, route);
      });
    }
    test("every booking step has no accessibility violations", async ({ page }) => {
      const next = () => page.getByRole("button", { name: "Continue" }).click();
      await page.goto("/book");
      await next();
      await scan(page, "service with error");
      await page.getByRole("radio", { name: /Skin Fade/ }).check({ force: true });
      await next();
      await scan(page, "barber");
      await page.getByRole("radio", { name: /Any available/ }).check({ force: true });
      await next();
      await page.getByRole("button", { name: /First available/ }).click();
      await scan(page, "time");
      await next();
      await scan(page, "review");
      await page.getByRole("checkbox").check();
      await page.getByRole("button", { name: "Confirm demo" }).click();
      await scan(page, "confirmation");
      await page.getByRole("button", { name: "Cancel appointment" }).click();
      await scan(page, "cancel dialog");
      await page.getByRole("button", { name: "Yes, cancel it" }).click();
      await scan(page, "canceled");
      await page.goto("/book?service=cut&barber=malik");
      await page.getByRole("radio", { name: /^Wednesday/ }).check({ force: true });
      await scan(page, "empty day");
    });
  });
}
