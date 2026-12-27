# La misma función con Preact y Go/chi

El historial de precios existe dos veces: en el rastreador (Blood) y en [`compare/`](../compare) (Go/chi, SQLite sin CGO y Preact).

```powershell
powershell -ExecutionPolicy Bypass -File deploy/start.ps1    # crea el historial al rastrear
powershell -ExecutionPolicy Bypass -File compare/start.ps1   # http://127.0.0.1:8083
```

Rastrea, cambia un precio en `site/index.html`, vuelve a rastrear y abre las dos direcciones: <http://127.0.0.1:8081/history> y <http://127.0.0.1:8083>.

## Cómo se reparte el trabajo

| | Blood | Go + Preact |
|---|---|---|
| Datos y reglas | `crawler/history.blood` (77 líneas, incluye guardar) | `compare/api/main.go` (109 líneas, solo leer) |
| Pantalla | HTML generado en el servidor, sin JavaScript (unas 30 líneas) | `main.jsx` (49 líneas), 15 KB de JavaScript en el navegador |
| Lógica en el navegador | Ninguna | `pricing.blood` compilado a WebAssembly (2,5 KB) |

Las cifras no miden lo mismo: Blood además escribe el historial, y Go incluye el arranque del servidor.

## Lo que se aprendió al construirlo

- **WebAssembly:** `blood build ... --target wasm32-unknown-unknown --emit cdylib` funciona. Cada función exportada con `@export` se declara en `ffi.symbols` del paquete. Un `i64` llega a JavaScript como `BigInt`.
- **SQLite entre lenguajes:** Go lee sin problemas la base que escribe Blood. Está en modo WAL, que no se puede abrir desde un montaje de solo lectura: la API lee una copia.
- **SQL de Blood:** una consulta con subconsultas correlacionadas, para buscar el precio anterior, falló con `sql.Error.Usage`. Se sustituyó por una consulta simple y el cálculo en Blood.
- **Contenedor:** la imagen de la comparación pesa 16,5 MB porque Go genera un binario sin CGO.
- **Madurez:** chi, Preact y SQLite son de uso común. Blood está en pre-alfa y puede cambiar sin compatibilidad.
