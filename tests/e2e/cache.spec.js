const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const index = path.resolve(__dirname, '../../site/index.html');

async function crawlWithCache(page) {
  await page.goto('/');
  await page.getByLabel('Pedir solo lo que cambió').check();
  await page.getByRole('button', { name: 'Rastrear' }).click();
  await expect(page.locator('#results')).toBeVisible();
}

test('con caché reutiliza lo que no cambió y avisa de una bajada de precio', async ({ page }) => {
  const original = fs.readFileSync(index, 'utf8');
  try {
    await crawlWithCache(page);
    await crawlWithCache(page);
    await expect(page.locator('#cache-summary')).toContainText(/^[1-9]\d* páginas sin cambios/);
    await expect(page.locator('#results')).toContainText('El río de cobre');
    fs.writeFileSync(index, original.replace('>12.50<', '>9.50<'));
    await crawlWithCache(page);
    await expect(page.getByRole('status')).toContainText('El río de cobre bajó de 12.50 a 9.50 (-24 %)');
    await expect(page.locator('#results')).toContainText('9.50');
  } finally {
    fs.writeFileSync(index, original);
  }
});
