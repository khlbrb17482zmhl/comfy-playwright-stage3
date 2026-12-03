const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './practice',
  outputDir: './practice-results',
  reporter: 'list',
  use: {
    channel: 'chrome',
    locale: 'uk-UA',
  },
});
