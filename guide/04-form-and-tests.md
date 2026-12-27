# El formulario y las pruebas

## Arrancar

```powershell
powershell -ExecutionPolicy Bypass -File deploy/start.ps1
```

La primera vez descarga imágenes y tarda más. Abre <http://127.0.0.1:8081> y pulsa **Rastrear**: deben salir 5 libros y 3 avisos.

```
Navegador → Pingap :8081 → servidor Blood :3000 → rastrea → Pingap :8080 (sitio de práctica)
```

Si cambias un `.blood`, vuelve a ejecutar `start.ps1`. Registros: `podman logs web` y `podman logs site`.

## Probar

```powershell
powershell -ExecutionPolicy Bypass -File tests/run.ps1
```

| Nivel | Qué comprueba | Evidencia en `tests/reports/` |
|---|---|---|
| Unitarias (Blood) | Parser, URLs, robots, precios, recorrido, SQLite, validación | `unit.txt` |
| Integración | El rastreo real da el CSV de `tests/expected/` | `integration.txt` |
| HTTP y navegador (Playwright) | Estados, tipos, formulario, descargas, escape de HTML | `html/index.html` |

Requiere Node.js. Para ver el reporte con capturas, video y traza de cada prueba:

```powershell
cd tests/e2e; npm run reporte
```

## Ejercicio: provoca un fallo

1. En `site/index.html`, cambia el precio `12.50` por `13.50`.
2. Ejecuta las pruebas: debe fallar **integración** y mostrar las dos líneas distintas.
3. Deshaz el cambio y confirma que todo pasa.

## Límites conocidos

- El servidor atiende un rastreo a la vez.
- El parser solo entiende etiquetas, `class`, `href` y texto.
- No sigue redirecciones ni ejecuta JavaScript.
- Si `robots.txt` no se puede leer, se asume que todo está permitido.
- Las descargas son del último rastreo; `books.db` acumula.

## Capturas

Tras rastrear, abre cualquier petición en la sección **Rendimiento** para ver cabeceras y cuerpo, o entra en <http://127.0.0.1:8081/captures>. Los archivos están en `crawler/captures/`. El tutorial de <http://127.0.0.1:8081/tutorial> usa estas capturas para construir un módulo nuevo.
