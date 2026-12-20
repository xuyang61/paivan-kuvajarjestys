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
