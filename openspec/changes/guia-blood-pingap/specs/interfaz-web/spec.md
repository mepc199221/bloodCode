## Purpose

Formulario web que orienta a la persona para configurar un rastreo, lanzarlo y revisar o descargar sus resultados.

## ADDED Requirements

### Requirement: Formulario guiado
El formulario SHALL explicar cada campo y traer valores iniciales que funcionen con el sitio de práctica.

#### Scenario: Rastreo sin cambiar nada
- **WHEN** la persona pulsa Rastrear
- **THEN** ve la tabla de registros, los avisos y los enlaces de descarga JSON y CSV

### Requirement: Entradas seguras
El sistema MUST validar URL, límites y nombres de clase, mostrar texto del usuario sin interpretarlo como HTML y rechazar envíos desde otro sitio.

#### Scenario: Valor fuera de límite
- **WHEN** el máximo de páginas es mayor que 20
- **THEN** no se rastrea y se explica el error

### Requirement: Rendimiento visible
La interfaz SHALL mostrar el tiempo total, el tiempo de cada petición y cuánto corresponde a pausas y a espera del sitio.

#### Scenario: Después de rastrear
- **WHEN** termina un rastreo
- **THEN** cada petición aparece con su estado, duración, tamaño, cabeceras y vista del cuerpo

### Requirement: Captura completa en JSON
El sistema SHALL guardar cada respuesta, HTML o JSON, en una carpeta por rastreo con un archivo JSON por petición y un resumen.

#### Scenario: Petición fallida
- **WHEN** una petición no se puede completar
- **THEN** su archivo registra la URL, el tiempo y la causa

### Requirement: Tutorial integrado
La interfaz SHALL incluir un tutorial por pasos, comprobables, para crear un módulo nuevo.

#### Scenario: Seguir el tutorial
- **WHEN** la persona copia el código y los comandos tal como aparecen
- **THEN** la prueba del módulo pasa
