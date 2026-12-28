## ADDED Requirements

### Requirement: Historial de precios
El rastreador SHALL guardar el precio de cada registro cuando cambia respecto del último guardado, y mostrar el precio anterior, el actual y la diferencia.

#### Scenario: Cambio de precio
- **WHEN** un libro cuesta 12.50 en un rastreo y 13.50 en el siguiente
- **THEN** el historial muestra una subida de 1.00

#### Scenario: Sin cambios
- **WHEN** se rastrea dos veces sin cambios
- **THEN** el historial no añade filas

### Requirement: Comparación de capturas
La interfaz SHALL comparar dos capturas guardadas por dirección, estado, tiempo y bytes, y MUST rechazar identificadores que no sean de captura.

#### Scenario: Página que falta
- **WHEN** una dirección está en una captura y no en la otra
- **THEN** se indica en cuál falta

### Requirement: Rastreo programado
El comando de rastreo programado SHALL repetir el rastreo un número finito de veces con un intervalo de al menos 60 segundos.

#### Scenario: Intervalo demasiado corto
- **WHEN** se pide un intervalo de 5 segundos
- **THEN** se usa 60
