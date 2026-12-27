## Purpose

Permitir vender en una caja de práctica: identificar productos por su código, armar el carrito, cobrar en modo de prueba y ver las ventas.

## ADDED Requirements

### Requirement: Escaneo de productos
La caja SHALL aceptar un código de barras escrito o enviado por un lector que funcione como teclado, y MUST dejar el campo de escaneo listo para el siguiente producto.

#### Scenario: Código conocido
- **WHEN** se envía el código de un producto del catálogo
- **THEN** el producto aparece en el carrito con su precio y el total se actualiza

#### Scenario: Mismo producto dos veces
- **WHEN** se escanea un código que ya está en el carrito
- **THEN** aumenta la cantidad de esa línea

#### Scenario: Código desconocido o mal formado
- **WHEN** el código no existe o su dígito verificador es incorrecto
- **THEN** se muestra un error que dice cuál fue el problema y el carrito no cambia

### Requirement: Catálogo de práctica
El sistema SHALL ofrecer un catálogo con precios en pesos chilenos enteros y códigos de uso interno, y SHALL permitir importar productos de un listado obtenido por el rastreador sin modificar ese listado.

#### Scenario: Importación
- **WHEN** se importa un listado
- **THEN** cada producto con precio queda disponible con un código propio, y los productos sin precio se informan y se omiten

### Requirement: Cobro en la caja
La caja SHALL permitir simular el pago con una tarjeta de prueba aprobada o rechazada, y MUST NOT pedir, recibir ni guardar datos de tarjetas.

#### Scenario: Pago aprobado
- **WHEN** se cobra un carrito y el pago se aprueba
- **THEN** la venta queda registrada como pagada, se muestra el comprobante y el carrito se vacía

#### Scenario: Pago rechazado o sin respuesta
- **WHEN** el pago se rechaza o el proveedor no responde
- **THEN** la venta no queda como pagada, se muestra el motivo y el carrito se conserva

#### Scenario: Envío repetido
- **WHEN** el formulario de cobro se envía dos veces para el mismo carrito
- **THEN** se genera un solo cobro

### Requirement: Solo modo de prueba
El sistema MUST rechazar una clave de Stripe que no sea de prueba, MUST NOT mostrar ni registrar la clave, y SHALL funcionar con un simulador cuando no haya clave. La pantalla SHALL indicar cuál de los dos está en uso.

#### Scenario: Clave real
- **WHEN** se arranca con una clave que no es de prueba
- **THEN** la aplicación no arranca y explica el motivo

### Requirement: Visualización de ventas
El sistema SHALL listar las ventas con fecha, total, medio, estado, identificador del proveedor y tiempo que tardó la llamada.

#### Scenario: Consulta
- **WHEN** se abre el listado después de cobrar
- **THEN** aparecen las ventas de la más reciente a la más antigua

### Requirement: Panel de resumen
El sistema SHALL ofrecer un panel con ventas pagadas, monto cobrado, ticket promedio, porcentaje de cobros aprobados, productos más vendidos y últimas ventas, calculados con los datos registrados. Cada gráfico MUST mostrar sus valores en texto y el panel MUST explicar cuándo aún no hay datos.

#### Scenario: Con ventas
- **WHEN** se abre el panel después de cobrar
- **THEN** las cifras coinciden con las ventas registradas

#### Scenario: Sin ventas
- **WHEN** no hay ninguna venta
- **THEN** el panel lo dice y ofrece ir a la caja

### Requirement: Navegación y búsqueda
Todas las pantallas SHALL tener un menú lateral con iconos y texto que marque la sección actual, usable también en pantallas angostas, y un buscador de productos por nombre o código. Desde el catálogo SHALL poder agregarse un producto al carrito.

#### Scenario: Búsqueda
- **WHEN** se busca parte del nombre de un producto
- **THEN** el catálogo muestra solo las coincidencias, o dice que no hay ninguna

### Requirement: Apariencia personalizable
El sistema SHALL ofrecer modo claro, oscuro y automático (según el equipo), paletas predefinidas y colores propios para el menú lateral, el acento y el texto, y SHALL recordar la elección en el navegador de cada persona, sin guardarla en el servidor; una preferencia alterada MUST ignorarse. MUST rechazar colores que no tengan formato `#rrggbb` o cuyo contraste haga ilegible el texto (menos de 4,5:1), explicando cuál falló y sin cambiar lo guardado.

#### Scenario: Cambio de modo
- **WHEN** se elige el modo oscuro
- **THEN** todas las pantallas se muestran oscuras en ese navegador, también después de reiniciar, y otros navegadores no cambian

#### Scenario: Color ilegible
- **WHEN** se guarda un texto casi igual al fondo
- **THEN** se explica el problema y los colores no cambian

#### Scenario: Restablecer
- **WHEN** se pide restablecer
- **THEN** vuelven la paleta inicial y el modo automático
