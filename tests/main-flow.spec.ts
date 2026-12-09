import { expect, test } from "@playwright/test";

test("Maya books Alex tonight and sees the care update", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByText("Trusted care, close to home.")).toBeVisible();
  await page.waitForURL(/\/home$/, { timeout: 5000 });

  // Guided search: one question per step
  await page.getByRole("link", { name: "Find a sitter" }).click();
  await expect(page.getByRole("heading", { name: "What do you need?" })).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("heading", { name: "When do you need it?" })).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("heading", { name: "Who is it for?" })).toBeVisible();
  await page.getByRole("button", { name: "Show 3 sitters" }).click();
  await expect(page).toHaveURL(/\/search\?/);
  const cards = page.locator("main ul > li article");
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toContainText("Alex Morgan");

  // Filtering: verified only removes Sam (unverified)
  await page.getByRole("button", { name: "Verified only" }).click();
  await expect(cards).toHaveCount(2);
  await expect(page.getByText("Sam Rivera")).toHaveCount(0);

  // Open profile, go back, filters preserved
  await page.getByRole("link", { name: "Jordan Kim" }).click();
  await expect(page.getByRole("heading", { name: "Jordan Kim", level: 2 })).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("button", { name: "Verified only" })).toHaveAttribute("aria-pressed", "true");
  await expect(cards).toHaveCount(2);

  await page.getByRole("link", { name: "Alex Morgan" }).click();
  await expect(page.getByText("ID verified").first()).toBeVisible();
  await page.getByRole("link", { name: /Book · \$28/ }).click();

  // Booking: validation, price, submit
  await expect(page.getByText("$31.00").first()).toBeVisible();
  await expect(page.getByText("Drop-in visit: 7:00 PM–7:30 PM")).toBeVisible();
  const ins = page.getByLabel("Care instructions");
  await ins.fill("");
  await page.getByRole("button", { name: "Request booking" }).click();
  await expect(page.getByRole("alert").first()).toContainText("care instructions");
  await ins.fill("Feed Milo at 7 PM. Keep the front door closed. Coco needs a short walk.");
  await page.getByRole("button", { name: "Request booking" }).click();

  await expect(page.getByRole("heading", { name: "Booking requested!" })).toBeVisible();
  const id = (await page.locator("dd.font-mono").textContent())!.trim();
  expect(id).toMatch(/^PN-\d+$/);
  await page.getByRole("link", { name: "View booking" }).click();
  await expect(page.getByText("Awaiting sitter").first()).toBeVisible();

  // Message the sitter, get simulated reply
  await page.getByRole("link", { name: "Message Alex" }).click();
  await page.getByLabel("Message Alex").fill("Can you keep the front door closed?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Can you keep the front door closed?")).toBeVisible();
  await expect(page.getByText(/simulated/).last()).toBeVisible({ timeout: 4000 });
  await page.getByRole("button", { name: "Back" }).click();

  // Sitter acceptance and the visit are simulated with labelled demo controls
  await page.getByRole("button", { name: /Simulate Alex accepting/ }).click();
  await expect(page.getByText("Confirmed").first()).toBeVisible();
  await page.getByRole("button", { name: /Skip to after the visit/ }).click();
  // After testing: the update is surfaced in chat and on Home
  await page.goto("messages/alex");
  await expect(page.getByRole("link", { name: "View care update" })).toBeVisible();
  await page.goto("home");
  await page.getByRole("link", { name: /View care update/ }).click();

  await expect(page.getByText("Milo ate dinner and Coco finished a short walk. Both are doing well.")).toBeVisible();
  await expect(page.getByText(/7:35/).first()).toBeVisible();

  // Persisted across reload; listed under Past
  await page.reload();
  await expect(page.getByText("Visit checklist")).toBeVisible();
  await page.goto("bookings");
  await page.getByRole("tab", { name: /Past/ }).click();
  await expect(page.getByText(id)).toBeVisible();
});

test("deep links and empty search work", async ({ page }) => {
  await page.goto("home");
  await expect(page.getByRole("link", { name: "Find a sitter" })).toBeVisible();
  await page.goto("search?service=drop-in&day=0&time=evening&pets=cat,small-dog&verified=1&max=20&sort=price");
  await expect(page.getByRole("heading", { name: "No sitters match" })).toBeVisible();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.locator("main ul > li article")).toHaveCount(3);
  await page.goto("sitters/nobody");
  await expect(page.getByText("We couldn’t find that page")).toBeVisible();
  await page.goto("design-system");
  await expect(page.getByRole("heading", { name: "PawNeighbor design system" })).toBeVisible();
  await page.goto("process");
  await expect(page.getByRole("heading", { name: "Research, decisions & test log" })).toBeVisible();
});

