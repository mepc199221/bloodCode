const { test, expect } = require('@playwright/test');

test('muestra el rendimiento y guarda la capture completa en JSON', async ({ page, request }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Rastrear' }).click();
  await expect(page.getByRole('heading', { name: 'Rendimiento' })).toBeVisible();
  await expect(page.locator('.request')).toHaveCount(6);

  const first = page.locator('.request').nth(1);
  await first.locator('summary').click();
  const link = first.getByRole('link', { name: 'Abrir 002.json' });
  const capture = await (await request.get(await link.getAttribute('href'))).json();
  expect(capture.status).toBe(200);
  expect(capture.content_type).toContain('text/html');
  expect(capture.body).toContain('Librería La Gota');
  expect(capture.microseconds).toBeGreaterThan(0);
  expect(capture.headers.length).toBeGreaterThan(0);
});

test('capture también respuestas JSON', async ({ page, request }) => {
  await page.goto('/');
  await page.getByLabel('URL inicial').fill('http://127.0.0.1:8080/data/catalog.json');
  await page.getByRole('button', { name: 'Rastrear' }).click();
  const href = await page.getByRole('link', { name: 'Abrir 002.json', includeHidden: true }).getAttribute('href');
  const capture = await (await request.get(href)).json();
  expect(capture.content_type).toContain('json');
  expect(JSON.parse(capture.body).libreria).toBe('La Gota');
});

test('no entrega archivos fuera de las capturas', async ({ request }) => {
  expect((await request.get('/captures/..%2F..%2Fpackage.blood/summary.json')).status(), 'debe rechazarlo').toBeGreaterThanOrEqual(400);
  expect((await request.get('/captures/2026/..%2Fweb.blood')).status(), 'debe rechazarlo').toBeGreaterThanOrEqual(400);
});

test('el tutorial tiene siete pasos y el historial lista capturas', async ({ page }) => {
  await page.goto('/tutorial');
  await expect(page.locator('.steps > li')).toHaveCount(7);
  await page.getByRole('link', { name: 'Capturas', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Capturas guardadas' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'summary.json' }).first()).toBeVisible();
});

test('en pantalla estrecha no hay desplazamiento horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const route of ['/', '/tutorial', '/captures', '/history', '/compare']) {
    await page.goto(route);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, route).toBeLessThanOrEqual(0);
  }
});
