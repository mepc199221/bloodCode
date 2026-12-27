// Graba un video de la validación y genera validation/REPORT.md.
// Usa lo que ya extrajo `blood run crawler.real.main` y abre en un navegador
// normal las mismas páginas, para comparar. Si el sitio bloquea, se anota y se para.
// Uso: node demo.js   (desde tests/e2e)
const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../..');
const out = path.join(root, 'validation');
const shots = path.join(out, 'screenshots');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(shots, { recursive: true });

const json = (file) => JSON.parse(fs.readFileSync(path.join(root, 'crawler', file), 'utf8'));
const escape = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const money = (n) => (n ? '$' + n.toLocaleString('es-CL') : '—');
const cell = (t) => String(t).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

function load(store) {
  const folder = `output/real/${store}`;
  const id = fs.readFileSync(path.join(root, 'crawler', folder, 'capture_id.txt'), 'utf8').trim();
  const captures = fs.readdirSync(path.join(root, 'crawler/captures', id))
    .filter((f) => /^\d+\.json$/.test(f)).sort()
    .map((f) => json(`captures/${id}/${f}`));
  return {
    id, captures,
    summary: json(`captures/${id}/summary.json`),
    menu: json(`${folder}/menu.json`),
    listing: json(`${folder}/listing.json`),
    product: json(`${folder}/product.json`)[0],
  };
}

// Pantalla con lo obtenido por el rastreador, para el video y las capturas.
function card(title, body) {
  return `<!doctype html><meta charset="utf-8"><style>
    body{font:17px "Segoe UI",sans-serif;background:#E9EEEC;color:#17262B;margin:0;padding:32px 48px}
    h1{font:600 30px Constantia,serif;color:#9E0B25;margin:0 0 16px}
    table{border-collapse:collapse;background:#fff;width:100%}
    td,th{border-bottom:1px solid #d5dedb;padding:7px 12px;text-align:left}
    </style><h1>${escape(title)}</h1>${body}`;
}
const table = (head, rows) => `<table><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows
  .map((r) => `<tr>${r.map((c) => `<td>${escape(c)}</td>`).join('')}</tr>`).join('')}</table>`;

