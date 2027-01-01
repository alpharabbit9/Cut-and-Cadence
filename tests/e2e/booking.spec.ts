import { expect, test, type Page } from "@playwright/test";

const next = (page: Page) => page.getByRole("button", { name: "Continue" }).click();
const pick = (page: Page, label: RegExp) => page.getByRole("radio", { name: label }).check({ force: true });
const heading = (page: Page, name: string) => expect(page.getByRole("heading", { name })).toBeFocused();

async function toReview(page: Page, query = "service=cut&barber=arjun") {
  await page.goto(`/book?${query}`);
  await page.getByRole("button", { name: /First available/ }).click();
  await next(page);
  await heading(page, "Review your appointment");
}
async function confirm(page: Page) {
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Confirm demo" }).click();
  await heading(page, "See you in the demo.");
}
const reference = (page: Page) => page.getByText(/^CC-DEMO-[A-Z2-9]{5}$/);

test("books from scratch without sending or storing anything", async ({ page }) => {
  const sent: string[] = [];
  const problems: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (request.method() !== "GET" || url.hostname !== "localhost") sent.push(`${request.method()} ${request.url()}`);
  });
  page.on("console", (message) => message.type() === "error" && problems.push(`${message.text()} ${message.location().url}`));
  page.on("pageerror", (error) => problems.push(String(error)));

  await page.goto("/book");
  await expect(page.getByText("Nothing is sent, charged or reserved.").first()).toBeVisible();
  await pick(page, /Skin Fade/);
  await next(page);
  await heading(page, "Choose your barber");
  await expect(page.getByRole("radio", { name: /Ellis/ })).toBeDisabled();
  await expect(page.getByText("Does not offer Skin Fade")).toBeVisible();
  await pick(page, /Any available/);
  await next(page);
  await heading(page, "Pick a date and time");
  await expect(page.getByText("Times shown in UK time.")).toBeVisible();
  const time = page.locator('input[name="time"]').first();
  await time.check({ force: true });
  await next(page);
  await heading(page, "Review your appointment");
  await expect(page.getByRole("definition").filter({ hasText: /^(Malik|Arjun)First available$/ })).toBeVisible();
  await expect(page.getByText("£10", { exact: true })).toBeVisible(); // 20% of £50
  await confirm(page);
  await expect(page.getByText("Sample appointment created. Nothing has been booked, paid or sent.")).toBeVisible();
  await expect(reference(page)).toBeVisible();
  await expect(page.getByText("Skin Fade")).toBeVisible();

  expect(sent).toEqual([]);
  expect(problems).toEqual([]);
  expect(await page.evaluate(() => [Object.keys(localStorage), Object.keys(sessionStorage), document.cookie])).toEqual([[], [], ""]);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Choose your service" })).toBeVisible();
});

test("explains what is missing and moves focus to it", async ({ page }) => {
  await page.goto("/book");
  await next(page);
  await expect(page.getByRole("alert").filter({ hasText: "Choose a service to continue." })).toBeVisible();
  expect(await page.evaluate(() => (document.activeElement as HTMLInputElement).name)).toBe("service");
  await toReview(page);
  await page.getByRole("button", { name: "Confirm demo" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Tick the box" })).toBeVisible();
  await expect(page.getByRole("checkbox")).toBeFocused();
});

test("links preselect, and unknown or mismatched values fall back with a message", async ({ page }) => {
  await page.goto("/book?service=cut&barber=malik");
  await expect(page.getByRole("heading", { name: "Pick a date and time" })).toBeVisible();
  await page.goto("/book?service=fade&barber=ellis");
  await expect(page.getByText("Ellis does not offer Skin Fade. Please choose another barber.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Choose your barber" })).toBeVisible();
  await page.goto("/book?service=%3Cscript%3E&barber=nobody");
  await expect(page.getByText("Part of that link was not recognised.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Choose your service" })).toBeVisible();
});

test("a fully booked day offers ways forward", async ({ page }) => {
  await page.goto("/book?service=cut&barber=malik");
  await pick(page, /^Wednesday .*no sample times/);
  await expect(page.getByText("No sample slots on this date. Try the next available day.")).toBeVisible();
  await page.getByRole("button", { name: "Show any available barber" }).click();
  await expect(page.locator('input[name="time"]').first()).toBeAttached();
  await pick(page, /^Wednesday/);
  await expect(page.locator('input[name="time"]').first()).toBeAttached();
});

test("going back keeps valid choices and changing service clears the time", async ({ page }) => {
  await toReview(page);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await heading(page, "Pick a date and time");
  await expect(page.locator('input[name="time"]:checked')).toHaveCount(1);
  await page.getByRole("button", { name: /^Service.*Edit/ }).click();
  await pick(page, /Scissor & Style/);
  await next(page);
  await expect(page.getByRole("radio", { name: /Arjun/ })).toBeChecked();
  await next(page);
  await expect(page.locator('input[name="time"]:checked')).toHaveCount(0);
});

test("a double confirm creates one appointment, which can move and then cancel", async ({ page }) => {
  await toReview(page);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Confirm demo" }).dblclick();
  await expect(reference(page)).toHaveCount(1);
  const id = await reference(page).textContent();

  await page.getByRole("button", { name: "Change the time" }).click();
  await heading(page, "Pick a date and time");
  await page.locator('input[name="time"]').last().check({ force: true });
  await next(page);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Confirm new time" }).click();
  await expect(page.getByText("Sample appointment moved.")).toBeVisible();
  await expect(reference(page)).toHaveText(id!);

  await page.getByRole("button", { name: "Cancel appointment" }).click();
  await page.getByRole("button", { name: "Keep it" }).click();
  await expect(page.getByText("Sample confirmed")).toBeVisible();
  await page.getByRole("button", { name: "Cancel appointment" }).click();
  await page.getByRole("button", { name: "Yes, cancel it" }).click();
  await expect(page.getByText("Sample appointment canceled.")).toBeVisible();
  await page.getByRole("button", { name: "Book this again" }).click();
  await heading(page, "Pick a date and time");
});

test("shows the same UK times to a browser in Dhaka", async ({ browser }) => {
  const read = async (timezoneId: string) => {
    const context = await browser.newContext({ timezoneId });
    const page = await context.newPage();
    await page.goto("/book?service=cut&barber=ellis");
    const slots = await page.locator(".time-tile").allInnerTexts();
    const dates = await page.locator(".date-tile").allInnerTexts();
    await context.close();
    return { slots, dates };
  };
  const [london, dhaka] = [await read("Europe/London"), await read("Asia/Dhaka")];
  expect(london.slots.length).toBeGreaterThan(0);
  expect(dhaka).toEqual(london);
});

test("can be completed with the keyboard alone", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari tab order depends on an OS setting");
  await page.goto("/book");
  await page.locator('input[name="service"]').first().focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("Enter");
  await heading(page, "Choose your barber");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await page.keyboard.press("Enter");
  await heading(page, "Pick a date and time");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator('input[name="time"]:checked')).toHaveCount(1);
  await page.getByRole("button", { name: "Continue" }).press("Enter");
  await heading(page, "Review your appointment");
  await page.getByRole("checkbox").press("Space");
  await page.getByRole("button", { name: "Confirm demo" }).press("Enter");
  await heading(page, "See you in the demo.");
});

test("fits small screens at every step", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  await page.goto("/book");
  await fits();
  await page.goto("/book?service=package");
  await fits();
  await page.goto("/book?service=package&barber=any");
  await fits();
  await page.getByRole("button", { name: /First available/ }).click();
  await next(page);
  await fits();
  await confirm(page);
  await fits();
});
