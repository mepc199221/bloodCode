## ADDED Requirements

### Requirement: Comprobación automática
Cada pull request hacia `main` MUST ejecutar las pruebas del rastreador, la caja, los ejercicios y la validación de OpenSpec en una máquina limpia.

#### Scenario: Prueba rota
- **WHEN** una prueba falla en el pull request
- **THEN** la comprobación queda en rojo
