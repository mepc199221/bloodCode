## Why

El equipo técnico quiere aprender el lenguaje Blood con un proyecto pequeño y útil: un rastreador web inspirado en los conceptos de Scrapy. Falta material en español, paso a paso y reproducible.

## What Changes

Fase 1 (todo el código propio en Blood):
- Lecciones de sintaxis de Blood 0.0.23 con ejercicios y soluciones.
- Rastreador de línea de comandos: descarga, parser HTML propio y pequeño, cola de URLs, limpieza y salida a JSON, CSV y SQLite.
- Sitio de práctica local servido por Pingap.
- Pruebas unitarias y de integración, con sus salidas guardadas.
- Contenedores con Podman.
- Guía para instalar T3 Code y Blood Code como ejemplo de código real.

Incluye además un formulario web en Blood que oriente la configuración y lanzamiento de un rastreo, con pruebas de navegador en Playwright.

Fase 2 (se detallará en otro cambio): comparación con Preact y Go/chi con SQLite.

Fuera de alcance: servidor remoto, TLS público, autenticación, CI, modificar Blood Code, ejecutar JavaScript de las páginas y evadir bloqueos de sitios.

## Capabilities

### New Capabilities
- `entorno-blood-code`: instalar, verificar y revertir T3 Code y Blood Code.
- `aprendizaje-blood`: lecciones y ejercicios verificables del lenguaje.
- `rastreador-web`: comportamiento del rastreador.
- `interfaz-web`: formulario guiado sobre el rastreador.
- `despliegue-pingap`: sitio de práctica local detrás de Pingap.
- `pruebas-observables`: pruebas y evidencias.

### Modified Capabilities

Ninguna.

## Impact

- Se agregan carpetas de guía, ejercicios, rastreador, sitio de práctica, despliegue y pruebas.
- Dependencias: Blood 0.0.23 (pre-alfa, TLS sin auditar), Pingap, Podman, T3 Code y Blood Code.
