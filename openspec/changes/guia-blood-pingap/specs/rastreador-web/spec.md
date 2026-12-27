## Purpose

Permite aprender web scraping recorriendo un sitio de práctica, extrayendo datos y guardándolos en formatos revisables.

## ADDED Requirements

### Requirement: Descarga de páginas
El rastreador SHALL descargar una URL con tiempo límite e informar la causa cuando falle.

#### Scenario: Página inexistente
- **WHEN** el servidor responde 404
- **THEN** el rastreador informa la URL y el código, y continúa con las demás

### Requirement: Extracción de datos
El rastreador SHALL extraer campos y enlaces por etiqueta, clase y atributo, sin fallar ante HTML incompleto.

#### Scenario: Campo ausente
- **WHEN** un elemento no tiene uno de los campos buscados
- **THEN** el registro se informa como inválido y no detiene el rastreo

### Requirement: Recorrido sin repeticiones
El rastreador SHALL seguir enlaces de paginación, visitar cada URL una sola vez, permanecer en el dominio inicial y respetar un máximo de páginas.

#### Scenario: Enlaces circulares
- **WHEN** dos páginas se enlazan entre sí
- **THEN** cada una se descarga una sola vez y el rastreo termina

### Requirement: Rastreo cortés
El rastreador MUST respetar `robots.txt` y esperar un intervalo configurable entre peticiones al mismo sitio.

#### Scenario: Ruta prohibida
- **WHEN** `robots.txt` prohíbe una ruta
- **THEN** esa URL no se descarga y se informa

### Requirement: Salida de datos
El rastreador SHALL guardar los registros válidos en JSON, CSV y SQLite.

#### Scenario: Segunda ejecución
- **WHEN** se rastrea dos veces el mismo sitio
- **THEN** SQLite no contiene registros duplicados

### Requirement: Detención ante bloqueos
El rastreador MUST detenerse e informar cuando el sitio responda con un CAPTCHA, 403, 429 o 503, sin intentar resolverlo ni evadirlo.

#### Scenario: CAPTCHA
- **WHEN** una página pide resolver un CAPTCHA
- **THEN** no se hacen más peticiones y el aviso explica la causa

### Requirement: Spiders de tienda
El rastreador SHALL extraer menú, listado paginado y ficha de producto de la tienda de práctica, con un inventario de cada página, en JSON.

#### Scenario: Muestra
- **WHEN** se ejecuta el recorrido con límites
- **THEN** existen los archivos de menú, listado, fichas e inventario y las capturas de cada petición
