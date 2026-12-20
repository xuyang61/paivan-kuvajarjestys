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

  test("weekday buttons show the full Finnish names", async ({ page }) => {
    const today = page.locator(".day-block.today .wd .day-btn");
    await expect(today.locator(".fi")).toHaveText(["Maanantai", "Tiistai", "Keskiviikko", "Torstai", "Perjantai", "Lauantai", "Sunnuntai"]);
    await expect(today.locator(".en")).toHaveText(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]);
  });

  test("right answer grows big and green, the other options go away", async ({ page }) => {
    await page.getByRole("button", { name: "Tänään on sunnuntai", exact: true }).tap();
    const row = page.locator(".day-block.today .wd");
    await expect(row.locator(".day-big")).toHaveClass(/right/);
    await expect(row.locator(".day-big")).toContainText("✓ Sunnuntai");
    await expect(row.locator(".day-big")).toContainText("Sunday");
    await expect(row.locator(".day-buttons")).toBeHidden();
    expect(await page.evaluate(() => window.__pkjLastSound)).toBe("right");
  });

  test("wrong answer pops up, plays the wrong sound, and the options stay", async ({ page }) => {
    await page.getByRole("button", { name: "Tänään on perjantai", exact: true }).tap();
    const row = page.locator(".day-block.today .wd");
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

  test("only today: day, month, year, then weekday", async ({ page }) => {
    const blocks = page.locator(".day-block");
    await expect(blocks).toHaveCount(1);
    await expect(blocks.first()).toHaveClass(/today/);
    const rows = blocks.first().locator(".day-row");
    await expect(rows.nth(0)).toHaveClass(/dn/);
    await expect(rows.nth(1)).toHaveClass(/mo/);
    await expect(rows.nth(2)).toHaveClass(/yr/);
    await expect(rows.nth(3)).toHaveClass(/wd/);
    await expect(page.locator(".day-row.dn")).toHaveCount(1);
    await expect(page.locator(".day-row.mo")).toHaveCount(1);
    await page.getByRole("button", { name: "Tänään on päivä 20", exact: true }).tap();
    await page.getByRole("button", { name: "Tänään on kuukausi joulukuu", exact: true }).tap();
    await page.getByRole("button", { name: "Tänään vuosi 2026", exact: true }).tap();
    await page.getByRole("button", { name: "Tänään on sunnuntai", exact: true }).tap();
    await expect(blocks.first().locator(".day-row.solved")).toHaveCount(4);
    await expect(blocks.first().locator(".mo .day-big")).toContainText("December");
    await expect(page.getByText("Eilen oli")).toHaveCount(0);
    await expect(page.getByText("Huomenna on")).toHaveCount(0);
  });

  test("day grid has 1–31 and the month list has 12 months", async ({ page }) => {
    const today = page.locator(".day-block.today");
    await expect(today.locator(".dn .day-btn")).toHaveCount(31);
    await expect(today.locator(".mo .day-btn")).toHaveCount(12);
    await expect(today.locator(".mo .day-btn").first()).toContainText("Tammikuu");
  });

  test("a wrong day number keeps the options", async ({ page }) => {
    await page.getByRole("button", { name: "Tänään on päivä 19", exact: true }).tap();
    const row = page.locator(".day-block.today .dn");
    await expect(row).not.toHaveClass(/solved/);
    await expect(row.locator(".day-buttons")).toBeVisible();
  });

  test("chosen weather is remembered for today", async ({ page }) => {
    await page.getByRole("button", { name: "Sää: Sataa lunta" }).tap();
    await page.reload();
    await page.getByRole("tab", { name: "Oppilas" }).tap();
    await expect(page.getByRole("button", { name: "Sää: Sataa lunta" })).toHaveAttribute("aria-pressed", "true");
  });
});

// ---- finger drag & drop ----
async function drag(page, from, to) {
  await page.setViewportSize({ width: 1024, height: 2200 });
  const a = await from.boundingBox();
  const b = await to.boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(a.x + a.width / 2 + 20, a.y + a.height / 2 + 20, { steps: 3 });
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 10 });
  await page.mouse.up();
}

test("drag a picture into a chosen place in the day line", async ({ page }) => {
  await drag(page, page.getByRole("button", { name: "Laita järjestykseen: Ruokailu" }), page.getByLabel("Tyhjä paikka 3"));
  await expect(page.getByTestId("slots").locator(".slot").nth(2).locator(".label-fi")).toHaveText("Ruokailu");
  await expect(page.getByTestId("pool").locator(".card")).toHaveCount(3);
});

test("dragging onto a taken place swaps the picture back to the pool", async ({ page }) => {
  await drag(page, page.getByRole("button", { name: "Laita järjestykseen: Ruokailu" }), page.getByLabel("Tyhjä paikka 1"));
  await drag(page, page.getByRole("button", { name: "Laita järjestykseen: Aamupiiri" }), page.getByTestId("slots").locator(".slot").nth(0));
  await expect(page.getByTestId("slots").locator(".slot").nth(0).locator(".label-fi")).toHaveText("Aamupiiri");
  await expect(page.getByRole("button", { name: "Laita järjestykseen: Ruokailu" })).toBeVisible();
});

test("a placed picture can be dragged to another place or off the line", async ({ page }) => {
  await drag(page, page.getByRole("button", { name: "Laita järjestykseen: Välitunti" }), page.getByLabel("Tyhjä paikka 1"));
  await drag(page, page.getByRole("button", { name: "Ota pois: Välitunti" }), page.getByLabel("Tyhjä paikka 4"));
  await expect(page.getByTestId("slots").locator(".slot").nth(3).locator(".label-fi")).toHaveText("Välitunti");
  await expect(page.getByLabel("Tyhjä paikka 1")).toBeVisible();
  await drag(page, page.getByRole("button", { name: "Ota pois: Välitunti" }), page.getByTestId("pool"));
  await expect(page.getByTestId("pool").locator(".card")).toHaveCount(4);
});

test("full day by dragging, then check gives praise", async ({ page }) => {
  for (const [i, n] of DAY.entries()) {
    await drag(page, page.getByRole("button", { name: "Laita järjestykseen: " + n }), page.getByLabel("Tyhjä paikka " + (i + 1)));
  }
  await page.getByRole("button", { name: /Tarkista/ }).tap();
  await expect(page.locator("#feedback")).toContainText("Hienoa");
});

// ---- reward character ----
test("right weekday shows the Hyvä minä! character", async ({ page }) => {
  await page.getByRole("button", { name: /Tänään on/ }).first().waitFor();
  const today = await page.evaluate(() => ["sunnuntai","maanantai","tiistai","keskiviikko","torstai","perjantai","lauantai"][new Date().getDay()]);
  await page.getByRole("button", { name: "Tänään on " + today, exact: true }).tap();
  await expect(page.locator("#cheer")).toHaveClass(/show/);
  await expect(page.locator("#cheer .cheer-bubble")).toContainText("Hyvä minä!");
  await expect(page.locator("#cheer .cheer-thumb")).toHaveText("👍");
});

test("putting the whole day in order also shows the character", async ({ page }) => {
  for (const n of DAY) await page.getByRole("button", { name: "Laita järjestykseen: " + n }).tap();
  await page.getByRole("button", { name: /Tarkista/ }).tap();
  await expect(page.locator("#cheer .cheer-bubble")).toContainText("Hyvä minä!");
});
