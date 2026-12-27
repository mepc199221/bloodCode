const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: '.',
  workers: 1, // el servidor atiende un rastreo a la vez
  outputDir: '../reports/artifacts',
  reporter: [['list'], ['html', { outputFolder: '../reports/html', open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:8081',
    screenshot: 'on',
    video: 'on',
    trace: 'on',
  },
});
