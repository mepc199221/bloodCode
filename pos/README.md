# Caja en Blood (POS de práctica)

Punto de venta escrito en [Blood](https://github.com/anomalyco/blood), separado del rastreador. Cobra **solo en modo de prueba**. Plan y requisitos: [`openspec/changes/pos-blood-stripe`](../openspec/changes/pos-blood-stripe).

## Arrancar

Desde la carpeta del proyecto, en PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File pos/start.ps1
```

Abre <http://127.0.0.1:8082>.

## Qué probar

0. **Panel** (<http://127.0.0.1:8082/dashboard>): cifras y gráficos de las ventas. El menú de la izquierda lleva a cada sección y el buscador filtra el catálogo.
1. **Catálogo:** copia un código, o pulsa *Importar* para traer los productos que obtuvo el rastreador.
2. **Caja:** escanea. Un lector USB funciona como un teclado (escribe el código y pulsa Enter).
3. **Cobrar:** *Cobrar con QR*, *Tarjeta aprobada*, *Tarjeta rechazada* o *Sin respuesta* (solo simulador).
4. **Ventas:** estado, total, identificador y tiempo de cada cobro.
5. **Detector:** analiza una captura del rastreador o una dirección `https://`.
6. **Apariencia:** arriba cambias entre claro, oscuro y automático; en *Apariencia* eliges paleta o tus colores de menú, acento y texto. Se guarda en tu navegador (cookie `pos_theme`), no en la caja.

## Usar Stripe de prueba

Sin clave se usa un **simulador** (la pantalla lo indica). Con tu clave de prueba:

```powershell
$env:STRIPE_SECRET_KEY = 'sk_test_...'
powershell -ExecutionPolicy Bypass -File pos/start.ps1
```

- Una clave que no empiece por `sk_test_` o `rk_test_` se rechaza.
- No guardes la clave en archivos del proyecto.
- El QR lleva a la página de Stripe y se puede abrir desde el teléfono. Al terminar, el teléfono intenta volver a `127.0.0.1` y no carga: el resultado se ve en la caja.
- **Falta verificar** un cobro completo con una clave real de prueba. Lo comprobado hasta ahora: la conexión llega a Stripe y una clave inválida se rechaza.

## Devoluciones y avisos

En una venta pagada, *Devolver venta* devuelve el total y repone el stock. `/webhooks/stripe` recibe los avisos de Stripe y solo acepta los firmados con `STRIPE_WEBHOOK_SECRET`; sin esa variable responde 503.

## Archivos

| Archivo | Hace |
|---|---|
| `barcode.blood`, `money.blood` | Códigos EAN-13 y formato en pesos |
| `store.blood`, `import.blood` | Catálogo, carrito y ventas en SQLite |
| `payment.blood`, `stripe.blood` | Proveedor de pago: simulador y Stripe |
| `qr.blood` | Generador de códigos QR en SVG |
| `webhook.blood` | Firma y avisos de Stripe |
| `detector.blood`, `analyze.blood` | Detector de pasarelas |
| `dashboard.blood` | Panel con gráficos SVG |
| `theme.blood` | Modo claro u oscuro, paletas y colores propios |
| `web.blood`, `pages.blood`, `view.blood` | Servidor y pantallas, sin JavaScript |

## Pruebas

Con el POS arrancado **sin** clave:

```powershell
powershell -ExecutionPolicy Bypass -File pos/tests/run.ps1
```

Las pruebas de navegador crean ventas de ejemplo en `pos/data/pos.db`; bórralo para empezar de cero.

## Límites

- No cobra dinero real. Según lo consultado, Stripe no permite a un comercio chileno cobrar de verdad; no se verificó en su lista oficial.
- Tiene usuarios opcionales, stock y comprobante, pero no boletas tributarias, terminal físico ni lectura con cámara. Es para un solo equipo.
- El detector no entra al carrito ni al pago, así que "no detectada" no significa que el sitio no use una pasarela.
