## Purpose

Publica la app de demostración en la máquina local mediante Pingap, de forma reproducible y explicada.

## ADDED Requirements

### Requirement: Arranque local reproducible
El proyecto SHALL publicar la app con un solo comando documentado después de compilarla, usando una versión fija de Pingap.

#### Scenario: Servidor arriba
- **WHEN** el lector ejecuta el comando de arranque
- **THEN** la app abre en una dirección local y el archivo WebAssembly se entrega con tipo `application/wasm`

#### Scenario: Ruta inexistente
- **WHEN** se pide un archivo que no existe
- **THEN** el servidor responde 404

### Requirement: Exposición solo local
Los puertos publicados MUST escuchar únicamente en la máquina local, y la contraseña de administración MUST definirse fuera del repositorio.

#### Scenario: Sin contraseña en Git
- **WHEN** se revisan los archivos versionados
- **THEN** no hay contraseñas reales

### Requirement: Configuración explicada
La guía MUST explicar cada bloque de la configuración y cómo ver los registros.

#### Scenario: Diagnóstico
- **WHEN** la app no carga
- **THEN** la guía indica cómo validar la configuración y leer los registros
