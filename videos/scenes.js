// Guion de los videos. Cada escena tiene un texto (subtítulo y voz) y una acción en el navegador.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r/g, '');
const CRAWLER = 'http://127.0.0.1:8081';
const POS = 'http://127.0.0.1:8082';

const escape = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Copia del código real: desde la línea que coincide hasta que se cierran las llaves.
function snippet(file, start) {
  const lines = read(file).split('\n');
  const first = lines.findIndex((l) => start.test(l));
  if (first < 0) throw new Error(`No se encontró ${start} en ${file}`);
  let depth = 0;
  let opened = false;
  const out = [];
  for (const line of lines.slice(first)) {
    out.push(line);
    for (const c of line.replace(/"(\\.|[^"\\])*"/g, '')) {
      if (c === '{') { depth += 1; opened = true; }
      if (c === '}') depth -= 1;
    }
    if (opened && depth === 0) break;
  }
  return out.join('\n');
}

// Diapositiva. El margen inferior queda libre para el subtítulo.
function slide(title, body) {
  return `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;padding:36px 56px 150px;background:#E9EEEC;color:#17262B;font:21px/1.5 "Segoe UI",sans-serif}
    h1{font:600 36px Constantia,serif;color:#9E0B25;margin:0 0 18px}
    pre{background:#17262B;color:#e8f0ee;padding:18px 22px;font:16px/1.45 Consolas,monospace;margin:0 0 10px;white-space:pre-wrap}
    .file{font:600 15px Consolas,monospace;color:#0E5E5A;margin:0 0 6px}
    table{border-collapse:collapse;background:#fff;width:100%;font-size:19px}td,th{border-bottom:1px solid #d5dedb;padding:8px 14px;text-align:left}
    li{margin-bottom:8px}
    </style><h1>${escape(title)}</h1>${body}`;
}
const code = (file, text) => `<p class="file">${escape(file)}</p><pre>${escape(text)}</pre>`;
const list = (items) => `<ul>${items.map((i) => `<li>${escape(i)}</li>`).join('')}</ul>`;
const table = (head, rows) => `<table><tr>${head.map((h) => `<th>${escape(h)}</th>`).join('')}</tr>${rows
  .map((r) => `<tr>${r.map((c) => `<td>${escape(c)}</td>`).join('')}</tr>`).join('')}</table>`;

const show = (title, body) => (page) => page.setContent(slide(title, body));
const open = (url) => (page) => page.goto(url);
const scrollTo = (selector) => (page) => page.locator(selector).first().evaluate((e) => e.scrollIntoView({ behavior: 'smooth', block: 'start' }));

// Ejecuta de verdad un comando de Blood y devuelve su salida.
function blood(folder, command) {
  const podman = process.env.PODMAN || 'podman';
  try {
    return execFileSync(podman, ['run', '--rm', '-v', `${path.join(root, folder)}:/work`, 'blood:0.0.23', 'sh', '-c', `${command} 2>&1`], { encoding: 'utf8' });
  } catch (error) {
    if (error.stdout) return error.stdout; // `blood test` sale con error cuando hay fallos
    throw error;
  }
}
const tail = (text, n) => text.trim().split('\n').slice(-n).join('\n');

async function emptyCart(page) {
  await page.goto(`${POS}/`);
  const pending = page.getByRole('link', { name: 'cobro pendiente' });
  if (await pending.count()) {
    await pending.click();
    await page.getByRole('button', { name: 'Cancelar cobro' }).click();
    await page.goto(`${POS}/`);
  }
  while (await page.getByRole('button', { name: 'Quitar' }).count()) {
    await page.getByRole('button', { name: 'Quitar' }).first().click();
  }
}

async function scanFirst(page) {
  await page.goto(`${POS}/catalog`);
  const barcode = await page.locator('tbody code').first().innerText();
  await page.goto(`${POS}/`);
  await page.getByLabel('Código de barras').pressSequentially(barcode, { delay: 80 });
  await page.keyboard.press('Enter');
  await page.waitForLoadState();
}

