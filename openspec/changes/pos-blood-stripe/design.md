## Context

El rastreador ya usa en Blood un servidor HTTP, un cliente HTTPS, SQLite y HTML sin JavaScript. Blood 0.0.23 es preliminar (su TLS no está auditado) y no trae generador de QR. Stripe no permite a un comercio chileno cobrar de verdad, según lo consultado; no se verificó en la lista oficial ni qué país exige para crear la cuenta de pruebas.

## Goals / Non-Goals

**Goals:** un ejercicio didáctico, separado y ejecutable sin cuenta de Stripe.

**Non-Goals:** cobros reales, Stripe Terminal, webhooks, usuarios y permisos, stock, boletas, lectura con cámara.

## Decisions

- **Paquete propio en `pos/`, sin importar `crawler/`.** Se copia lo poco que haga falta. Alternativa descartada: un paquete común, que obliga a reorganizar el rastreador.
- **Proveedor de pago como servicio de Blood** con dos capas: Stripe y simulador. Permite probar sin red, igual que `Fetcher`.
- **Caja: PaymentIntent confirmado con medios de prueba** (`pm_card_visa`, `pm_card_visa_chargeDeclined`). Simula el terminal sin tocar tarjetas.
- **QR: Checkout Session alojada**, con estado por consulta periódica y `meta refresh`. Los webhooks no llegan a un equipo local.
- **Montos en CLP como entero**: Stripe no usa decimales en CLP.
- **Clave de idempotencia por carrito**, para no cobrar dos veces.
- **Generador de QR propio en Blood** (modo byte, corrección L, versiones hasta la que admita la dirección de Checkout), dibujado en SVG. Alternativas descartadas: un servicio externo, que recibiría la dirección de pago, y JavaScript. Se comprueba decodificándolo en las pruebas de navegador.
- **Códigos EAN-13 con prefijo 2**, reservado para uso interno.
- **Detector por firmas** (dominios de recursos y nombres), como función pura sobre HTML.
- **Arranque con `pos/start.ps1`**: pod propio `pos` con Pingap en `127.0.0.1:8082`. La clave llega por `STRIPE_SECRET_KEY`.

- **Apariencia en una cookie** (`pos_theme`), que el servidor valida y convierte en la hoja de estilo. Se descartó `localStorage`, que exige JavaScript, y la base de datos, que impone una sola apariencia a todos.

## Risks / Trade-offs

- [El generador de QR es la pieza más laboriosa] → se hace al final, con pruebas contra un decodificador; el enlace funciona aunque falte.
- [Cuerpo `application/x-www-form-urlencoded` hecho a mano] → pruebas de codificación.
- [El retorno de Checkout apunta a una dirección local que el teléfono no alcanza] → el estado se ve en la caja; documentarlo.
- [Sin clave no se comprueba Stripe real] → el informe de pruebas lo declara como no verificado.
- [El detector casi no hallará pasarelas en tiendas, porque aparecen en el checkout] → distinguir "no detectada" de "no usa".

## Migration Plan

No hay datos previos. Para quitarlo: borrar `pos/` y el pod `pos`.