const stores = [
  { key: 'easy', name: 'Easy Chile' },
  { key: 'sodimac', name: 'Sodimac Chile' },
];

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }, locale: 'es-CL',
    recordVideo: { dir: out, size: { width: 1280, height: 800 } },
  });
  const page = await context.newPage();
  const show = async (title, body, shot) => {
    await page.setContent(card(title, body));
    if (shot) await page.screenshot({ path: path.join(shots, shot) });
    await page.waitForTimeout(3500);
  };

  const md = [
    '# Validación con tiendas reales',
    '',
    `Generado el ${new Date().toISOString()} por \`tests/e2e/demo.js\`. Documento de uso interno: las imágenes muestran sitios de terceros.`,
    '',
    'Cada tienda se recorrió con tres páginas (portada, un listado y una ficha), respetando `robots.txt`, con pausas y sin proxies ni resolución de CAPTCHA.',
    '',
    'Video: [simulacion.webm](simulacion.webm)',
    '',
  ];

  await show('Validación del rastreador escrito en Blood', '<p>Tiendas: Easy Chile, Sodimac Chile y Amazon. Tres páginas por tienda como máximo.</p>');

  for (const { key, name } of stores) {
    const d = load(key);
    const pages = [
      ['home', 'Portada', d.captures[1]],
      ['listing', 'Listado', d.captures[2]],
      ['product', 'Ficha de producto', d.captures[3]],
    ].filter((p) => p[2]);
    md.push(`## ${name}`, '', '### Lo que muestra el sitio', '');
    for (const [kind, label, capture] of pages) {
      const file = `${key}-${kind}.png`;
      let problem = '';
      try {
        const response = await page.goto(capture.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        if (!response || response.status() >= 400) problem = `el navegador recibió ${response && response.status()}`;
        await page.waitForTimeout(6000);
        await page.screenshot({ path: path.join(shots, file) });
      } catch (error) {
        problem = error.message.split('\n')[0];
      }
      md.push(`**${label}** — <${capture.url}>`, '');
      if (fs.existsSync(path.join(shots, file))) md.push(`![${label} de ${name}](screenshots/${file})`, '');
      if (problem) { md.push(`> No se pudo ver en el navegador: ${problem}. No se reintenta.`, ''); break; }
    }

    md.push('### Lo que se obtuvo', '', '| Petición | Estado | Tiempo | Bytes |', '|---|---|---|---|',
      ...d.captures.map((c) => `| ${cell(c.url)} | ${c.status} | ${Math.round(c.microseconds / 1000)} ms | ${c.bytes.toLocaleString('es-CL')} |`), '',
      `Captura completa: \`crawler/captures/${d.id}/\`. Datos: \`crawler/output/real/${key}/\`.`, '',
      `**Menú:** ${d.menu.length} categorías. Primeras 10:`, '',
      ...d.menu.slice(0, 10).map((c) => `- ${cell(c.name)}`), '',
      `**Listado:** ${d.listing.length} productos, ${d.listing.filter((p) => !p.price).length} sin precio. Primeros 10:`, '',
      '| Producto | Marca | Precio | Precio normal |', '|---|---|---|---|',
      ...d.listing.slice(0, 10).map((p) => `| ${cell(p.title)} | ${cell(p.brand)} | ${money(p.price)} | ${money(p.normal_price)} |`), '');
    const f = d.product;
    if (f) {
      md.push('**Ficha:**', '', '| Campo | Valor |', '|---|---|',
        `| Título | ${cell(f.title)} |`, `| Marca | ${cell(f.brand)} |`,
        `| Precio | ${money(f.price)} |`, `| Precio normal | ${money(f.normal_price)} |`,
        `| Categoría | ${cell(f.category)} |`, `| Imagen | ${cell(f.image)} |`,
        `| Descripción | ${cell(f.description.slice(0, 300))}… |`,
        ...f.properties.map((p) => `| ${cell(p.name)} | ${cell(p.value)} |`), '');
    }

    await show(`${name}: obtenido por el rastreador`,
      `<p>Menú: ${d.menu.length} categorías. Listado: ${d.listing.length} productos.</p>` +
      table(['Producto', 'Marca', 'Precio', 'Normal'], d.listing.slice(0, 11).map((p) => [p.title, p.brand, money(p.price), money(p.normal_price)])),
      `${key}-extracted-listing.png`);
    md.push(`![Listado extraído de ${name}](screenshots/${key}-extracted-listing.png)`, '');
    if (f) {
      await show(`${name}: ficha extraída`,
        table(['Campo', 'Valor'], [['Título', f.title], ['Marca', f.brand], ['Precio', money(f.price)], ['Precio normal', money(f.normal_price)], ['Categoría', f.category],
          ...f.properties.slice(0, 9).map((p) => [p.name, p.value])]),
        `${key}-extracted-product.png`);
      md.push(`![Ficha extraída de ${name}](screenshots/${key}-extracted-product.png)`, '');
    }
  }

  const amazon = load('amazon');
  const failed = amazon.captures.map((c) => `| ${c.url} | ${c.status || 'sin respuesta'} | ${c.error || '—'} |`);
  md.push('## Amazon', '', 'Un único intento a la portada. No se obtuvo ningún dato y no se insistió ni se buscó otra vía.', '',
    '| Petición | Estado | Error |', '|---|---|---|', ...failed, '');
  await show('Amazon: sin datos', table(['Petición', 'Estado', 'Error'], amazon.captures.map((c) => [c.url, c.status || 'sin respuesta', c.error || '—'])), 'amazon-result.png');
  md.push('![Resultado de Amazon](screenshots/amazon-result.png)', '',
    '## Límites', '',
    '- Es una muestra: una categoría y un producto por tienda, no el catálogo completo.',
    '- Los spiders leen `__NEXT_DATA__`; si la tienda cambia esa estructura, hay que ajustarlos.',
    '- Los precios pueden variar según comuna y momento.',
    '- Solo se guardan el precio de oferta y el normal, no el precio con tarjeta de la tienda.',
    '- Los términos de Sodimac no permiten explotar su contenido sin consentimiento escrito: antes de un uso regular hay que pedir autorización.', '');

  fs.writeFileSync(path.join(out, 'REPORT.md'), md.join('\n'));
  const video = page.video();
  await context.close();
  await video.saveAs(path.join(out, 'simulacion.webm'));
  await video.delete();
  await browser.close();
  console.log('Listo: validation/REPORT.md');
})();
