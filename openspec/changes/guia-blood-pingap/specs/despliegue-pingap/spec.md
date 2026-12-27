## Purpose

Publica localmente con Pingap un sitio de práctica estable para rastrear sin depender de internet.

## ADDED Requirements

### Requirement: Sitio de práctica local
El proyecto SHALL publicar el sitio de práctica con un solo comando y una versión fija de Pingap, escuchando solo en la máquina local.

#### Scenario: Sitio arriba
- **WHEN** el lector ejecuta el comando de arranque
- **THEN** las páginas paginadas y `robots.txt` responden localmente

#### Scenario: Diagnóstico
- **WHEN** el sitio no responde
- **THEN** la guía indica cómo validar la configuración y leer los registros