const crawler = {
  id: 'rastreador',
  title: 'El rastreador',
  summary: 'Rastrear el sitio de práctica, leer tiempos y capturas, y seguir el tutorial.',
  scenes: [
    { chapter: 'Qué es', text: 'Este es el rastreador escrito en Blood. Vamos a usarlo contra un sitio de práctica que corre en tu propio equipo.', act: open(`${CRAWLER}/`) },
    { chapter: 'Arrancar', text: 'Se arranca con un solo script. Levanta Pingap, el sitio de práctica y la aplicación dentro de Podman.', act: show('Arrancar el rastreador', code('PowerShell', 'powershell -ExecutionPolicy Bypass -File deploy/start.ps1')) },
    { chapter: 'Formulario', text: 'En el laboratorio eliges la dirección inicial, el máximo de páginas, la pausa entre peticiones y las clases que se van a extraer.', act: async (page) => { await page.goto(`${CRAWLER}/`); await page.locator('form').evaluate((e) => e.scrollIntoView()); } },
    { chapter: 'Rastrear', text: 'Al pulsar Rastrear, el programa pide las páginas una por una, respeta robots punto txt y no repite direcciones.', act: async (page) => { await page.getByRole('button', { name: 'Rastrear' }).click(); await page.waitForLoadState(); await page.getByRole('heading', { name: 'Rendimiento' }).evaluate((e) => e.scrollIntoView()); } },
    { chapter: 'Resultados', text: 'Aquí están los registros extraídos y los avisos: una ruta prohibida, un enlace roto y un libro sin precio.', act: scrollTo('.table-wrap') },
    { chapter: 'Tiempos', text: 'Cada petición muestra su estado y cuánto tardó. Al abrirla ves las cabeceras y el cuerpo de la respuesta.', act: async (page) => { const r = page.locator('details.request').nth(1); await r.locator('summary').click(); await r.evaluate((e) => e.scrollIntoView({ block: 'start' })); } },
    { chapter: 'Capturas', text: 'Todo se guarda en formato JSON, en una carpeta por rastreo, para revisarlo después.', act: open(`${CRAWLER}/captures`) },
    { chapter: 'Tutorial', text: 'El tutorial enseña a crear tu propio módulo en siete pasos.', act: open(`${CRAWLER}/tutorial`) },
    { chapter: 'Tutorial', text: 'Cada paso termina con un resultado que puedes comprobar.', act: scrollTo('#step4') },
    { chapter: 'Historial', text: 'El historial guarda un precio solo cuando cambia, y muestra cuánto subió o bajó.', act: open(`${CRAWLER}/history`) },
    { chapter: 'Comparar', text: 'En comparar eliges dos capturas y ves estado, tiempo y tamaño de cada dirección.', act: async (page) => { await page.goto(`${CRAWLER}/compare`); await page.locator('#comparison').evaluate((e) => e.scrollIntoView()); } },
    { chapter: 'Límites', text: 'Si un sitio responde con un captcha o bloquea la petición, el rastreador se detiene. No intenta saltarlo.', act: show('Cuando hay un bloqueo', code('crawler/crawl.blood', 'if detect_block(page.status, page.body) is .Some(reason) {\n    res.warnings.push("$url: $reason. El rastreo se detiene; no se intenta saltar la protección.")\n    break\n}')) },
  ],
};

