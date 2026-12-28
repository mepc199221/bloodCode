## ADDED Requirements

### Requirement: Devolución total
La caja MUST permitir devolver una venta pagada una sola vez y SHALL reponer el stock controlado.

#### Scenario: Doble envío
- **WHEN** se envía dos veces la devolución
- **THEN** el proveedor y el stock cambian una sola vez

### Requirement: Avisos firmados
La caja MUST rechazar avisos sin firma válida o antiguos, y MUST procesar cada evento una sola vez.

#### Scenario: Pago confirmado por aviso
- **WHEN** llega un aviso firmado de pago completado para una venta pendiente
- **THEN** la venta queda pagada

#### Scenario: Firma falsa
- **WHEN** la firma no coincide
- **THEN** la caja responde 400 y no cambia nada
