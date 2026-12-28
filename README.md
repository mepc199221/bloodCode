# bloodCode

Proyecto didáctico para aprender el lenguaje [Blood](https://github.com/anomalyco/blood) (0.0.23, en pre-alfa) construyendo dos aplicaciones pequeñas. Todo el código de aplicación es Blood; los comentarios están en español y el código y las rutas en inglés.

| Módulo | Qué es | Dirección |
|---|---|---|
| [`crawler/`](crawler) | Rastreador web inspirado en [Scrapy](https://www.scrapy.org/), con formulario, tutorial, tiempos y capturas JSON | <http://127.0.0.1:8081> |
| [`pos/`](pos/README.md) | Caja (punto de venta): escaneo, cobro con Stripe de prueba, QR, panel y detector de pasarelas | <http://127.0.0.1:8082> |
| [`exercises/`](exercises) | Doce ejercicios de Blood con sus soluciones | — |
| [`compare/`](compare) | El historial de precios con Go/chi y Preact, para comparar | <http://127.0.0.1:8083> |

## Contenido

- [Requisitos](#requisitos)
- [Arranque rápido](#arranque-rápido)
- [Videos tutoriales](#videos-tutoriales)
- [Cómo aprender](#cómo-aprender)
- [Rastreador](#rastreador)
- [Tiendas reales](#tiendas-reales-easy-y-sodimac)
- [Caja (POS)](#caja-pos)
- [Pruebas](#pruebas)
- [Estructura](#estructura)
- [OpenSpec](#openspec)
- [Estado](#estado)
- [Precauciones](#precauciones)

## Requisitos

| Herramienta | Versión probada | Para qué |
|---|---|---|
| Windows con WSL 2 | Windows 11 | Sistema |
| Podman | 5.8.10 | Compilar y ejecutar; no hace falta instalar Blood |
| Node.js | 24 | Solo las pruebas de navegador |

Las imágenes usadas son `blood:0.0.23` (se construye desde [`deploy/Containerfile.blood`](deploy/Containerfile.blood)) y `vicanso/pingap:0.18.0`.

```powershell
winget install --id RedHat.Podman -e
# abre una terminal nueva
podman machine init      # solo la primera vez
podman machine start
```

## Arranque rápido

En PowerShell, desde la carpeta del proyecto. La primera vez descarga imágenes y compila, así que tarda más.

```powershell
git clone https://github.com/mepc199221/bloodCode.git
cd bloodCode
powershell -ExecutionPolicy Bypass -File deploy/start.ps1   # rastreador
powershell -ExecutionPolicy Bypass -File pos/start.ps1      # caja
```

| Dirección | Qué es |
|---|---|
| <http://127.0.0.1:8081> | Laboratorio: formulario, tiempos y resultados |
| <http://127.0.0.1:8081/tutorial> | Tutorial: crear un módulo en 7 pasos |
| <http://127.0.0.1:8081/captures> | Capturas guardadas |
| <http://127.0.0.1:8080> | Sitio de práctica |
| <http://127.0.0.1:8082> | Caja |

Para apagar: `podman pod stop practice pos`. Si cambias un `.blood`, vuelve a ejecutar el `start.ps1` del módulo.

## Videos tutoriales

Con las aplicaciones arrancadas: <http://127.0.0.1:8081/videos/index.html> (o `/videos/index.html` en la caja). Hay cinco, con subtítulos, voz en español ([Kokoro](https://github.com/vincentsch/explainroo), generada en tu equipo), capítulos y transcripción: el rastreador, la caja, la sintaxis de Blood, cómo resolver un ejercicio y cómo se construyó el proyecto.

Para volver a grabarlos hacen falta ffmpeg, Node.js, espeak-ng, unos 1,1 GB de modelos de voz y las dos aplicaciones arrancadas, la caja sin clave de Stripe:

```powershell
cd tests/e2e; npm ci; npx playwright install chromium; cd ../..
winget install --id eSpeak-NG.eSpeak-NG -e
cd videos/voice; npm ci --ignore-scripts; node node_modules/explainroo/bin/explainroo.js doctor --fetch --language es; cd ../..
node videos/make.js
```

La grabación añade ventas de ejemplo a la caja. El guion está en [`videos/scenes.js`](videos/scenes.js).

## Cómo aprender

1. [Sitio de práctica](guide/02-practice-site.md): el catálogo inventado que se rastrea.
2. [Lecciones de Blood](guide/03-lessons.md): seis lecciones, una opcional sobre concurrencia y cinco de ampliación.
3. [Formulario y pruebas](guide/04-form-and-tests.md).
4. [Spiders de menú, listado y ficha](guide/05-store-spiders.md).
5. [La misma función con Preact y Go/chi](guide/06-comparison.md).

Opcional: [T3 Code y Blood Code](guide/01-blood-code.md), una aplicación de terceros escrita en Blood. **Sus pasos no se han verificado en Windows.**

### Ejercicios

Edita los archivos de `exercises/pending/` y ejecuta:

```powershell
podman run --rm -v "${PWD}/exercises/pending:/work" blood:0.0.23 sh -c "blood test -k e1"
```

| Ejercicio | Tema |
|---|---|
| `e1` | Funciones, errores y efectos |
| `e2` | Texto y tipos |
| `e3` | Estructuras y listas |
| `e4` | Colecciones sin duplicados |
| `e5` | Contar con un `Map` |
| `e6` | Respetar rutas prohibidas |
| `e7` | Descargas a la vez (opcional) |
| `e8` | `enum` y `match` |
| `e9` | `Map` |
| `e10` | Genéricos |
| `e11` | Historial de precios |
| `e12` | Stock y errores con datos |

## Rastreador

```
Navegador → Pingap :8081 → formulario (Blood) → rastreador (Blood) → Pingap :8080
                                                        └→ JSON, CSV y SQLite
```

- Recorre en anchura, una sola vez cada URL y sin salir del origen.
- Respeta `robots.txt`, con pausa y máximo de páginas.
- Ante un CAPTCHA o un estado 403, 429 o 503 **se detiene**; no intenta saltarlo.
- Historial de precios (`/history`) y comparación de dos capturas (`/compare`).
- Rastreo programado: añade `--pod practice -e TIMES=3 -e INTERVAL_SECONDS=300` y ejecuta `blood run crawler.schedule.main`.
- Spiders de menú, listado, ficha e inventario sobre [books.toscrape.com](https://books.toscrape.com) ([guía](guide/05-store-spiders.md)).

### Caché, reintentos y alertas

- **Solo lo que cambió:** marca la casilla *Pedir solo lo que cambió* (o usa `USE_CACHE=1` por línea de comandos). Envía `If-None-Match` e `If-Modified-Since`; ante un 304 reutiliza la copia de `crawler/output/cache.db`. El rastreo programado la usa siempre.
- **Reintentos:** como máximo dos. Ante fallo de red, 502 o 504 espera 1 s y 2 s. Ante 429 o 503 solo reintenta si el sitio envía `Retry-After` de 30 s o menos. Un CAPTCHA o un 403 detiene el rastreo sin insistir.
- **Alertas:** los precios que suben o bajan un 5 % o más se avisan en pantalla y en la consola, y se marcan con ⚠ en el [historial](http://127.0.0.1:8081/history). Por línea de comandos el umbral se cambia con `ALERT_PERCENT`.

Para probarlas: rastrea con la casilla marcada, cambia un precio en `site/index.html` y vuelve a rastrear.

### Capturas y tiempos

Cada rastreo crea `crawler/captures/<fecha>/` con un archivo por petición (`001.json`, ...) y un `summary.json`: URL, estado, tipo de contenido, cabeceras, microsegundos, bytes y el cuerpo completo. El resumen separa el tiempo de red del de las pausas.

- Las cookies (`set-cookie`) se guardan como `(oculto)`, pero el cuerpo puede tener datos sensibles.
- Solo se capturan respuestas de texto, de hasta 8 MiB.
- Las carpetas no se borran solas y no se suben a Git.

## Tiendas reales (Easy y Sodimac)

[`crawler/real_stores.blood`](crawler/real_stores.blood) lee el JSON que cada página trae incrustado; [`crawler/real.blood`](crawler/real.blood) pide solo la portada, un listado y una ficha.

```powershell
podman run --rm -v blood-cache:/root/.cache -v "${PWD}/crawler:/work" blood:0.0.23 sh -c "blood pkg fetch && blood run crawler.real.main"
cd tests/e2e; npm ci; node demo.js   # video, capturas de pantalla y reporte en validation/
```

Los datos quedan en `crawler/output/real/`. En la prueba del 27-12-2026:

| Tienda | Menú | Listado | Ficha |
|---|---|---|---|
| Easy | 201 categorías | 40 productos | 1 |
| Sodimac | 23 categorías | 48 productos | 1 |
| Amazon | La portada no respondió al único intento; no se insistió | | |

La carpeta `validation/` se genera en tu equipo y **no se publica**, porque contiene capturas de sitios de terceros. Los términos de Sodimac exigen consentimiento escrito para explotar su contenido: pide autorización antes de un uso regular.

## Caja (POS)

Módulo aparte, con su [guía propia](pos/README.md).

- **Caja:** escaneo de códigos (un lector USB funciona como teclado) y carrito.
- **Cobro:** QR o tarjeta, con un simulador o con Stripe en modo de prueba.
- **Panel:** ventas, productos más vendidos y medios de pago en gráficos.
- **Catálogo:** puede importar los productos que obtuvo el rastreador; muestra los precios que cambiarían antes de aplicarlos.
- **Stock:** opcional por producto; con stock fijado no se vende más de lo que queda.
- **Comprobante, cierre y CSV:** comprobante imprimible (no es un documento tributario), cierre por día UTC y exportación.
- **Usuarios:** opcionales; al crear el primero, la caja pide clave (Argon2id). Solo para uso local.
- **Detector:** busca pasarelas de pago en una captura o una dirección `https://`.
- **Apariencia:** claro, oscuro o automático, paletas y colores propios, guardados en el navegador.

Para usar Stripe de prueba, define la clave en tu terminal antes de arrancar:

```powershell
$env:STRIPE_SECRET_KEY = 'sk_test_...'
powershell -ExecutionPolicy Bypass -File pos/start.ps1
```

Solo se aceptan claves de prueba. No la guardes en archivos del proyecto.

### Devoluciones y avisos de Stripe

- **Devolver:** en una venta pagada, *Devolver venta* devuelve el total una sola vez y repone el stock. El cierre del día la muestra aparte.
- **Webhooks:** `/webhooks/stripe` marca ventas como pagadas o vencidas. Verifica la firma HMAC-SHA256, rechaza avisos de más de 5 minutos y procesa cada evento una vez.

Para recibir avisos reales en tu equipo se necesita la [CLI de Stripe](https://docs.stripe.com/stripe-cli); este paso **no se ha verificado**:

```powershell
stripe listen --forward-to 127.0.0.1:8082/webhooks/stripe   # muestra un secreto whsec_...
$env:STRIPE_WEBHOOK_SECRET = 'whsec_...'                    # en otra terminal
powershell -ExecutionPolicy Bypass -File pos/start.ps1
```

## Pruebas

```powershell
powershell -ExecutionPolicy Bypass -File tests/run.ps1       # con deploy/start.ps1 arrancado
powershell -ExecutionPolicy Bypass -File pos/tests/run.ps1   # con la caja arrancada sin clave
```

| Módulo | Unitarias (Blood) | Integración | Navegador (Playwright) |
|---|---|---|---|
| Rastreador | 30 | Rastreo local contra `tests/expected/books.csv` | 18 |
| Caja | 32 | — | 14 |

Los reportes del rastreador quedan en `tests/reports/`.

La prueba de webhooks firmados necesita `$env:STRIPE_WEBHOOK_SECRET` con cualquier valor de prueba antes de arrancar la caja y ejecutar las pruebas; sin él se omite.

[GitHub Actions](.github/workflows/tests.yml) ejecuta todo esto en cada pull request hacia `main`.

## Estructura

| Ruta | Contenido |
|---|---|
| `crawler/html.blood`, `url.blood`, `robots.blood`, `block.blood` | Parser, enlaces, `robots.txt` y bloqueos |
| `crawler/spider.blood`, `crawl.blood`, `components.blood` | Extracción, recorrido y spiders |
| `crawler/export.blood`, `capture.blood` | JSON, CSV, SQLite y capturas |
| `crawler/web.blood`, `view.blood`, `tutorial.blood`, `pulse.blood` | Interfaz web |
| `crawler/main.blood`, `store.blood`, `real.blood` | Entradas por línea de comandos |
| `pos/` | Caja |
| `.github/workflows/` | Pruebas automáticas |
| `compare/` | Go/chi, Preact y la función Blood en WebAssembly |
| `exercises/` | Ejercicios y soluciones |
| `videos/` | Guion, grabación y página de los videos tutoriales |
| `guide/` | Guías |
| `site/` | Catálogo inventado para practicar |
| `deploy/` | Imagen de Blood, configuración de Pingap y arranque |
| `tests/` | Integración y navegador del rastreador |
| `openspec/` | Propuestas, especificaciones, diseños y tareas |

## OpenSpec

El proyecto se planifica con OpenSpec (probado con 1.7.0):

| Cambio | Alcance | Abierto |
|---|---|---|
| [`guia-blood-pingap`](openspec/changes/guia-blood-pingap) | Rastreador, guías y pruebas | 4.2: verificar Blood Code en Windows |
| [`pos-blood-stripe`](openspec/changes/pos-blood-stripe) | Caja | 3.2: verificar contra Stripe con una clave de prueba |
| [`ampliacion-modulos`](openspec/changes/ampliacion-modulos) | Historial, stock, usuarios, lecciones y comparación | — |
| [`fiabilidad-y-devoluciones`](openspec/changes/fiabilidad-y-devoluciones) | CI, caché, reintentos, alertas, devoluciones y webhooks | 3.1: cobro real de prueba |

```powershell
openspec validate guia-blood-pingap --strict
openspec validate pos-blood-stripe --strict
```

## Estado

| Parte | Estado |
|---|---|
| Rastreador, formulario, sitio de práctica, lecciones y pruebas | Hecho |
| Descarga concurrente (lección y ejercicio `e7`) | Hecho |
| Spiders de Easy y Sodimac | Hecho, como muestra de una categoría y un producto |
| Caja con simulador | Hecho |
| Caché condicional, reintentos y alertas | Hecho |
| Devoluciones y webhooks firmados | Hecho con el simulador y avisos firmados en local; sin probar contra Stripe |
| Pruebas automáticas (GitHub Actions) | Escritas, sin ejecutar hasta subirlas |
| Cobro completo contra Stripe de prueba | Sin verificar |
| Guía de T3 Code y [Blood Code](https://bloodcode.dev/) | Escrita, sin verificar en Windows |
| Historial, stock, comprobante, cierre, usuarios y ejercicios e8-e12 | Hecho |
| Comparación con Preact y Go/chi | Hecho |

Recorrido el 27-12-2026 sobre una copia limpia de los archivos, en un Windows 11 con la imagen de Blood y la caché de paquetes ya presentes. Falta repetirlo en un equipo nuevo.

## Precauciones

- Blood está en pre-alfa y puede cambiar sin compatibilidad. Su TLS no está auditado: no lo uses en producción ni para enviar contraseñas.
- El rastreador no tiene usuarios y en la caja son opcionales. Las dos aplicaciones son solo para tu equipo (`127.0.0.1`).
- La caja no cobra dinero real. Según lo consultado, Stripe no permite a un comercio chileno cobrar de verdad; no se verificó en su lista oficial.
- Antes de rastrear un sitio de terceros, revisa sus términos y su `robots.txt`.
