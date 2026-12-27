const { test, expect } = require('@playwright/test');

// El mismo dato debe verse igual en el rastreador y en la comparación.
test('muestra los mismos cambios que el rastreador, calculados con WebAssembly', async ({ page, request }) => {
  const up = await request.get('http://127.0.0.1:8083/api/changes').catch(() => null);
  test.skip(!up, 'La comparación no está levantada (compare/start.ps1)');
  const changes = await (await request.get('http://127.0.0.1:8083/api/changes')).json();
  expect(changes.length).toBeGreaterThan(0);
  const wasm = await request.get('http://127.0.0.1:8083/pricing.wasm');
  expect(wasm.ok()).toBe(true);
  await page.goto('/history');
  const original = await page.locator('tbody tr', { hasText: changes[0].title }).locator('td').nth(3).innerText();
  await page.goto('http://127.0.0.1:8083/');
  await expect(page.locator('tbody tr', { hasText: changes[0].title }).locator('td').nth(3)).toHaveText(original);
});
