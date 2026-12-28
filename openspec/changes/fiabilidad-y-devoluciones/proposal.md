## Why

Los cambios solo se comprueban a mano en un equipo, el rastreador vuelve a descargar lo que no cambió y falla ante errores pasajeros, y la caja no puede devolver una venta ni enterarse de un pago sin que alguien mire la pantalla.

## What Changes

- Pruebas automáticas en GitHub Actions y documentación al día.
- Rastreador: peticiones condicionales, reintentos con espera y alertas de cambio de precio.
- Caja: devoluciones con reposición de stock y webhooks de Stripe con verificación de firma.

## Capabilities

### New Capabilities
- `integracion-continua`: comprobación de cada PR en una máquina limpia.
- `rastreador-fiabilidad`: caché condicional, reintentos y alertas.
- `pos-devoluciones`: devoluciones y avisos firmados de pago.

### Modified Capabilities

Ninguna: no hay especificaciones archivadas.

## Impact

Flujo en `.github/workflows/`; nueva base `crawler/output/cache.db`; nuevos estados y rutas en la caja; variable opcional `STRIPE_WEBHOOK_SECRET`.
