## Purpose

Permitir que el cliente pague desde su teléfono escaneando un código QR que lleva a la página de pago de Stripe, y que la caja muestre el resultado.

## ADDED Requirements

### Requirement: Generación del QR
La caja SHALL mostrar un código QR legible que contenga exactamente la dirección de pago de la venta, junto a un enlace con la misma dirección.

#### Scenario: Cobro con QR
- **WHEN** se elige pagar con QR un carrito con productos
- **THEN** se muestra el QR, el total y el estado pendiente

#### Scenario: Lectura del código
- **WHEN** un lector de QR procesa la imagen mostrada
- **THEN** obtiene la misma dirección del enlace

### Requirement: Seguimiento del estado
La caja SHALL consultar el estado al proveedor y actualizar la pantalla sola, sin JavaScript, hasta que la venta quede pagada, expirada o cancelada.

#### Scenario: Pago completado
- **WHEN** el proveedor informa que el pago se completó
- **THEN** la venta pasa a pagada y la pantalla deja de actualizarse

#### Scenario: Cancelación
- **WHEN** la persona de la caja cancela el cobro pendiente
- **THEN** la dirección de pago deja de aceptar pagos y el carrito se conserva
