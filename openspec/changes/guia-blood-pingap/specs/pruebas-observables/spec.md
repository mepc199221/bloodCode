## Purpose

Permite aprender a probar el rastreador y revisar la evidencia de cada ejecución.

## ADDED Requirements

### Requirement: Pruebas unitarias
El parser, la cola, las reglas de `robots.txt` y la limpieza SHALL tener pruebas en Blood que usen HTML guardado, sin red.

#### Scenario: Ejecución
- **WHEN** se ejecutan las pruebas unitarias
- **THEN** se ve el resultado por prueba y la salida se guarda en un archivo

### Requirement: Pruebas de integración
El proyecto SHALL ejecutar el rastreador contra el sitio local y comparar los registros con los esperados.

#### Scenario: Diferencia
- **WHEN** los datos obtenidos difieren de los esperados
- **THEN** el comando termina con error y muestra la diferencia
