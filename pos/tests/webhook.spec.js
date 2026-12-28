const { test, expect } = require('@playwright/test');
const crypto = require('crypto');

// Solo si la caja arrancó con STRIPE_WEBHOOK_SECRET y las pruebas tienen el mismo valor.
const secret = process.env.STRIPE_WEBHOOK_SECRET;

function signed(body, key, at = Math.floor(Date.now() / 1000)) {
  return `t=${at},v1=${crypto.createHmac('sha256', key).update(`${at}.${body}`).digest('hex')}`;
}
const send = (request, body, signature) => request.post('/webhooks/stripe', {
  headers: { 'content-type': 'application/json', 'stripe-signature': signature }, data: body,
});

test('rechaza avisos sin firma válida', async ({ request }) => {
  const r = await send(request, '{}', 't=1,v1=00');
  expect(r.status()).toBe(secret ? 400 : 503);
});

test('un aviso firmado marca la venta como pagada, una sola vez', async ({ page, request }) => {
  test.skip(!secret, 'sin STRIPE_WEBHOOK_SECRET');
  await page.goto('/catalog');
  const code = await page.locator('tbody code').first().innerText();
  await page.goto('/');
  await page.getByLabel('Código de barras').fill(code);
  const scanned = page.waitForEvent('load');
  await page.keyboard.press('Enter');
  await scanned;
  await page.getByRole('button', { name: 'Cobrar con QR' }).click();
  const sale = page.url();
  const link = await page.locator('#pay-link').getAttribute('href');
  const body = JSON.stringify({ id: `evt_${Date.now()}`, type: 'checkout.session.completed', data: { object: { id: link.split('/sim/pay/')[1], payment_status: 'paid' } } });
  expect((await send(request, body, signed(body, 'otro'))).status()).toBe(400);
  expect((await send(request, body, signed(body, secret, 1000))).status()).toBe(400);
  expect(await (await send(request, body, signed(body, secret))).text()).toContain('pagada');
  expect(await (await send(request, body, signed(body, secret))).text()).toContain('repetido');
  await page.goto(sale);
  await expect(page.locator('#status')).toHaveText('pagada');
});

test('devolver una venta la marca como devuelta', async ({ page }) => {
  await page.goto('/catalog');
  const code = await page.locator('tbody code').first().innerText();
  await page.goto('/');
  await page.getByLabel('Código de barras').fill(code);
  const scanned = page.waitForEvent('load');
  await page.keyboard.press('Enter');
  await scanned;
  await page.getByRole('button', { name: 'Tarjeta aprobada' }).click();
  await page.getByRole('button', { name: 'Devolver venta' }).click();
  await expect(page.locator('#status')).toHaveText('devuelta');
  await expect(page.getByRole('button', { name: 'Devolver venta' })).toHaveCount(0);
  await page.goto('/close');
  await expect(page.locator('#refunded')).not.toHaveText('0');
});
