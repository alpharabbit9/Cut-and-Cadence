import { expect, test } from "@playwright/test";

test("owner preview switches days, moves into a gap, cancels and resets", async ({ page }) => {
  await page.goto("/studio-preview");
  const totals = page.getByLabel("Sample totals");
  await expect(totals).toContainText("25");
  await page.getByRole("button", { name: "Two cancellations" }).click();
  await expect(totals).toContainText("23");
  await page.getByRole("button", { name: /^18:15 Precision Cut/ }).click();
  await page.getByRole("button", { name: "Move to 14:00" }).click();
  await expect(page.getByText("Precision Cut moved to 14:00.")).toBeVisible();
  await page.getByRole("button", { name: "Cancel appointment" }).click();
  await expect(totals).toContainText("22");
  await page.getByRole("button", { name: "Restore appointment" }).click();
  await expect(totals).toContainText("23");
  await page.getByRole("button", { name: "Reset this day" }).click();
  await expect(page.getByRole("heading", { name: "Select an appointment" })).toBeVisible();
});

test("sample waitlist records interest without contact details", async ({ page }) => {
  await page.goto("/book?service=cut&barber=malik");
  await page.getByText("Try the sample waitlist").click();
  await page.getByLabel("Time of day").selectOption("afternoon");
  await page.getByRole("button", { name: "Add to waitlist" }).click();
  await expect(page.getByText("Demo interest recorded locally; no notification sent.")).toBeVisible();
  await expect(page.locator('input[type="email"], input[type="tel"], input[type="text"]')).toHaveCount(0);
});
