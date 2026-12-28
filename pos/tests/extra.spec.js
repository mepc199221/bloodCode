const { test, expect } = require('@playwright/test');

async function emptyCart(page) {
  await page.goto('/');
  while (await page.getByRole('button', { name: 'Quitar' }).count()) {
    await page.getByRole('button', { name: 'Quitar' }).first().click();
  }
}

test('el stock limita el carrito, y el comprobante, el cierre y el CSV reflejan la venta', async ({ page, request }) => {
  await emptyCart(page);
  const stock = page.getByLabel('Stock de Candado 40 mm');
  const row = page.locator('tbody tr', { hasText: 'Candado 40 mm' });
  await page.goto('/catalog');
  try {
    await stock.fill('1');
    await row.getByRole('button', { name: 'Guardar' }).click();
    await row.getByRole('button', { name: 'Al carrito' }).click();
    await page.goto('/catalog');
    await row.getByRole('button', { name: 'Al carrito' }).click();
    await expect(page.getByRole('alert')).toContainText('No queda stock');
    await page.getByRole('button', { name: 'Tarjeta aprobada' }).click();
    await page.getByRole('link', { name: 'Ver comprobante' }).click();
    await expect(page.locator('body')).toContainText('No es una boleta');
    await expect(page.locator('body')).toContainText('Candado 40 mm');
    await page.goto('/catalog');
    await expect(stock).toHaveValue('0');
    await page.goto('/close');
    await expect(page.locator('#day-total')).not.toHaveText('$0');
    const csv = await request.get('/sales.csv');
    expect(csv.headers()['content-type']).toContain('text/csv');
    expect(await csv.text()).toContain('id,fecha_utc,medio,estado,total,proveedor');
  } finally {
    await page.goto('/catalog');
    await stock.fill('');
    await row.getByRole('button', { name: 'Guardar' }).click();
  }
});

test('al crear un usuario la caja pide clave, y se puede volver a abrir', async ({ page, browser }) => {
  await page.goto('/users');
  await page.getByLabel('Usuario nuevo').fill('pruebas');
  await page.getByLabel('Clave nueva').fill('clave-de-pruebas');
  await page.getByRole('button', { name: 'Crear usuario' }).click();
  try {
    await expect(page.locator('main')).toContainText('Has entrado como pruebas');
    const other = await browser.newPage();
    await other.goto('http://127.0.0.1:8082/dashboard');
    await expect(other).toHaveURL(/\/login$/);
    await other.getByLabel('Usuario').fill('pruebas');
    await other.getByLabel('Clave').fill('clave-equivocada');
    await other.getByRole('button', { name: 'Entrar' }).click();
    await expect(other.getByRole('alert')).toContainText('incorrectos');
    await other.getByLabel('Usuario').fill('pruebas');
    await other.getByLabel('Clave').fill('clave-de-pruebas');
    await other.getByRole('button', { name: 'Entrar' }).click();
    await expect(other).toHaveURL(/\/dashboard$/);
    const cookie = (await other.context().cookies()).find((c) => c.name === 'pos_session');
    expect(cookie.httpOnly).toBe(true);
    expect(cookie.sameSite).toBe('Strict');
    await other.close();
  } finally {
    await page.goto('/users');
    await page.getByRole('button', { name: 'Borrar usuarios y abrir la caja' }).click();
  }
  await page.context().clearCookies();
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/dashboard$/);
});
