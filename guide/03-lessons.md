# Lecciones de Blood con el rastreador

Seis lecciones, una opcional y cinco de ampliación. En cada una: lees el código, ejecutas una prueba y resuelves un ejercicio.

## Cómo ejecutar

Desde la carpeta del proyecto, en PowerShell.

**Ejemplo de una lección** (cambia el texto entre comillas simples):

```powershell
podman run --rm -v blood-cache:/root/.cache -v "${PWD}/crawler:/work" blood:0.0.23 sh -c "blood pkg fetch && blood test -k 'prices'"
```

**Ejercicios.** Editas los archivos de `exercises/pending/` y ejecutas:

```powershell
podman run --rm -v "${PWD}/exercises/pending:/work" blood:0.0.23 sh -c "blood test -k e1"
```

Al empezar fallan. Terminas cuando dice `failed=0`. Las respuestas están en `exercises/solutions/`; inténtalo antes de mirarlas.

---

## 1. Funciones, errores y efectos

**Objetivo:** leer la firma de una función y saber qué puede fallar y qué necesita.

```blood
fn fetch(url: str) -> Page fails { FetchError }
pub fn crawl(options: Options) -> CrawlResult needs { Fetcher, std.sys.Clock }
```

- `-> Page` es lo que devuelve.
- `fails { ... }` son los errores posibles. `?` los propaga y `try/catch` los trata.
- `needs { ... }` son las capacidades que usa. Quien llama las entrega con `provide`.

`Fetcher` es un *service*: en producción lo atiende HTTP (`HttpFetcher`) y en las pruebas un sitio falso en memoria (`FakeSite`). Míralo en [`crawl.blood`](../crawler/crawl.blood) y [`crawl_tests.blood`](../crawler/crawl_tests.blood).

**Ejemplo:** `blood test -k 'visits each URL'` → `passed=1 failed=0`.

**Ejercicio `e1`:** fallar con un error propio cuando el estado no es 200.

## 2. Texto y tipos

**Objetivo:** recorrer texto y modelar datos con `struct`.

[`html.blood`](../crawler/html.blood) convierte el HTML en una lista de `Node`; cada uno guarda el índice de su padre. Usa `while`, `find_from` y cortes `html[start..end]`. Un corte es una vista prestada: para conservarlo se copia con `.clone()` o `push`.

**Ejemplo:** `blood test -k 'incomplete HTML'` → `passed=1 failed=0`.

**Ejercicio `e2`:** extraer el título de una página.

## 3. Estructuras, listas y salida

**Objetivo:** recorrer un `Vec` y convertir datos a JSON y CSV.

En [`spider.blood`](../crawler/spider.blood), `Selectors` tiene valores por defecto y `Record` usa `@derive(std.Json, sql.Row)` para convertirse a JSON y leerse de la base. En [`export.blood`](../crawler/export.blood), el CSV neutraliza celdas que una hoja de cálculo tomaría como fórmulas.

**Ejemplo:** `blood test -k 'CSV'` → `passed=1 failed=0`.

**Ejercicio `e3`:** sumar precios.

## 4. Colecciones y recorrido

**Objetivo:** usar `Vec` como cola y `Set` para no repetir.

`crawl` recorre una cola que crece mientras avanza. `seen_urls.insert` devuelve `false` si la URL ya estaba, y así termina aunque las páginas se enlacen entre sí.

**Ejemplo:** `blood test -k 'page limit'` → `passed=1 failed=0`.

**Ejercicio `e4`:** quitar URLs repetidas sin perder el orden.

## 5. SQLite

**Objetivo:** guardar sin duplicar.

`sql"... VALUES($title)"` envía las variables como parámetros, no pegadas en el texto. `ON CONFLICT ... DO UPDATE` actualiza el libro si ya existía.

**Ejemplo:** `blood test -k 'duplicate in SQLite'` → `passed=1 failed=0`.

**Ejercicio `e5`:** la misma idea con un `Map`.

## 6. Pruebas, cortesía y servidor web

**Objetivo:** escribir pruebas y servir el formulario.

