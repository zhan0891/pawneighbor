import { expect, test } from "@playwright/test";

test("Maya books Alex tonight and sees the care update", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByText("Trusted care, close to home.")).toBeVisible();
  await page.waitForURL(/\/home$/, { timeout: 5000 });

  await page.getByRole("button", { name: "Find care" }).click();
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

  // Provider accepts, sends update
  await page.getByRole("button", { name: "Open as Alex (provider view)" }).click();
  await expect(page.getByText("Your estimated payout")).toBeVisible();
  await expect(page.getByText("$25.20")).toBeVisible();
  await page.getByRole("button", { name: "Accept request" }).click();
  await page.getByRole("link", { name: "Send care update" }).click();
  await page.getByRole("button", { name: "Send update to Maya" }).click();
  await page.getByRole("button", { name: "See it as Maya" }).click();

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
  await expect(page.getByRole("heading", { name: "Find care near you" })).toBeVisible();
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
  await page.goto("home");
  const time = page.locator("#home-time");
  await time.click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.getByRole("option", { name: /Late/ }).click();
  await expect(time).toContainText("Late");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  // keyboard: open, move up, select
  await time.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(time).toContainText("Evening");
  await expect(time).toBeFocused();
  await time.press("Enter");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
});
