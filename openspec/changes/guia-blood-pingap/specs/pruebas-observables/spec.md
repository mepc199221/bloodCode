## Purpose

Permite aprender y observar pruebas unitarias, HTTP y de navegador sobre la app, con evidencia revisable de cada ejecución.

## ADDED Requirements

### Requirement: Pruebas unitarias
La lógica de tareas SHALL tener pruebas en Blood que cubran casos normales, límites y errores, incluyendo al menos una prueba con semillas.

#### Scenario: Ejecución
- **WHEN** se ejecutan las pruebas unitarias
- **THEN** se ve el resultado por prueba y su salida se guarda en un archivo

### Requirement: Pruebas HTTP
El proyecto SHALL verificar contra Pingap los códigos de respuesta, tipos de contenido, ruta inexistente y cabeceras configuradas.

#### Scenario: Respuesta incorrecta
- **WHEN** una respuesta no cumple lo esperado
- **THEN** el reporte muestra petición, valor esperado y valor recibido

### Requirement: Pruebas de navegador
El proyecto SHALL probar en un navegador todos los escenarios de `app-lista-tareas`.

#### Scenario: Evidencia
- **WHEN** termina la ejecución, con éxito o con fallos
- **THEN** existe un reporte HTML con capturas, video y traza por prueba

### Requirement: Ejecución completa
El proyecto SHALL ofrecer un comando que ejecute los tres niveles y termine con error si alguno falla.

#### Scenario: Fallo provocado
- **WHEN** el lector introduce el fallo de práctica descrito en la guía
- **THEN** el comando termina con error y el reporte señala la prueba afectada
