// Playwright tests for step 3: morning-circle ordering and Now/Next view.
const { test, expect } = require("@playwright/test");
const path = require("path");

const PAGE = "file://" + path.resolve(__dirname, "..", "index.html");
const DAY = ["Aamupiiri", "Matematiikka", "Välitunti", "Ruokailu"];

test.use({ viewport: { width: 1024, height: 900 }, hasTouch: true });

test.beforeEach(async ({ page }) => {
  await page.goto(PAGE);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  for (const n of DAY) await page.getByRole("button", { name: "Lisää päivään: " + n }).tap();
  await page.getByRole("tab", { name: "Oppilas" }).tap();
});

test("morning circle hands out the day's pictures shuffled", async ({ page }) => {
  const pool = page.getByTestId("pool").locator(".label-fi");
  await expect(pool).toHaveCount(4);
  const names = await pool.allTextContents();
  expect(names.slice().sort()).toEqual(DAY.slice().sort());
  expect(names).not.toEqual(DAY);
});

test("child puts the day in the right order and gets praise", async ({ page }) => {
  for (const n of DAY) await page.getByRole("button", { name: "Laita järjestykseen: " + n }).tap();
  await page.getByRole("button", { name: /Tarkista/ }).tap();
  await expect(page.locator("#feedback")).toContainText("Hienoa");
  await expect(page.getByTestId("pool").locator(".card")).toHaveCount(0);
});

test("wrong places go back to the pictures, right ones stay", async ({ page }) => {
  const order = ["Aamupiiri", "Ruokailu", "Välitunti", "Matematiikka"];
  for (const n of order) await page.getByRole("button", { name: "Laita järjestykseen: " + n }).tap();
  await page.getByRole("button", { name: /Tarkista/ }).tap();
  await expect(page.locator("#feedback")).toContainText("Melkein");
  await expect(page.getByTestId("slots").locator(".label-fi")).toHaveText(["Aamupiiri", "Välitunti"]);
  await expect(page.getByTestId("pool").locator(".label-fi")).toHaveCount(2);
});

test("tapping a placed picture takes it back out", async ({ page }) => {
  await page.getByRole("button", { name: "Laita järjestykseen: Ruokailu" }).tap();
  await page.getByRole("button", { name: "Ota pois: Ruokailu" }).tap();
  await expect(page.getByTestId("pool").locator(".card")).toHaveCount(4);
  await expect(page.getByRole("button", { name: /Tarkista/ })).toBeHidden();
});

test("Now/Next moves forward with Valmis and is remembered", async ({ page }) => {
  await page.getByRole("tab", { name: /Nyt ja seuraavaksi/ }).tap();
  await expect(page.getByTestId("now").locator(".label-fi")).toHaveText("Aamupiiri");
  await expect(page.getByTestId("next").locator(".label-fi")).toHaveText("Matematiikka");
  await page.getByRole("button", { name: /Valmis/ }).tap();
  await expect(page.getByTestId("now").locator(".label-fi")).toHaveText("Matematiikka");
  await page.reload();
  await page.getByRole("tab", { name: /Nyt ja seuraavaksi/ }).tap();
  await expect(page.getByTestId("now").locator(".label-fi")).toHaveText("Matematiikka");
  await page.getByRole("button", { name: /Takaisin/ }).tap();
  await expect(page.getByTestId("now").locator(".label-fi")).toHaveText("Aamupiiri");
});

test("after the last activity the day shows as done", async ({ page }) => {
  await page.getByRole("tab", { name: /Nyt ja seuraavaksi/ }).tap();
  for (let i = 0; i < DAY.length; i++) await page.getByRole("button", { name: /Valmis/ }).tap();
  await expect(page.getByTestId("now")).toContainText("Päivä on valmis");
  await expect(page.getByRole("button", { name: /Valmis/ })).toBeDisabled();
});

