import { test, expect } from "@playwright/test";
import { admissionSources } from "../src/checkout.js";
import { createSubmission, reviewSubmission } from "../src/submissions.js";

async function closeDialog(page) {
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
}
async function expectUniqueIds(page) {
  const ids = await page.locator("[id]").evaluateAll(nodes => nodes.map(node => node.id));
  expect(new Set(ids).size).toBe(ids.length);
}

test("combined footer, sections and dialog tools remain accessible without duplicate controls", async ({ page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(page.locator("#app-reviews")).toHaveCount(1);
  await expect(page.locator("#faq")).toHaveCount(1);
  for (const [label, target] of [["FAQ", "#faq"], ["App reviews", "#app-reviews"]]) {
    const link = footer.getByRole("link", { name: label, exact: true });
    await expect(link).toHaveCount(1);
    await link.click();
    await expect(page.locator(target)).toBeInViewport();
  }
  await expect(page.locator("#app-reviews")).toContainText("Fictional demo testimonials");
  const organizerQuestion = page.locator("#faq details").filter({ hasText: "Can I add my own event?" });
  await organizerQuestion.locator("summary").click();
  await expect(organizerQuestion).toContainText("Pending and hidden from Explore until approved");
  for (const label of ["Team Review", "Promotion calculator", "Demo receipts", "Audience insights"]) {
    const button = footer.getByRole("button", { name: label, exact: true });
    await expect(button).toHaveCount(1);
    await button.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expectUniqueIds(page);
    await closeDialog(page);
  }
  await page.getByRole("button", { name: "Give Event Finder feedback", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Were these results helpful?");
  await closeDialog(page);
  await expectUniqueIds(page);
  expect(errors).toEqual([]);
});

test("merged event details preserve moderation visibility, cancellation safeguards and named history", async ({ page }) => {
  const form = { title: "Integration walk", venue: "Demo park", organizer: "Test collective", description: "A fictional integration test listing.", city: "Chicago", category: "Outdoors", time: "Daytime", startDate: "2099-06-10", endDate: "2099-06-10", url: "https://example.org/walk", pricing: "paid", price: "12" };
  const pending = createSubmission({ ...form, title: "Pending integration walk" }, "integration-pending");
  const rejected = reviewSubmission(createSubmission({ ...form, title: "Rejected integration walk" }, "integration-rejected"), [], { action: "reject", reviewer: "Test reviewer", reason: "Not accepted." });
  const active = reviewSubmission(createSubmission({ ...form, title: "Active integration walk" }, "integration-active"), [], { action: "approve", reviewer: "Approval test reviewer", reason: "Details checked." });
  const approved = reviewSubmission(createSubmission({ ...form, title: "Cancelled integration walk" }, "integration-cancelled"), [], { action: "approve", reviewer: "Approval test reviewer", reason: "Original details checked." });
  const cancelled = reviewSubmission(approved, [], { action: "cancel", reviewer: "Cancellation test reviewer", reason: "Organizer cancelled." });
  await page.goto("/");
  await page.evaluate(items => localStorage.setItem("alpas-organizer-events", JSON.stringify(items)), [pending, rejected, active, cancelled]);
  await page.reload();
  for (const item of [pending, rejected]) await expect(page.locator(`#cards [data-details="${item.id}"]`)).toHaveCount(0);
  await page.locator(`#cards .image-open[data-details="${active.id}"]`).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("link", { name: /Official website/ })).toHaveCount(1);
  await expect(dialog).toContainText("Verified by Approval test reviewer");
  await expect(dialog.getByRole("heading", { name: "Pricing evidence", exact: true })).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Event reviews", exact: true })).toBeVisible();
  await closeDialog(page);
  const card = page.locator("#cards .card").filter({ has: page.locator(`[data-details="${cancelled.id}"]`) });
  await expect(card).toContainText("Cancelled · no longer available");
  await card.locator(".save-button").click();
  await card.locator(".image-open").click();
  await expect(dialog).toContainText("Cancelled · no longer available");
  await expect(dialog).toContainText("Booking link unavailable");
  await expect(dialog).toContainText("Verified by Approval test reviewer");
  await expect(dialog).toContainText("Verified by Cancellation test reviewer");
  await expect(dialog).toContainText("Original details checked.");
  await expect(dialog).toContainText("Organizer cancelled.");
  await expect(dialog.locator("time")).toHaveCount(2);
  await expect(dialog.getByRole("link")).toHaveCount(0);
  await expect(dialog.locator("#demo-checkout, .checkout-section")).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: /book|purchase|checkout/i })).toHaveCount(0);
  await expect(dialog.getByRole("heading", { name: "Event reviews", exact: true })).toBeVisible();
  await expectUniqueIds(page);
  await closeDialog(page);
  await page.reload();
  await page.getByRole("button", { name: /^My plans/ }).click();
  await expect(page.locator("#cards .card")).toContainText("Cancelled");
  await expect(page.locator("#plan-summary strong")).toHaveText("$0");
  expect(await page.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith("alpas-demo-receipt:")))).toEqual([]);
});

for (const id of ["bakersfield-art", "bakersfield-calm"]) {
  test(`eligible active ${id} keeps price evidence, checkout and persistent receipts`, async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Choose a city").selectOption("Bakersfield");
    await page.locator(`#cards .image-open[data-details="${id}"]`).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Pricing evidence", exact: true })).toBeVisible();
    await expect(dialog).toContainText("$12.00 adult general admission");
    await expect(dialog.locator("time")).toHaveAttribute("datetime", "2026-12-08");
    await expect(dialog.getByRole("link", { name: /View venue pricing/ })).toHaveAttribute("href", /^https:/);
    await expect(dialog.getByRole("heading", { name: "Event reviews", exact: true })).toBeVisible();
    await dialog.getByLabel("Adult admissions").selectOption("3");
    await expect(dialog.locator("#demo-checkout output")).toHaveText("$36.00");
    await dialog.getByRole("button", { name: "Complete demo checkout", exact: true }).click();
    await expect(dialog.locator(".demo-confirmation")).toHaveCount(1);
    await expect(dialog.locator(".demo-confirmation")).toContainText("Amount charged: $0.00");
    await expect(dialog.locator(".demo-confirmation")).toContainText("$36.00 simulated");
    await closeDialog(page);
    await page.reload();
    await page.getByRole("button", { name: "Demo receipts", exact: true }).click();
    await expect(dialog.locator(".receipt-list li")).toHaveCount(1);
    await expect(dialog).toContainText(admissionSources[id].venue);
    await expect(dialog).toContainText("3 adult admissions");
    await expect(dialog).toContainText("$36.00 simulated");
    const receipts = await page.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith("alpas-demo-receipt:")).map(key => JSON.parse(localStorage.getItem(key))));
    expect(receipts).toHaveLength(1);
    expect(receipts[0]).toMatchObject({ listingId: id, quantity: 3, totalCents: 3600, kind: "simulation" });
    await expectUniqueIds(page);
  });
}

test("merged event reviews retain the intended fictional testimonial", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Choose a city").selectOption("Bakersfield");
  await page.locator('#cards .image-open[data-details="bakersfield-river-walk"]').click();
  const reviews = page.locator("#event-reviews");
  await expect(reviews).toHaveCount(1);
  await expect(reviews).toContainText("Fictional demo testimonials");
  await expect(reviews).toContainText("We wanted an easy outdoor outing.");
  await expect(page.getByRole("dialog").locator("#demo-checkout")).toHaveCount(0);
});
