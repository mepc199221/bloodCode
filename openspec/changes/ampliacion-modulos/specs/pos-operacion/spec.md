## ADDED Requirements

### Requirement: Stock opcional
La caja SHALL permitir fijar el stock de un producto; con stock fijado MUST impedir añadir más unidades de las disponibles y descontarlas una sola vez al pagar.

#### Scenario: Sin existencias
- **WHEN** quedan 0 unidades y se escanea el producto
- **THEN** no se añade y se avisa

### Requirement: Comprobante y cierre
La caja SHALL ofrecer un comprobante imprimible que indique que no es un documento tributario, un cierre por día UTC y una exportación CSV de las ventas.

#### Scenario: Cierre del día
- **WHEN** hay ventas pagadas y rechazadas en un día
- **THEN** el cierre suma solo las pagadas, separadas por medio

### Requirement: Precios desde el rastreador
Al importar, la caja MUST mostrar los precios que cambiarían y aplicarlos solo tras confirmarlo.

#### Scenario: Vista previa
- **WHEN** un producto importado tiene otro precio en el listado
- **THEN** se muestran ambos precios y el catálogo no cambia hasta confirmar
