// Playwright tests for step 2: picture library and today's schedule.
const { test, expect } = require("@playwright/test");
const path = require("path");
const zlib = require("zlib");

const PAGE = "file://" + path.resolve(__dirname, "..", "index.html");

test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true });

// Tiny valid 2x2 red PNG generated in code, so the repo needs no test images.
function tinyPng() {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(2, 0); ihdr.writeUInt32BE(2, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const row = Buffer.from([0, 255, 0, 0, 255, 0, 0]);
  const raw = Buffer.concat([row, row]);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0)),
  ]);
}

test.beforeEach(async ({ page }) => {
  await page.goto(PAGE);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("library has at least 20 starter cards with Finnish and English names", async ({ page }) => {
  const cards = page.getByTestId("library").locator(".card");
  expect(await cards.count()).toBeGreaterThanOrEqual(20);
  await expect(cards.first().locator(".label-fi")).not.toBeEmpty();
  await expect(cards.first().locator(".label-en")).not.toBeEmpty();
});

test("tapping a library card adds it to today", async ({ page }) => {
  await page.getByRole("button", { name: "Lisää päivään: Aamupiiri" }).tap();
  await page.getByRole("button", { name: "Lisää päivään: Ruokailu" }).tap();
  const items = page.getByTestId("today-list").locator(".label-fi");
  await expect(items).toHaveText(["Aamupiiri", "Ruokailu"]);
});

test("teacher can reorder and remove items", async ({ page }) => {
  for (const n of ["Aamupiiri", "Matematiikka", "Ruokailu"]) {
    await page.getByRole("button", { name: "Lisää päivään: " + n }).tap();
  }
  await page.getByRole("button", { name: "Siirrä ylös: Ruokailu" }).tap();
  const items = page.getByTestId("today-list").locator(".label-fi");
  await expect(items).toHaveText(["Aamupiiri", "Ruokailu", "Matematiikka"]);
  await page.getByRole("button", { name: "Poista: Aamupiiri" }).tap();
  await expect(items).toHaveText(["Ruokailu", "Matematiikka"]);
});

test("today's schedule is saved and shown in student mode", async ({ page }) => {
  await page.getByRole("button", { name: "Lisää päivään: Liikunta" }).tap();
  await page.reload();
  await page.getByRole("tab", { name: "Oppilas" }).tap();
  await page.getByRole("tab", { name: /Nyt ja seuraavaksi/ }).tap();
  await expect(page.getByTestId("now").locator(".label-fi")).toHaveText("Liikunta");
});

test("teacher can add an own picture with credit, and it is saved", async ({ page }) => {
  await page.locator("#add-card summary").click();
  await page.setInputFiles("#f-image", { name: "uinti.png", mimeType: "image/png", buffer: tinyPng() });
  await page.fill("#f-fi", "Uinti");
  await page.fill("#f-en", "Swimming");
  await page.fill("#f-credit", "Papunet, testikuva");
  await page.getByRole("button", { name: "Tallenna kuva" }).click();
  const own = page.getByRole("button", { name: "Lisää päivään: Uinti" });
  await expect(own).toBeVisible();
  await expect(own.locator("img")).toHaveAttribute("src", /^data:image\/jpeg/);
  await expect(own.locator(".credit")).toHaveText("Papunet, testikuva");
  await page.reload();
  await expect(page.getByRole("button", { name: "Lisää päivään: Uinti" })).toBeVisible();
});

test("clear day empties today's schedule", async ({ page }) => {
  await page.getByRole("button", { name: "Lisää päivään: Välitunti" }).tap();
  await page.getByRole("button", { name: "Tyhjennä päivä" }).tap();
  await expect(page.getByTestId("today-list").locator("li")).toHaveCount(0);
});
