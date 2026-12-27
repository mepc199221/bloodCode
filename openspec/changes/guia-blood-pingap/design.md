## Context

Repositorio casi vacío; Windows 11 con WSL. Podman no está instalado. Según la documentación de Blood v0.0.23: `pkg/http` tiene cliente HTTP/HTTPS, rechaza `http://` y direcciones privadas salvo que se permitan; `pkg/html` solo declara entidades y escapado; hay paquetes CSV, regex y SQLite. Windows es experimental.

## Goals / Non-Goals

**Goals:** código corto y legible; cada pieza del rastreador enseña un concepto de Blood.

**Non-Goals:** competir con Scrapy, parser HTML completo o selectores CSS.

## Decisions

1. **Contenedor Linux con Podman** para compilar y ejecutar Blood, con versión y sumas verificadas. Se descarta Windows nativo.
2. **Piezas separadas:** descargador, parser, spider, cola, pipeline. La lógica sin red se prueba sola.
3. **Parser propio mínimo** en lugar de expresiones regulares sueltas: es más claro y es parte del aprendizaje.
4. **Sitio de práctica y rastreador en un mismo pod**, para usar `127.0.0.1` con HTTP permitido explícitamente solo para ese destino. `quotes.toscrape.com` queda como ejercicio opcional.
5. **Descarga secuencial primero**; la concurrencia es una lección posterior.

## Risks / Trade-offs

- [Las API de Blood difieren de su README] → Prueba mínima antes de escribir lecciones.
- [No hay función de espera confirmada] → Verificarlo en la tarea 1.3; si falta, revisar el requisito de intervalo con el usuario.
- [Pre-alfa] → Fijar versiones.
- [Sitios de terceros] → Sitio local por defecto, `robots.txt` y límite de páginas.

## Verificado (tarea 1)

- Imagen `deploy/Containerfile.blood` con Blood 0.0.23; `new`, `test` y `run` funcionan.
- HTTPS con `http.ClientFetch`, pausa con `std.time.sleep(std.time.millis(n))`, escritura de archivos y SQLite en memoria funcionan. SQLite en archivo queda por probar.
- Los paquetes exigen declarar permisos (`caps` y `grants`) en `crawler/package.blood`.
- El volumen `blood-cache` se monta en `/root/.cache`; `blood pkg fetch` repone los paquetes.

## Formulario web

El servidor (`http.App` en Blood) genera el HTML, sin JavaScript. Escucha en el puerto 3000 del pod y Pingap lo publica en `127.0.0.1:8081`. Atiende un rastreo a la vez. HTTP sin cifrar y direcciones privadas solo se permiten para el sitio de práctica. SQLite en archivo quedó verificado.
