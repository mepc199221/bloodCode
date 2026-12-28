const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const jsQR = require('jsqr');
const { PNG } = require('pngjs');

async function decode(locator) {
  const png = PNG.sync.read(await locator.screenshot());
  const found = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  return found && found.data;
}

// Deja la caja sin cobros pendientes y con el carrito vacío.
async function reset(page) {
  await page.goto('/');
  const pending = page.getByRole('link', { name: 'cobro pendiente' });
  if (await pending.count()) {
    await pending.click();
    await page.getByRole('button', { name: 'Cancelar cobro' }).click();
    await page.goto('/');
  }
  while (await page.getByRole('button', { name: 'Quitar' }).count()) {
    await page.getByRole('button', { name: 'Quitar' }).first().click();
  }
}

async function firstCode(page) {
  await page.goto('/catalog');
  return page.locator('tbody code').first().innerText();
}

async function scan(page, code) {
  await page.goto('/');
  await page.getByLabel('Código de barras').fill(code);
  // Se espera la carga de la página que llega tras la redirección, no la que ya estaba.
  const loaded = page.waitForEvent('load');
  await page.keyboard.press('Enter'); // como lo hace un lector USB
  await loaded;
}

test('escanea, rechaza códigos malos y cobra con tarjeta de prueba', async ({ page }) => {
  await reset(page);
  const code = await firstCode(page);
  await scan(page, code);
  await scan(page, code);
  await expect(page.locator('#cart .total')).toHaveText('$13.980');
  await expect(page.getByLabel('Código de barras')).toBeFocused();
  await scan(page, '123');
  await expect(page.getByRole('alert')).toContainText('13 dígitos');
  await page.getByRole('button', { name: 'Tarjeta rechazada' }).click();
  await expect(page.locator('#status')).toHaveText('rechazada');
  await page.goto('/');
  await expect(page.locator('#cart .total')).toHaveText('$13.980');
  await page.getByRole('button', { name: 'Sin respuesta' }).click();
  await expect(page.getByRole('alert')).toContainText('no respondió');
  await page.getByRole('button', { name: 'Tarjeta aprobada' }).click();
  await expect(page.locator('#status')).toHaveText('pagada');
  await page.goto('/');
  await expect(page.locator('#cart')).toContainText('Vacío');
  await page.goto('/sales');
  await expect(page.locator('tbody tr').first()).toContainText('pagada');
});

test('cobra con QR: el código se lee y la caja se entera del pago', async ({ page, context }) => {
  await reset(page);
  await scan(page, await firstCode(page));
  await page.getByRole('button', { name: 'Cobrar con QR' }).click();
  await expect(page.locator('#status')).toHaveText('pendiente');
  const link = await page.locator('#pay-link').getAttribute('href');
  expect(await decode(page.locator('svg.qr'))).toBe(link);
  const phone = await context.newPage();
  await phone.goto(link);
  await phone.getByRole('button', { name: 'Pagar' }).click();
  await expect(phone.locator('body')).toContainText('Pago recibido');
  // La pantalla de la caja se actualiza sola.
  await expect(page.locator('#status')).toHaveText('pagada', { timeout: 10000 });
});

test('cancela un cobro con QR y conserva el carrito', async ({ page }) => {
  await reset(page);
  const code = await firstCode(page);
  await scan(page, code);
  await page.getByRole('button', { name: 'Cobrar con QR' }).click();
  const link = await page.locator('#pay-link').getAttribute('href');
  await scan(page, code);
  await expect(page.getByRole('alert')).toContainText('cobro pendiente');
  await page.getByRole('link', { name: 'cobro pendiente' }).click();
  await page.getByRole('button', { name: 'Cancelar cobro' }).click();
  await expect(page.locator('#status')).toHaveText('cancelada');
  await page.goto(link);
  await expect(page.locator('body')).toContainText('ya no acepta pagos');
  await page.goto('/');
  await expect(page.locator('#cart .total')).toHaveText('$6.990');
});

test('los QR largos se leen', async ({ page }) => {
  const folder = path.join(__dirname, '..', 'data', 'qr');
  for (const length of [10, 60, 130, 250, 420, 600, 850]) {
    const svg = fs.readFileSync(path.join(folder, `${length}.svg`), 'utf8');
    await page.setContent(`<div style="width:700px">${svg}</div>`);
    expect(await decode(page.locator('svg')), `largo ${length}`).toBe(fs.readFileSync(path.join(folder, `${length}.txt`), 'utf8'));
  }
});

test('el detector analiza una captura y rechaza direcciones que no son https', async ({ page }) => {
  await page.goto('/detector');
  const analyze = page.getByRole('button', { name: 'Analizar captura' });
  if (await analyze.count()) {
    await analyze.click();
    await expect(page.locator('#report')).toContainText('Páginas analizadas');
  }
  await page.getByLabel('Dirección https').fill('http://127.0.0.1:8080/');
  await page.getByRole('button', { name: 'Analizar dirección' }).click();
  await expect(page.locator('#report')).toContainText('https://');
});

