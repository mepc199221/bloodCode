# Spiders de menú, listado y ficha

Sobre [books.toscrape.com](https://books.toscrape.com), una tienda ficticia hecha para practicar.

| Spider | Función en `components.blood` | Salida en `crawler/output/store/` |
|---|---|---|
| Menú | `spider_menu` | `menu.json`: categorías y sus enlaces |
| Listado | `spider_listing` y `next_page` | `listado.json`: título, precio, disponibilidad, valoración, enlace e imagen |
| Ficha | `spider_product` | `fichas.json`: categoría, descripción, imagen y tabla de datos |
| Inventario | `take_inventory` | `inventario.json`: qué trae cada página (enlaces, imágenes, formularios, scripts, JSON-LD, metadatos) |

La respuesta completa de cada petición queda en `crawler/captures/<fecha>/`.

## Ejecutar

Muestra (2 páginas de listado y 5 fichas):

```powershell
podman run --rm -v blood-cache:/root/.cache -v "${PWD}/crawler:/work" blood:0.0.23 sh -c "blood pkg fetch && blood run crawler.store.main"
```

Sitio completo (tarda varios minutos): añade `-e MAX_LISTINGS=60 -e MAX_PRODUCTS=1100` después de `--rm`.

## Bloqueos y CAPTCHA

[`block.blood`](../crawler/block.blood) reconoce CAPTCHA y los estados 403, 429 y 503. Al detectarlos, el rastreo **se detiene** y lo informa. No se resuelven ni se evaden: es la forma en que un sitio dice que no quiere accesos automáticos. La alternativa es su API oficial o pedir permiso.

## Adaptarlo a otra tienda

Cambia las clases que busca cada función en `components.blood` y la constante `START_URL` en `store.blood`. Escribe primero una prueba con un fragmento de HTML, como en `components_tests.blood`. Antes, revisa los términos y el `robots.txt` del sitio.
