// Playwright tests for step 1: switching between Teacher and Student modes.
const { test, expect } = require("@playwright/test");
const path = require("path");

const PAGE = "file://" + path.resolve(__dirname, "..", "index.html");

test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true });

test("opens in Teacher mode by default", async ({ page }) => {
  await page.goto(PAGE);
  await expect(page.getByTestId("teacher-view")).toBeVisible();
  await expect(page.getByTestId("student-view")).toBeHidden();
});

test("tapping Oppilas shows Student mode", async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole("tab", { name: "Oppilas" }).tap();
  await expect(page.getByTestId("student-view")).toBeVisible();
  await expect(page.getByTestId("teacher-view")).toBeHidden();
  await expect(page.getByRole("tab", { name: "Oppilas" })).toHaveAttribute("aria-selected", "true");
});

test("chosen mode is remembered after reload", async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole("tab", { name: "Oppilas" }).tap();
  await page.reload();
  await expect(page.getByTestId("student-view")).toBeVisible();
});

test("mode buttons are large enough to tap (at least 64 px high)", async ({ page }) => {
  await page.goto(PAGE);
  for (const name of ["Opettaja", "Oppilas"]) {
    const box = await page.getByRole("tab", { name }).boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(64);
  }
});

test("language switch: FI+EN by default, FI only, EN only, remembered", async ({ page }) => {
  await page.goto(PAGE);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const fi = page.locator("#btn-teacher .fi");
  const en = page.locator("#btn-teacher .en");
  await expect(fi).toBeVisible();
  await expect(en).toBeVisible();
  await page.getByRole("button", { name: "FI", exact: true }).tap();
  await expect(en).toBeHidden();
  await page.getByRole("button", { name: "EN", exact: true }).tap();
  await expect(fi).toBeHidden();
  await expect(en).toHaveText("Teacher");
  await page.reload();
  await expect(fi).toBeHidden();
});

test("every library card shows Finnish and English", async ({ page }) => {
  await page.goto(PAGE);
  const cards = page.getByTestId("library").locator(".card");
  const n = await cards.count();
  for (let i = 0; i < n; i++) {
    await expect(cards.nth(i).locator(".label-fi")).toBeVisible();
    await expect(cards.nth(i).locator(".label-en")).toBeVisible();
  }
});