test("corrupt localStorage falls back to seed data", async ({ page }) => {
  await page.goto("home");
  await page.evaluate(() => localStorage.setItem("pawneighbor:state", "{not json"));
  await page.goto("bookings");
  await page.getByRole("tab", { name: /Past/ }).click();
  await expect(page.getByText("PN-1987")).toBeVisible();
});

test("custom dropdown works with mouse and keyboard", async ({ page }) => {
  await page.goto("booking/new?sitter=alex&service=drop-in&day=0");
  const svc = page.locator("#b-service");
  await svc.click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.getByRole("option", { name: /Dog walking/ }).click();
  await expect(svc).toContainText("Dog walking");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  // keyboard: open, move up, select
  await svc.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(svc).toContainText("Drop-in visit");
  await expect(svc).toBeFocused();
  await svc.press("Enter");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
});

test("guided search: going back keeps answers and pets are required", async ({ page }) => {
  await page.goto("find");
  await page.getByText("Dog walking").click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("radio", { name: /Dog walking/ })).toBeChecked();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByText("Milo", { exact: true }).click();
  await page.getByText("Coco", { exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Pick at least one pet");
  await expect(page.getByRole("button", { name: /Show/ })).toBeDisabled();
});

test("process page links open the right screens", async ({ page }) => {
  await page.goto("process");
  await expect(page.getByRole("link", { name: /Open clickable prototype/ })).toBeVisible();
  await expect(page.getByRole("img", { name: /Assignment 5 paper wireframe/ })).toHaveCount(6);
  await page.getByRole("link", { name: "Booking detail", exact: true }).first().click();
  await expect(page).toHaveURL(/\/bookings\/PN-1987$/);
  await page.goto("process");
  await page.getByRole("link", { name: "Care update", exact: true }).first().click();
  await expect(page.getByText("Visit checklist")).toBeVisible();
  await page.goto("process");
  await page.getByRole("button", { name: "Confirmation", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Booking requested!" })).toBeVisible();
});

test("testing page shows the recorded results read-only", async ({ page }) => {
  await page.goto("testing");
  await expect(page.getByRole("heading", { name: /^Usability testing/ }).first()).toBeVisible();
  for (const h of ["1. Usability test plan", "2. Interview script", "3. User testing form & SUS", "4. Results summary"])
    await expect(page.getByRole("heading", { name: new RegExp(h.replace(/[.&]/g, (c) => "\\" + c)) })).toBeVisible();
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Download results|Clear Tester|Sign NDA/ })).toHaveCount(0);
  await page.getByRole("tab", { name: /Tester 3/ }).click();
  await expect(page.getByText("Is this the time they arrive?")).toBeVisible();
  await expect(page.getByText("67.5 / 100")).toBeVisible();
  await expect(page.getByText("29 / 35 · 82.9%")).toBeVisible();
  await expect(page.getByText("76.5 / 100")).toBeVisible();
});

test("removed extras stay removed", async ({ page }) => {
  await page.goto("profile");
  await expect(page.getByText("Switch to provider demo")).toHaveCount(0);
  await page.goto("search");
  await expect(page.getByRole("button", { name: /^Filters/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Verified only" })).toBeVisible();
  await page.goto("provider");
  await expect(page.getByText("We couldn’t find that page")).toBeVisible();
});

test("language switch translates the app and is remembered", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("home");
  await page.getByRole("button", { name: "简体中文" }).first().click();
  await expect(page.getByRole("link", { name: "找保姆" }).first()).toBeVisible();
  await page.reload();
  await expect(page.getByText("谁来照顾你的宠物？")).toBeVisible();
  await page.goto("sitters/alex");
  await expect(page.getByText("通常 10 分钟内回复").first()).toBeVisible();
  await page.goto("home");
  await page.getByRole("button", { name: "English" }).first().click();
  await expect(page.getByRole("link", { name: "Find a sitter" })).toBeVisible();
});

test("final presentation: keyboard navigation and sidebar link", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("home");
  await page.getByRole("link", { name: "Final presentation" }).click();
  await expect(page.getByText("1 / 11")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("2 / 11")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Trust is the most important thing" })).toBeVisible();
  await page.keyboard.press("n");
  await expect(page.getByText("All three said the same thing: trust is the most important.")).toBeVisible();
  await page.keyboard.press("End");
  await expect(page.getByText("11 / 11")).toBeVisible();
});