test('rechaza cobros enviados desde otro sitio', async ({ request }) => {
  for (const route of ['/pay', '/scan', '/detector/url']) {
    const r = await request.post(route, { headers: { 'sec-fetch-site': 'cross-site' }, form: { a: 'b' } });
    expect(r.status(), route).toBe(403);
  }
});

test('el menú lateral, el panel y el buscador', async ({ page }) => {
  await reset(page);
  await page.goto('/dashboard');
  const nav = page.getByRole('navigation', { name: 'Secciones' });
  await expect(nav.getByRole('link')).toHaveCount(8);
  await expect(nav.locator('[aria-current]')).toHaveText('Panel');
  const before = Number(await page.locator('#paid-count').innerText());
  await scan(page, await firstCode(page));
  await page.getByRole('button', { name: 'Tarjeta aprobada' }).click();
  await page.goto('/dashboard');
  await expect(page.locator('#paid-count')).toHaveText(String(before + 1));
  await page.getByRole('searchbox', { name: 'Buscar producto' }).fill('martillo');
  await page.keyboard.press('Enter');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await page.getByRole('button', { name: 'Al carrito' }).click();
  await expect(page.locator('#cart')).toContainText('Martillo');
  await page.goto('/catalog?q=zzzz');
  await expect(page.locator('main')).toContainText('No hay productos');
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/dashboard');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('cada navegador guarda su propia apariencia', async ({ page, context, browser }) => {
  const side = (p) => p.locator('.side').evaluate((e) => getComputedStyle(e).backgroundColor);
  await page.goto('/appearance');
  await page.getByRole('button', { name: 'bosque' }).click();
  await page.reload();
  expect(await side(page)).toBe('rgb(31, 77, 58)');
  const saved = (await context.cookies()).find((c) => c.name === 'pos_theme');
  expect(saved.value).toContain('1f4d3a');
  // Otro navegador sigue con la apariencia inicial.
  const other = await browser.newPage();
  await other.goto('http://127.0.0.1:8082/appearance');
  expect(await side(other)).toBe('rgb(27, 74, 110)');
  await other.close();
  // Una cookie alterada se ignora y no llega a la hoja de estilo.
  await context.addCookies([{ ...saved, value: 'dark.zzzzzz.}body{.a.b.c.d' }]);
  await page.reload();
  expect(await side(page)).toBe('rgb(27, 74, 110)');
});

test('apariencia: modos, paletas, colores propios y rechazo de texto ilegible', async ({ page }) => {
  const color = (selector, property) => page.locator(selector).first().evaluate((e, p) => getComputedStyle(e)[p], property);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/appearance');
  await page.getByRole('button', { name: 'Restablecer todo' }).click();
  expect(await color('.panel', 'backgroundColor')).toBe('rgb(255, 255, 255)');
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await color('.panel', 'backgroundColor')).toBe('rgb(24, 35, 42)');
  await page.getByRole('button', { name: 'Claro' }).click();
  expect(await color('.panel', 'backgroundColor')).toBe('rgb(255, 255, 255)');
  await page.goto('/sales');
  await page.getByRole('button', { name: 'Oscuro' }).click();
  await expect(page).toHaveURL(/\/sales$/);
  expect(await color('.side', 'backgroundColor')).toBe('rgb(27, 74, 110)');
  await page.goto('/appearance');
  await page.getByRole('button', { name: 'vino' }).click();
  await expect(page.getByRole('button', { name: 'vino' })).toHaveAttribute('aria-pressed', 'true');
  expect(await color('.side', 'backgroundColor')).toBe('rgb(90, 31, 51)');
  expect(await color('.panel', 'backgroundColor')).toBe('rgb(24, 35, 42)'); // el modo se conserva
  await page.getByLabel('Menú lateral').fill('#203040');
  await page.getByLabel('Texto (modo oscuro)').fill('#ffeecc');
  await page.getByRole('button', { name: 'Guardar colores' }).click();
  expect(await color('.side', 'backgroundColor')).toBe('rgb(32, 48, 64)');
  expect(await color('body', 'color')).toBe('rgb(255, 238, 204)');
  await page.getByLabel('Texto del menú').fill('#223344');
  await page.getByRole('button', { name: 'Guardar colores' }).click();
  await expect(page.getByRole('alert')).toContainText('menú');
  expect(await color('.side', 'color')).toBe('rgb(255, 255, 255)');
  await page.getByRole('button', { name: 'Restablecer todo' }).click();
  expect(await color('.side', 'backgroundColor')).toBe('rgb(27, 74, 110)');
});
