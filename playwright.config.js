const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "tests",
  use: { launchOptions: process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {} },
});
