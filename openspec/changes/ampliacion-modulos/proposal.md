## Why

El rastreador y la caja funcionan por separado y cada rastreo olvida el anterior. Ampliarlos da material de aprendizaje sobre SQL, sesiones y comparación de tecnologías.

## What Changes

- Rastreador: historial de precios, comparación de dos capturas y rastreo programado por línea de comandos.
- Caja: stock, comprobante imprimible, cierre diario, exportación CSV, usuarios con clave (opcionales) y vista previa al actualizar precios desde un rastreo.
- Lecciones y ejercicios e8 a e12, y un video que resuelve un ejercicio paso a paso.
- Comparación: el historial de precios con API en Go/chi, SQLite sin CGO e interfaz Preact que usa lógica Blood compilada a WebAssembly.

## Capabilities

### New Capabilities
- `rastreador-historial`: precios a lo largo del tiempo, comparación de capturas y rastreo programado.
- `pos-operacion`: stock, comprobante, cierre, exportación y actualización de precios.
- `pos-acceso`: usuarios y sesiones.
- `lecciones-avanzadas`: lecciones y video nuevos.
- `comparacion-preact-go`: la misma función con otro stack.

### Modified Capabilities

Ninguna: no hay especificaciones archivadas.

## Impact

Nuevas tablas en `crawler/output/history.db` y `pos/data/pos.db`; nuevas rutas; un módulo `compare/` en el puerto 8083.
