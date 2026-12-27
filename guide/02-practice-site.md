# Sitio de práctica con Pingap

Un catálogo de libros inventado, para rastrear sin depender de internet. Lo sirve [Pingap](https://pingap.io/) 0.18.0 en `http://127.0.0.1:8080`, visible solo desde tu equipo.

Todos los comandos se ejecutan en PowerShell, desde la carpeta del proyecto.

## Arrancar

```powershell
podman run -d --name site --pod new:practice -p 127.0.0.1:8080:8080 -v "${PWD}/deploy/pingap.toml:/etc/pingap.toml:ro" -v "${PWD}/site:/site:ro" docker.io/vicanso/pingap:0.18.0 pingap -c /etc/pingap.toml
```

Abre <http://127.0.0.1:8080>. Deberías ver "Librería La Gota" con tres libros.

`--pod new:practice` crea un *pod*: un grupo de contenedores que comparten red. Así el rastreador podrá llegar al sitio por `127.0.0.1`.

## Detener, reanudar y borrar

```powershell
podman pod stop practice
podman pod start practice
podman pod rm -f practice
```

Usa `rm` antes de volver a ejecutar el comando de arranque.

## Casos que incluye

| Caso | Dónde | Para practicar |
|---|---|---|
| Paginación | Páginas 1, 2 y 3 | Seguir enlaces |
| Ciclo | La página 3 vuelve a la 1 | No repetir URLs |
| Enlace roto | `missing.html`, en la página 2 | Manejar un 404 |
| Campo ausente | "Libro sin precio", en la página 2 | Validar registros |
| Entidad HTML | `Sal &amp; viento`, en la página 1 | Convertir texto |
| Ruta prohibida | `/private/`, en `robots.txt` | Respetar `robots.txt` |

`robots.txt` es una petición de cortesía: el servidor no bloquea `/private/`. Es el rastreador quien debe respetarlo.

## Cómo está configurado

En [`deploy/pingap.toml`](../deploy/pingap.toml):

- `[servers.practice]`: dirección donde escucha, rutas que atiende y formato del registro.
- `[locations.site]`: las peticiones que empiezan por `/` usan el plugin `files`.
- `[plugins.files]`: el plugin `directory` entrega los archivos de `/site`.

## Si no responde

Valida la configuración:

```powershell
podman run --rm -v "${PWD}/deploy/pingap.toml:/etc/pingap.toml:ro" docker.io/vicanso/pingap:0.18.0 pingap -c /etc/pingap.toml -t --strict
```

Revisa el estado y los registros (una línea por petición):

```powershell
podman ps -a
podman logs site
```

## Ejercicio

Añade un cuarto libro a `site/page-3.html` y recarga el navegador. No hace falta reiniciar Pingap.
