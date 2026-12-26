## Purpose

Aplicación web pequeña, escrita en Blood, que sirve como objeto de práctica para compilar, publicar y probar.

## ADDED Requirements

### Requirement: Gestión de tareas
La app SHALL permitir agregar, marcar como completada y eliminar tareas, y mostrar cuántas quedan pendientes.

#### Scenario: Agregar tarea
- **WHEN** el usuario escribe un título y confirma
- **THEN** la tarea aparece como pendiente y el contador aumenta en uno

#### Scenario: Título vacío
- **WHEN** el usuario confirma un título vacío o solo con espacios
- **THEN** no se crea la tarea y se muestra un mensaje

#### Scenario: Completar y eliminar
- **WHEN** el usuario completa una tarea y luego la elimina
- **THEN** el contador de pendientes se actualiza y la tarea desaparece

### Requirement: Persistencia en el navegador
La app SHALL conservar las tareas al recargar la página en el mismo navegador.

#### Scenario: Recarga
- **WHEN** el usuario recarga la página
- **THEN** ve las mismas tareas con el mismo estado

### Requirement: Texto seguro
La app MUST mostrar los títulos como texto y no interpretarlos como HTML.

#### Scenario: Título con etiquetas
- **WHEN** el usuario agrega un título que contiene etiquetas HTML
- **THEN** se ve literalmente y no se ejecuta nada