- `test "nombre" { assert ... }` define una prueba. Con `(seed: u64)` se repite con varios valores.
- [`robots.blood`](../crawler/robots.blood) decide qué rutas no se visitan.
- [`web.blood`](../crawler/web.blood) es una *layer* `http.App`: `routes` numera las rutas y `handle` responde. Todo dato externo pasa por `escape_html` antes de ir al HTML.

**Ejemplo:** `blood test -k 'two decimals'` → `pass cases=8`.

**Ejercicio `e6`:** respetar rutas prohibidas.

---

## 7. Descargas a la vez (opcional)

**Objetivo:** esperar varias descargas al mismo tiempo sin perder el control de las tareas.

- `needs { std.tasks.Tasks }` declara que la función lanza tareas (y `std.sys.Clock`, que espera). `std.tasks.PoolTasks` las ejecuta en hilos del sistema; en las pruebas, `Tasks.Deterministic` fija el orden.
- `all { a(), b(), c() }` corre las tres y espera a todas. Si una falla, cancela las demás.
- Ninguna tarea sobrevive a su bloque: eso es la **concurrencia estructurada**.
- `scope(max_concurrency = N) { ... }` con `fork` limita cuántas hay a la vez.

**Ejercicio `e7`:** completa `at_once` en `exercises/pending/` y pruébalo con `blood test -k e7`.

**Ejemplo:** este comando ejecuta la solución y compara los tiempos. Tres esperas de 300 ms tardan cerca de 900 ms en secuencia y cerca de 300 ms a la vez.

```powershell
podman run --rm -v "${PWD}/exercises/solutions:/work" blood:0.0.23 sh -c "blood run exercises.e7.main"
```

**Ojo:** descargar a la vez carga más al sitio. Contra un sitio real, limita la concurrencia y conserva las pausas; por eso el rastreador sigue siendo secuencial.

---

## Blood en un proyecto grande

En [Blood Code](https://bloodcode.dev/), versión fija `v1.3.0`:

- [`src/branch_pull.blood`](https://github.com/decocereus/blood-code/blob/v1.3.0/src/branch_pull.blood): `struct`, `@derive(std.Json)`, `Map`, `Option` e `if ... is .Some(b)`.
- [`src/app_notices_tests.blood`](https://github.com/decocereus/blood-code/blob/v1.3.0/src/app_notices_tests.blood): bloques `test` sobre el comportamiento de una app.

---

## Segunda parte: datos en el tiempo y reglas de negocio

Cada ejercicio se prueba igual que los anteriores: edita el archivo en `exercises/pending/` y ejecuta `blood test -k e8` (cambia el número).

### 8. `enum` y `match`

Un `enum` es un valor que puede ser una de varias formas, y cada una puede llevar datos. `match` obliga a tratar todas: si añades un estado nuevo, el compilador señala dónde falta.

```blood
pub enum Status { Pending, Paid { amount: u64 }, Declined { reason: str } }
```

**Ejercicio `e8`:** describe cada estado.

### 9. `Map`

Un `Map` guarda pares de clave y valor. `get_cloned` devuelve un `Option`, así que `?? 0u64` da el valor cuando la clave no está.

**Ejercicio `e9`:** cuenta unidades por nombre.

### 10. Genéricos

`fn count_if<T>(...)` funciona con cualquier tipo. La condición se pasa como función: `count_if(prices) { p => p > 1000 }`.

**Ejercicio `e10`:** cuenta lo que cumpla la condición.

### 11. Historial de precios

El rastreador guarda un precio solo cuando cambia: mira [`history.blood`](../crawler/history.blood) y la pantalla <http://127.0.0.1:8081/history>. `changes_of` recorre las filas ordenadas y compara cada una con la anterior.

**Ejercicio `e11`:** calcula las diferencias. **Para verlo funcionar:** rastrea, cambia un precio en `site/index.html` y rastrea otra vez.

### 12. Stock

La caja no deja vender más de lo que hay: mira [`stock.blood`](../pos/stock.blood). Un error con datos (`NoStock { available }`) permite decir cuánto quedaba.

**Ejercicio `e12`:** vende o falla.
