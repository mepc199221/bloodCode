## ADDED Requirements

### Requirement: Peticiones condicionales
Con la caché activada, el rastreador MUST enviar el validador guardado y reutilizar el cuerpo ante un 304.

#### Scenario: Página sin cambios
- **WHEN** se rastrea dos veces un sitio que no cambió
- **THEN** la segunda vez obtiene los mismos registros sin descargar los cuerpos

### Requirement: Reintentos acotados
El rastreador MUST reintentar como máximo dos veces los fallos pasajeros y MUST respetar `Retry-After`. Un CAPTCHA o un 403 SHALL detener el rastreo sin reintentos.

#### Scenario: El sitio pide esperar
- **WHEN** responde 429 con `Retry-After: 2` y después 200
- **THEN** espera 2 segundos y continúa

### Requirement: Alertas de precio
El rastreador MUST avisar de los cambios que igualen o superen el umbral elegido.

#### Scenario: Bajada de precio
- **WHEN** un precio baja más que el umbral
- **THEN** el historial y la línea de comandos muestran la alerta
