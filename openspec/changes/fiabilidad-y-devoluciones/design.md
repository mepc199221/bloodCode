## Decisiones

- **Caché opcional.** El formulario la activa con una casilla; así un rastreo normal sigue mostrando respuestas 200 completas. Las respuestas 304 usan el cuerpo guardado.
- **Reintentos acotados.** Como máximo dos, ante fallo de red, 502 o 504 (espera 1 s y 2 s), y ante 429 o 503 solo si el sitio envía `Retry-After` de 30 s o menos. Un CAPTCHA o un 403 detiene el rastreo como antes: reintentar no sirve para saltar bloqueos.
- **Devolución.** Primero el proveedor, con clave de idempotencia, y después el estado y el stock. Solo devoluciones totales.
- **Webhook.** HMAC-SHA256 de `t.cuerpo` con `std.crypto`, comparación en tiempo constante, tolerancia de 5 minutos y tabla de eventos ya procesados. La ruta no pide sesión porque la autentica la firma.

## Límites

El webhook solo se prueba con eventos firmados en local. Con Stripe real hace falta `stripe listen --forward-to 127.0.0.1:8082/webhooks/stripe`.
