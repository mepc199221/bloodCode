const { test, expect } = require('@playwright/test');

test('rastrea el site de práctica y muestra los resultados', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Rastrear' }).click();
  await expect(page.locator('#results tbody tr')).toHaveCount(5);
  await expect(page.getByRole('cell', { name: 'Sal & viento' })).toBeVisible();
  await expect(page.getByText('prohibida por robots.txt')).toBeVisible();
  await expect(page.getByText('respondió 404')).toBeVisible();
});

test('respeta el máximo de páginas', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Máximo de páginas').fill('1');
  await page.getByRole('button', { name: 'Rastrear' }).click();
  await expect(page.locator('#results tbody tr')).toHaveCount(3);
  await expect(page.getByText('Se alcanzó el máximo')).toBeVisible();
});

test('permite descargar JSON y CSV', async ({ page, request }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Rastrear' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'CSV' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('books.csv');
  expect(await (await request.get('/data.json')).json()).toHaveLength(5);
});

test('explica los errores del formulario', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Máximo de páginas').fill('99');
  await page.getByRole('button', { name: 'Rastrear' }).click();
  await expect(page.getByRole('alert')).toContainText('entre 1 y 20');
});

test('muestra el HTML escrito por el usuario como texto', async ({ page }) => {
  await page.goto('/');
  const payload = '"><img src=x onerror=alert(1)>';
  await page.getByLabel('Clase del título').fill(payload);
  await page.getByRole('button', { name: 'Rastrear' }).click();
  await expect(page.getByLabel('Clase del título')).toHaveValue(payload);
  await expect(page.locator('img')).toHaveCount(0);
});
