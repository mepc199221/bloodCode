## Purpose

Enseña la sintaxis de Blood a un equipo técnico mediante lecciones cortas, ejercicios ejecutables y ejemplos tomados de código real.

## ADDED Requirements

### Requirement: Lecciones progresivas
Cada lección MUST incluir objetivo, explicación en español, ejemplo ejecutable, salida esperada y un ejercicio. El recorrido MUST cubrir al menos funciones, tipos, control de flujo, manejo de errores, efectos, pruebas y conexión con JavaScript.

#### Scenario: Ejemplo ejecutable
- **WHEN** el lector ejecuta el ejemplo de una lección con la versión indicada
- **THEN** obtiene la salida documentada

### Requirement: Ejercicios autoverificables
Cada ejercicio MUST traer pruebas que fallen antes de resolverlo y pasen con la solución publicada.

#### Scenario: Ejercicio resuelto
- **WHEN** el lector completa el ejercicio y ejecuta sus pruebas
- **THEN** las pruebas pasan

### Requirement: Lectura de código real
La guía SHALL enlazar fragmentos de Blood Code, fijados a una versión concreta, y explicar qué concepto muestra cada uno.

#### Scenario: Enlace estable
- **WHEN** el lector abre un enlace de una lección
- **THEN** ve el mismo código que describe la lección
