import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { EVIDENCE_KEY } from "../src/evidence.js";

async function open(page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Customer evidence", exact: true }).click();
  return page.getByRole("dialog");
}
async function fillFictional(dialog, segment = "young-adults", purpose = "activity-budget") {
  await dialog.getByRole("combobox", { name: "Customer segment", exact: true }).selectOption(segment);
  await dialog.getByRole("combobox", { name: "Source type", exact: true }).selectOption("fictional-demo");
  await dialog.getByLabel("Source/reference", { exact: true }).fill("Fictional test fixture <img src=x onerror=alert(1)>");
  await dialog.getByLabel("Source date", { exact: true }).fill("2026-12-01");
  await dialog.getByLabel("Finding", { exact: true }).fill("Fictional fixture only; no genuine interview occurred.");
  await dialog.getByRole("combobox", { name: "Pricing purpose", exact: true }).selectOption(purpose);
  await dialog.getByLabel("Pricing evidence / terms", { exact: true }).fill("Fictional test amount; not real pricing evidence.");
  await dialog.getByLabel("Unanswered question", { exact: true }).fill("What should the team ask next?");
  await dialog.getByLabel("Decision / next step", { exact: true }).fill("Conduct a real interview before making a claim.");
}

test("empty tracker shows honest segment states and existing price references without inventing interviews", async ({ page }) => {
  const dialog = await open(page);
  for (const name of ["Young adults", "Travelers", "Business payers / advertisers"]) {
    const section = dialog.getByRole("region", { name, exact: true });
    await expect(section).toContainText("0 team-reported real interview records");
    await expect(section).toContainText("Real interview evidence pending");
    await expect(section.locator(".evidence-record")).toHaveCount(0);
  }
  await dialog.getByText("Existing venue-price references", { exact: true }).click();
  await expect(dialog.locator(".evidence-references")).toContainText("$12.00 adult general admission");
  await expect(dialog.locator(".evidence-references")).toContainText("not what customers will pay Alpas");
  await expect(dialog.locator(".evidence-references a")).toHaveCount(2);
  expect(await page.evaluate(() => localStorage.getItem("alpas-organizer-events"))).toBe(null);
});

test("fictional visitor and advertiser records stay separate, persist and export honest source labels", async ({ page }) => {
  let dialog = await open(page);
  await fillFictional(dialog);
  await dialog.getByRole("button", { name: "Save evidence record", exact: true }).click();
  const young = dialog.locator('[data-segment="young-adults"]');
  await expect(young).toContainText("1 fictional/demo records");
  await expect(young).toContainText("0 team-reported real interview records");
  await expect(young).toContainText("Activity/event spending budget");
  await expect(young.locator(".evidence-record img")).toHaveCount(0);
  await fillFictional(dialog, "business-payers", "advertiser-wtp");
  await expect(dialog.getByRole("combobox", { name: "Pricing purpose", exact: true }).locator('option[value="activity-budget"]')).toHaveCount(0);
  await dialog.getByRole("button", { name: "Save evidence record", exact: true }).click();
  await expect(dialog.locator('[data-segment="business-payers"]')).toContainText("Advertiser/promotional willingness to pay Alpas");
  await expect(dialog.locator('[data-segment="travelers"] .evidence-record')).toHaveCount(0);
  await page.reload();
  await page.getByRole("button", { name: "Customer evidence", exact: true }).click();
  dialog = page.getByRole("dialog");
  await expect(dialog.locator(".evidence-record")).toHaveCount(2);
  const downloaded = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Export evidence JSON", exact: true }).click();
  const download = await downloaded;
  expect(download.suggestedFilename()).toBe("alpas-customer-evidence.json");
  const exported = JSON.parse(await readFile(await download.path(), "utf8"));
  expect(exported.map(row => row.sourceType)).toEqual(["fictional-demo", "fictional-demo"]);
  expect(exported.map(row => row.pricePurpose)).toEqual(["activity-budget", "advertiser-wtp"]);
  expect(exported[0]).toMatchObject({ question: "What should the team ask next?", nextStep: "Conduct a real interview before making a claim." });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("pending record stays pending and switching to real evidence requires source attestation", async ({ page }) => {
  const dialog = await open(page);
  await dialog.getByLabel("Unanswered question", { exact: true }).fill("What will travelers pay Alpas?");
  await dialog.getByLabel("Decision / next step", { exact: true }).fill("Ask genuine travelers separately about activity costs and discovery fees.");
  await dialog.getByRole("button", { name: "Save evidence record", exact: true }).click();
  await expect(dialog.locator('[data-segment="young-adults"]')).toContainText("1 pending records");
  await expect(dialog.locator(".evidence-record")).toContainText("Pending / not supplied");
  await fillFictional(dialog, "travelers", "alpas-wtp");
  await dialog.getByRole("combobox", { name: "Source type", exact: true }).selectOption("real-interview");
  await dialog.getByRole("button", { name: "Save evidence record", exact: true }).click();
  await expect(dialog.locator("#evidence-error")).toContainText("Confirm you checked the original non-fictional source");
  const rows = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), EVIDENCE_KEY);
  expect(rows).toHaveLength(1);
  expect(rows[0].sourceType).toBe("pending");
});

test("storage failures retain the evidence form and damaged data cannot be overwritten", async ({ page }) => {
  const dialog = await open(page);
  await fillFictional(dialog);
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException("Full", "QuotaExceededError"); }; });
  await dialog.getByRole("button", { name: "Save evidence record", exact: true }).click();
  await expect(dialog.locator("#evidence-error")).toContainText("Browser storage is unavailable");
  await expect(dialog.getByLabel("Finding", { exact: true })).toHaveValue("Fictional fixture only; no genuine interview occurred.");
  await page.reload();
  await page.evaluate(key => localStorage.setItem(key, "broken"), EVIDENCE_KEY);
  await page.getByRole("button", { name: "Customer evidence", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("Data was left unchanged");
  await expect(dialog.getByRole("button", { name: "Save evidence record", exact: true })).toBeDisabled();
  expect(await page.evaluate(key => localStorage.getItem(key), EVIDENCE_KEY)).toBe("broken");
});
