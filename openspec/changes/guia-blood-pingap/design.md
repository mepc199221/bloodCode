## Context

El repositorio solo tiene un README. El equipo usa Windows 11 con Docker, WSL Ubuntu y Node 24. Estado observado en la documentación el 2026-12-26, sin haber instalado nada todavía:

- Blood es pre-alfa; Blood Code fija la versión 0.0.23. Su instalador cubre Linux y macOS; Windows es experimental.
- Blood Code se probó con T3 Code 0.1.17 y 0.1.18, no documenta Windows y se activa con "View → Use Custom Frontend".
- T3 Code requiere un agente instalado y con sesión iniciada.
- Pingap no documenta soporte para Windows.

## Goals / Non-Goals

**Goals:** que cada paso sea reproducible, corto y verificable; que la app sea lo bastante pequeña para leerla completa.

**Non-Goals:** enseñar Blood a fondo, un framework de interfaz, o preparar producción.

## Decisions

1. **Estructura:** `guia/` (lecciones numeradas), `ejercicios/`, `app/`, `deploy/`, `pruebas/`. Markdown en vez de un sitio generado, para no sumar otra herramienta.
2. **Compilar en un contenedor Linux** con Blood 0.0.23, clang y wasm-ld. Da el mismo entorno a todo el equipo. WSL Ubuntu queda documentado como alternativa. Se descarta Windows nativo por experimental.
3. **Compilación WASM:** `--target wasm32-unknown-unknown --emit cdylib`, como hace Blood Code.
4. **Puente JavaScript escrito a mano y mínimo.** La lógica y el estado viven en Blood; JavaScript solo toca el DOM y `localStorage`, usando `textContent`. Se descarta el paquete `ui.web` porque no se ha revisado y ocultaría la conexión que se quiere enseñar.
5. **Lógica pura separada de las exportaciones WASM**, para probarla con `blood test` de forma nativa.
6. **Pingap** con imagen de versión fija, archivo TOML, plugin de directorio y puertos ligados a `127.0.0.1`. Se descarta la etiqueta `latest`.
7. **Playwright** para navegador y también para HTTP: una sola herramienta y un solo reporte. Se descarta añadir Postman o Bruno.
8. **Evidencias** en `pruebas/reportes/`, ignorada por Git. `blood test` no documenta salida JUnit, así que se guarda su salida de texto.

## Risks / Trade-offs

- [Blood Code falla en Windows] → Probarlo primero; si falla, intentar la compilación o un servidor T3 en WSL y documentarlo. Las demás partes no dependen de él.
- [Blood 0.0.23 no permite el puente previsto] → Hacer una prueba mínima de WASM antes de escribir lecciones o app; si falla, detenerse y revisar este diseño.
- [Interfaz de terceros con acceso a agentes locales] → Carpeta de prueba sin código de la empresa, versión fija y pasos de reversión.
- [winget instala otra versión de T3 Code] → Registrar la versión instalada y compararla con las probadas.
- [Pre-alfa con cambios incompatibles] → Fijar versiones de todo y verificar las sumas de las descargas.
