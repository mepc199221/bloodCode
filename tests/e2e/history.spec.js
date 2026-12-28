const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const index = path.resolve(__dirname, '../../site/index.html');

async function crawl(page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Rastrear' }).click();
  await expect(page.locator('#results')).toBeVisible();
}

test('el historial muestra un cambio de precio y las capturas se comparan', async ({ page }) => {
  const original = fs.readFileSync(index, 'utf8');
  try {
    await crawl(page);
    fs.writeFileSync(index, original.replace('>12.50<', '>13.75<'));
    await crawl(page);
    await page.goto('/history');
    const row = page.locator('tbody tr', { hasText: 'El río de cobre' });
    await expect(row).toContainText('12.50');
    await expect(row).toContainText('13.75');
    await expect(row).toContainText('+1.25');
    await page.goto('/compare');
    await expect(page.locator('#comparison tbody tr').filter({ hasText: '/index.html' })).toHaveCount(1);
  } finally {
    fs.writeFileSync(index, original);
  }
});

test('comparar ignora identificadores que no son de captura', async ({ request }) => {
  const r = await request.get('/compare?a=../../etc&b=%3Cscript%3E');
  expect(r.status()).toBe(200);
  expect(await r.text()).not.toContain('<script>');
});
