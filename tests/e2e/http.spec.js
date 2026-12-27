const { test, expect } = require('@playwright/test');

const site = 'http://127.0.0.1:8080';

test('el site de práctica responde con los tipos correctos', async ({ request }) => {
  const response = await request.get(`${site}/index.html`);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/html');
  const robots = await request.get(`${site}/robots.txt`);
  expect(await robots.text()).toContain('Disallow: /private/');
});

test('una route inexistente responde 404', async ({ request }) => {
  expect((await request.get(`${site}/missing.html`)).status()).toBe(404);
  expect((await request.get('/missing')).status()).toBe(404);
});

test('rechaza el envío desde otro sitio', async ({ request }) => {
  const r = await request.post('/crawl', { headers: { 'sec-fetch-site': 'cross-site' }, form: { url: 'x' } });
  expect(r.status()).toBe(403);
});

test('un formulario inválido responde 400', async ({ request }) => {
  const r = await request.post('/crawl', { form: { url: 'ftp://x' } });
  expect(r.status()).toBe(400);
});