test("teacher changing the day starts Now/Next from the beginning", async ({ page }) => {
  await page.getByRole("tab", { name: /Nyt ja seuraavaksi/ }).tap();
  await page.getByRole("button", { name: /Valmis/ }).tap();
  await page.getByRole("tab", { name: "Opettaja" }).tap();
  await page.getByRole("button", { name: "Lisää päivään: Kotiin" }).tap();
  await page.getByRole("tab", { name: "Oppilas" }).tap();
  await page.getByRole("tab", { name: /Nyt ja seuraavaksi/ }).tap();
  await expect(page.getByTestId("now").locator(".label-fi")).toHaveText("Aamupiiri");
});

// ---- calendar panel (fixed clock: Sunday 20 December 2026) ----
test.describe("calendar", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 11, 20, 9, 0));
    await page.reload();
    await page.getByRole("tab", { name: "Oppilas" }).tap();
  });

  test("shows today's date in Finnish when the teacher reveals it", async ({ page }) => {
    await expect(page.getByTestId("date-text")).toBeHidden();
    await page.getByRole("button", { name: /Näytä päivämäärä/ }).tap();
    await expect(page.getByTestId("date-text")).toContainText("Sunnuntai 20. joulukuuta 2026");
  });

  test("yesterday, today, tomorrow and the day after tomorrow", async ({ page }) => {
    const cases = [["Eilen oli", "lauantai"], ["Tänään on", "sunnuntai"], ["Huomenna on", "maanantai"], ["Ylihuomenna on", "tiistai"]];
    for (const [q, a] of cases) {
      await page.getByRole("button", { name: q + " " + a, exact: true }).tap();
    }
    await expect(page.locator(".day-row.solved")).toHaveCount(4);
    for (const [i, w] of ["Lauantai", "Sunnuntai", "Maanantai", "Tiistai"].entries()) await expect(page.locator(".day-big.right").nth(i)).toContainText(w);
  });

  test("weekday buttons show the full Finnish names", async ({ page }) => {
    const today = page.locator(".day-row.today .day-btn");
    await expect(today.locator(".fi")).toHaveText(["Maanantai", "Tiistai", "Keskiviikko", "Torstai", "Perjantai", "Lauantai", "Sunnuntai"]);
    await expect(today.locator(".en")).toHaveText(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]);
  });

  test("right answer grows big and green, the other options go away", async ({ page }) => {
    await page.getByRole("button", { name: "Tänään on sunnuntai", exact: true }).tap();
    const row = page.locator(".day-row.today");
    await expect(row.locator(".day-big")).toHaveClass(/right/);
    await expect(row.locator(".day-big")).toContainText("✓ Sunnuntai");
    await expect(row.locator(".day-big")).toContainText("Sunday");
    await expect(row.locator(".day-buttons")).toBeHidden();
    expect(await page.evaluate(() => window.__pkjLastSound)).toBe("right");
  });

  test("wrong answer pops up, plays the wrong sound, and the options stay", async ({ page }) => {
    await page.getByRole("button", { name: "Tänään on perjantai", exact: true }).tap();
    const row = page.locator(".day-row.today");
    await expect(row.locator(".day-big")).toHaveClass(/wrong/);
    await expect(row.locator(".day-big")).toContainText("Perjantai");
    expect(await page.evaluate(() => window.__pkjLastSound)).toBe("wrong");
    await expect(row).not.toHaveClass(/solved/);
    await expect(row.locator(".day-btn")).toHaveCount(7);
    await expect(row.locator(".day-buttons")).toBeVisible();
    await expect(row.locator(".day-big")).toBeHidden({ timeout: 3000 });
    await page.getByRole("button", { name: "Tänään on sunnuntai", exact: true }).tap();
    await expect(row).toHaveClass(/solved/);
  });

  test("sound can be turned off and stays off", async ({ page }) => {
    await page.getByRole("button", { name: "Äänet päällä" }).tap();
    await page.reload();
    await page.getByRole("tab", { name: "Oppilas" }).tap();
    await expect(page.getByRole("button", { name: "Äänet pois" })).toBeVisible();
  });

  test("chosen weather is remembered for today", async ({ page }) => {
    await page.getByRole("button", { name: "Sää: Sataa lunta" }).tap();
    await page.reload();
    await page.getByRole("tab", { name: "Oppilas" }).tap();
    await expect(page.getByRole("button", { name: "Sää: Sataa lunta" })).toHaveAttribute("aria-pressed", "true");
  });
});