const register = {
  id: 'caja',
  title: 'La caja (punto de venta)',
  summary: 'Escanear, cobrar con QR o tarjeta simulada, ver el panel, el detector y la apariencia.',
  scenes: [
    { chapter: 'Panel', text: 'Esta es la caja. El panel resume las ventas, los productos más vendidos y los medios de pago. No se cobra dinero real.', act: open(`${POS}/dashboard`) },
    { chapter: 'Catálogo', text: 'El catálogo lista los productos con su código de barras. También puede importar lo que obtuvo el rastreador.', act: open(`${POS}/catalog`) },
    { chapter: 'Escanear', text: 'En la caja se escribe o se escanea el código. Un lector USB funciona como un teclado.', act: async (page) => { await emptyCart(page); await scanFirst(page); } },
    { chapter: 'Cobro con QR', text: 'Al cobrar con QR aparece un código que lleva a la página de pago. El código lo genera un módulo propio en Blood.', act: async (page) => { await page.getByRole('button', { name: 'Cobrar con QR' }).click(); await page.waitForLoadState(); } },
    { chapter: 'Cobro con QR', text: 'Con el simulador, esta es la pantalla que vería el comprador. Pulsa Pagar.', act: async (page, state) => { state.sale = page.url(); await page.goto(await page.locator('#pay-link').getAttribute('href')); } },
    { chapter: 'Cobro con QR', text: 'La caja se entera del pago y la venta queda como pagada.', act: async (page, state) => { await page.getByRole('button', { name: 'Pagar' }).click(); await page.waitForLoadState(); await page.goto(state.sale); } },
    { chapter: 'Tarjeta rechazada', text: 'También puedes probar un rechazo. El carrito se conserva para intentar de nuevo.', act: async (page) => { await scanFirst(page); await page.getByRole('button', { name: 'Tarjeta rechazada' }).click(); await page.waitForLoadState(); } },
    { chapter: 'Comprobante', text: 'Cada venta pagada tiene un comprobante para imprimir. No es un documento tributario.', act: async (page) => { await emptyCart(page); await scanFirst(page); await page.getByRole('button', { name: 'Tarjeta aprobada' }).click(); await page.getByRole('link', { name: 'Ver comprobante' }).click(); } },
    { chapter: 'Stock', text: 'En el catálogo puedes fijar el stock. Con stock cero, la caja no deja agregar el producto.', act: open(`${POS}/catalog`) },
    { chapter: 'Cierre', text: 'El cierre de caja suma las ventas pagadas del día y permite descargarlas en un archivo CSV.', act: open(`${POS}/close`) },
    { chapter: 'Usuarios', text: 'Si creas un usuario, la caja pide clave. Es solo para uso en tu equipo, porque no usa una conexión segura.', act: open(`${POS}/users`) },
    { chapter: 'Ventas', text: 'En ventas queda cada cobro con su estado, total, identificador y tiempo.', act: open(`${POS}/sales`) },
    { chapter: 'Detector', text: 'El detector revisa una captura o una dirección segura y busca señales de pasarelas de pago.', act: async (page) => { await page.goto(`${POS}/detector`); await page.getByRole('button', { name: 'Analizar captura' }).click(); await page.waitForLoadState(); await page.locator('#report').evaluate((e) => e.scrollIntoView()); } },
    { chapter: 'Apariencia', text: 'En apariencia eliges paleta y modo claro u oscuro. Se guarda en tu navegador.', act: async (page) => { await page.goto(`${POS}/appearance`); await page.getByRole('button', { name: 'bosque' }).click(); await page.getByRole('button', { name: 'Oscuro' }).click(); await page.waitForLoadState(); } },
    { chapter: 'Stripe', text: 'Para usar Stripe en modo de prueba, defines tu clave en la terminal antes de arrancar. Nunca se guarda en el proyecto. El cobro completo con una clave real de prueba todavía no se ha verificado.', act: show('Stripe en modo de prueba', code('PowerShell', "$env:STRIPE_SECRET_KEY = 'sk_test_...'\npowershell -ExecutionPolicy Bypass -File pos/start.ps1") + list(['Solo se aceptan claves de prueba.', 'Sin clave se usa el simulador.', 'Pendiente: verificar un cobro completo.'])) },
  ],
};

