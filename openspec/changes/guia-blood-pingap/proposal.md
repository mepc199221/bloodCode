## Why

El equipo técnico quiere aprender el lenguaje Blood usando Blood Code como ejemplo real, y ver una app propia publicada y probada. Hoy no existe material en español, paso a paso y reproducible, que cubra instalación, sintaxis, despliegue y pruebas.

## What Changes

- Guía para instalar T3 Code Desktop y Blood Code en Windows, comprobando primero que funcione (Blood Code no documenta soporte para Windows).
- Lecciones de sintaxis de Blood 0.0.23 con ejercicios y soluciones, enlazadas con fragmentos del código de Blood Code.
- App web de lista de tareas: interfaz en Preact, lógica de validación y conteo en Blood compilado a WebAssembly, y API en Go con chi.
- Tareas guardadas en SQLite desde Go, con el driver `modernc.org/sqlite` (sin CGO).
- Publicación local con Pingap delante de la app y de la API.
- Podman, en lugar de Docker, para todos los contenedores, incluido el de compilación de Blood.
- Pruebas unitarias, HTTP y de navegador, con reportes, trazas y capturas.
- Explicación breve de cómo se usan Preact, Go/chi, SQLite y Podman en este proyecto.

Fuera de alcance: servidor remoto, dominio y TLS público, autenticación de usuarios, CI, y modificar Blood Code.

## Capabilities

### New Capabilities
- `entorno-blood-code`: instalar, verificar y revertir T3 Code y Blood Code.
- `aprendizaje-blood`: lecciones y ejercicios verificables del lenguaje.
- `app-lista-tareas`: comportamiento de la app de demostración.
- `api-tareas`: operaciones HTTP sobre las tareas y su persistencia.
- `despliegue-pingap`: publicación local de la app y la API detrás de Pingap.
- `pruebas-observables`: los niveles de prueba y sus evidencias.

### Modified Capabilities

Ninguna.

## Impact

- Repositorio casi vacío: se agregan carpetas de guía, ejercicios, app, API, despliegue y pruebas.
- Dependencias externas: T3 Code, Blood Code, Blood 0.0.23, Preact, Go, chi, `modernc.org/sqlite`, Pingap, Podman, WSL Ubuntu, Node.js y Playwright.
- Equipo del lector: instala Podman, una app de escritorio y una interfaz de terceros, no oficial.
