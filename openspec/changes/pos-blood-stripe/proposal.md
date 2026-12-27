## Why

El proyecto ya enseña a obtener datos de tiendas con Blood. Falta un segundo ejercicio de desarrollo donde esos datos se usen: un punto de venta (POS) que escanee productos, cobre con Stripe en modo de prueba y reconozca qué pasarelas de pago usa un sitio.

## What Changes

- Nuevo módulo independiente en `pos/`, escrito en Blood, sin cambios en `crawler/`.
- Caja: lectura de códigos de barras (lector USB o teclado), carrito, cobro y registro de ventas.
- Cobro con QR: el cliente paga desde su teléfono en la página de Stripe y la caja muestra el estado.
- Detector de pasarelas: informe de Webpay/Transbank, Mercado Pago, PayPal, Stripe y Khipu en páginas y capturas.
- Stripe solo en modo de prueba, con un simulador local mientras no haya clave.
- Catálogo de ejemplo, con opción de importar los listados que obtuvo el rastreador.

## Capabilities

### New Capabilities

- `pos-caja`: catálogo, escaneo, carrito, cobro de prueba y ventas.
- `pos-cobro-qr`: cobro mediante un código QR hacia Stripe Checkout y seguimiento de su estado.
- `detector-pasarelas`: detección de pasarelas de pago a partir del contenido de páginas.

### Modified Capabilities

Ninguna.

## Impact

- Carpeta nueva `pos/` con su propio paquete Blood, pruebas y script de arranque.
- Puerto local nuevo: `127.0.0.1:8082`.
- Dependencia externa nueva: la API de Stripe (opcional; sin clave se usa el simulador).
- Lee, sin modificarlos, `crawler/output/real/*/listing.json` y las capturas.
- Fuera de alcance: cobros reales, terminales físicos, facturación o boleta electrónica.