// La salida se obtiene al grabar, ejecutando los ejercicios de verdad.
const syntax = () => {
  const pending = tail(blood('exercises/pending', 'blood test -k e1'), 8);
  const solved = tail(blood('exercises/solutions', 'blood test -k e1'), 4);
  const race = tail(blood('exercises/solutions', 'blood run exercises.e7.main'), 2);
  return {
    id: 'blood',
    title: 'Sintaxis de Blood y ejercicios',
    summary: 'Funciones, errores, efectos, servicios, SQL, pruebas y concurrencia, con código real del proyecto.',
    scenes: [
      { chapter: 'Qué es Blood', text: 'Blood es un lenguaje en pre alfa. Aquí se usa en el servidor. Veremos su sintaxis con código real de este proyecto.', act: show('Blood, con código del proyecto', list(['Versión usada: 0.0.23.', 'Se compila y ejecuta dentro de Podman.', 'La firma de una función dice qué devuelve, qué puede fallar y qué necesita.'])) },
      { chapter: 'Funciones y errores', text: 'La flecha indica lo que devuelve. Fails declara los errores posibles, y fail lanza uno.', act: show('Funciones y errores', code('exercises/solutions/e1_status.blood', read('exercises/solutions/e1_status.blood').trim())) },
      { chapter: 'Structs', text: 'Un struct agrupa datos. Pub lo hace visible desde otros archivos, y un campo puede tener un valor por defecto.', act: show('Structs', code('crawler/crawl.blood', snippet('crawler/crawl.blood', /^pub struct Options/))) },
      { chapter: 'Servicios', text: 'Un service declara una capacidad, y una layer la implementa. Aquí, descargar páginas por HTTP. En las pruebas se cambia por un sitio falso en memoria.', act: show('service y layer', code('crawler/crawl.blood', snippet('crawler/crawl.blood', /^pub service Fetcher/)) + code('crawler/crawl_tests.blood', snippet('crawler/crawl_tests.blood', /^layer FakeSite/).split('\n').slice(0, 8).join('\n') + '\n        ...')) },
      { chapter: 'Efectos', text: 'Needs dice qué usa la función: aquí el descargador y el reloj. Try y catch tratan los errores, y el signo de interrogación los propaga.', act: show('needs, try y ?', code('crawler/crawl.blood', snippet('crawler/crawl.blood', /^fn disallowed_for/))) },
      { chapter: 'SQL', text: 'El SQL se escribe con el prefijo sql. Las variables viajan como parámetros, no pegadas en el texto.', act: show('SQL', code('crawler/export.blood', read('crawler/export.blood').split('\n').filter((l) => /sql"/.test(l)).map((l) => l.trim()).join('\n\n'))) },
      { chapter: 'Pruebas', text: 'Las pruebas se escriben con test y assert, en el mismo lenguaje.', act: show('Pruebas', code('crawler/crawl_tests.blood', snippet('crawler/crawl_tests.blood', /^test "visits/))) },
      { chapter: 'Ejercicio', text: 'Cada lección tiene un ejercicio. Al principio las pruebas fallan. Esta es la ejecución real del primero.', act: show('Antes de resolver e1', code('blood test -k e1', pending)) },
      { chapter: 'Ejercicio', text: 'Con la solución, las pruebas pasan.', act: show('Con la solución', code('blood test -k e1', solved)) },
      { chapter: 'Concurrencia', text: 'All ejecuta varias tareas a la vez y espera a todas. Ninguna sobrevive a su bloque.', act: show('Concurrencia estructurada', code('exercises/solutions/e7_concurrency.blood', snippet('exercises/solutions/e7_concurrency.blood', /fn at_once/)) + code('blood run exercises.e7.main', race)) },
    ],
  };
};

// Resolver un ejercicio paso a paso. La salida se obtiene al grabar.
const solving = () => {
  const failing = tail(blood('exercises/pending', 'blood test -k e8'), 7);
  const passing = tail(blood('exercises/solutions', 'blood test -k e8'), 3);
  return {
    id: 'resolver',
    title: 'Resolver un ejercicio',
    summary: 'El ejercicio e8 de principio a fin: leer, ver fallar, escribir match y comprobar.',
    scenes: [
      { chapter: 'El problema', text: 'Vamos a resolver el ejercicio ocho. Hay un enum con tres estados de un cobro, y falta describir cada uno.', act: show('El punto de partida', code('exercises/pending/e8_status.blood', read('exercises/pending/e8_status.blood').trim())) },
      { chapter: 'La prueba', text: 'La prueba dice exactamente qué texto se espera para cada estado.', act: show('Lo que se espera', code('exercises/pending/e8_status_tests.blood', read('exercises/pending/e8_status_tests.blood').trim())) },
      { chapter: 'Ver fallar', text: 'Antes de escribir nada, ejecutamos la prueba. Falla, y eso confirma que está comprobando algo.', act: show('Primera ejecución', code('blood test -k e8', failing)) },
      { chapter: 'match', text: 'Usamos match sobre el estado. Cada rama recibe los datos de esa variante, como el monto o el motivo.', act: show('La solución', code('exercises/solutions/e8_status.blood', snippet('exercises/solutions/e8_status.blood', /^pub fn describe/))) },
      { chapter: 'Exhaustivo', text: 'Si olvidas un estado, el compilador no deja seguir. Así un estado nuevo no pasa desapercibido.', act: show('match es exhaustivo', list(['Cada variante necesita su rama.', 'Los datos de la variante se leen en el patrón.', 'El match es una expresión: su valor es el resultado.'])) },
      { chapter: 'Comprobar', text: 'Volvemos a ejecutar y la prueba pasa.', act: show('Con la solución', code('blood test -k e8', passing)) },
    ],
  };
};

const making = {
  id: 'como-se-hizo',
  title: 'Cómo se construyó',
  summary: 'El proceso con OpenSpec y un asistente de IA, las tecnologías, la estructura y lo que falta.',
  scenes: [
    { chapter: 'Quién lo escribió', text: 'El código, las pruebas, las guías y estos videos los generó Claude, un asistente de inteligencia artificial de Anthropic, usando Claude Code, a partir de pedidos hechos en español.', act: show('Cómo se generó', list(['Una persona pide lo que quiere y decide el alcance.', 'El asistente propone, escribe el código, lo ejecuta y corrige los errores.', 'Lo que no se pudo comprobar queda marcado como pendiente.'])) },
    { chapter: 'OpenSpec', text: 'Antes de programar, se escribe qué debe hacer cada parte. Open Spec guarda la propuesta, los requisitos, el diseño y las tareas.', act: show('OpenSpec: de la idea a las tareas', table(['Archivo', 'Contiene'], [['proposal.md', 'Por qué y qué cambia'], ['specs/', 'Requisitos y escenarios'], ['design.md', 'Decisiones técnicas'], ['tasks.md', 'Lista de trabajo y su estado']])) },
    { chapter: 'OpenSpec', text: 'Este es un requisito real del proyecto, con su escenario comprobable.', act: show('Un requisito', code('specs/entorno-blood-code/spec.md', read('openspec/changes/guia-blood-pingap/specs/entorno-blood-code/spec.md').split('## ADDED Requirements')[1].split('#### Scenario: Windows')[0].trim())) },
    { chapter: 'Tecnologías', text: 'Estas son las tecnologías usadas.', act: show('Tecnologías', table(['Tecnología', 'Para qué'], [['Blood 0.0.23', 'Toda la lógica y las páginas'], ['pkg/http y pkg/sql', 'Servidor, cliente HTTP y SQLite'], ['Pingap 0.18.0', 'Sirve el sitio y hace de proxy'], ['Podman', 'Ejecuta todo en contenedores'], ['Playwright', 'Pruebas de navegador y estos videos'], ['Stripe (prueba)', 'Cobro, con simulador si no hay clave'], ['Go/chi y Preact', 'Comparación del historial de precios'], ['Kokoro (explainroo) y ffmpeg', 'Voz local y montaje']])) },
    { chapter: 'Arquitectura', text: 'El navegador habla con Pingap, y Pingap entrega las peticiones al servidor escrito en Blood.', act: show('Arquitectura', code('Flujo', 'Navegador -> Pingap :8081 -> formulario (Blood) -> rastreador (Blood) -> Pingap :8080\n                                                    -> JSON, CSV y SQLite\n\nNavegador -> Pingap :8082 -> caja (Blood) -> SQLite\n                                          -> simulador o Stripe de prueba\n\nNavegador -> Go/chi :8083 -> historial (solo lectura), interfaz Preact + WebAssembly de Blood')) },
    { chapter: 'Estructura', text: 'Cada módulo tiene su carpeta. Los nombres del código están en inglés y los comentarios en español.', act: show('Estructura del proyecto', table(['Carpeta', 'Contenido'], [['crawler/', 'Rastreador'], ['pos/', 'Caja'], ['exercises/ y guide/', 'Ejercicios y lecciones'], ['deploy/', 'Imagen, Pingap y arranque'], ['compare/', 'Historial con Go y Preact'], ['tests/', 'Integración y navegador'], ['openspec/', 'Requisitos y tareas']])) },
    { chapter: 'Verificación', text: 'Para saber que funciona hay pruebas en Blood, una prueba de integración y pruebas de navegador. Se ejecutan con dos comandos.', act: show('Cómo se comprueba', code('PowerShell', 'powershell -ExecutionPolicy Bypass -File tests/run.ps1\npowershell -ExecutionPolicy Bypass -File pos/tests/run.ps1')) },
    { chapter: 'Pendiente', text: 'Faltan tres cosas: probar un cobro con una clave de Stripe de prueba, verificar Blood Code en Windows y repetir la instalación en un equipo nuevo.', act: show('Lo que falta', list(['Cobro completo contra Stripe en modo de prueba.', 'Guía de T3 Code y Blood Code en Windows.', 'Recorrido en un equipo nuevo.'])) },
  ],
};

module.exports = { videos: () => [crawler, register, syntax(), solving(), making] };
