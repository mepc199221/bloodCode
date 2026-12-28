## ADDED Requirements

### Requirement: Misma función, otro stack
El módulo `compare/` SHALL mostrar el historial de precios con una API en Go/chi, SQLite sin CGO y una interfaz Preact, calculando la diferencia de precios con Blood compilado a WebAssembly.

#### Scenario: Mismos datos
- **WHEN** el rastreador registra un cambio de precio
- **THEN** la comparación muestra la misma diferencia que el rastreador

#### Scenario: WebAssembly no disponible
- **WHEN** no se puede compilar Blood a WebAssembly
- **THEN** la guía MUST documentar el error y no presentar el requisito como cumplido
