## Context

Las aplicaciones solo escuchan en 127.0.0.1. Blood 0.0.23 está en pre-alfa y su criptografía no está auditada.

## Goals / Non-Goals

**Goals:** material didáctico sobre datos en el tiempo, sesiones y comparación de stacks.

**Non-Goals:** uso en producción, boletas tributarias, exponer las aplicaciones a la red.

## Decisions

- Historial en `output/history.db`: una fila solo cuando cambia el precio.
- Stock en una tabla aparte: un producto sin fila no se controla, así no cambia lo existente.
- El descuento de stock ocurre al cerrar el carrito, que ya se ejecuta una sola vez.
- Usuarios opcionales con `std.crypto.argon2id` y `ct_eq`; sin usuarios no hay cambios de comportamiento.
- `compare/` lee la base del historial en solo lectura.

## Risks / Trade-offs

- Criptografía sin auditar y sin HTTPS → solo uso local y aviso en pantalla.
- WebAssembly de Blood puede fallar → se documenta.
