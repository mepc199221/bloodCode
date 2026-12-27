## 1. Base

- [x] 1.1 Crear el paquete `pos/`, `pos/start.ps1` y la configuración de Pingap en el puerto 8082; la portada responde
- [x] 1.2 Catálogo de ejemplo en SQLite, códigos EAN-13 y su validación, con pruebas
- [x] 1.3 Importación desde un listado del rastreador, con pruebas

## 2. Caja

- [x] 2.1 Escaneo y carrito, con pruebas
- [x] 2.2 Servicio de pago y simulador; cobro aprobado, rechazado y sin respuesta, sin cobros duplicados
- [x] 2.3 Comprobante y listado de ventas con tiempos

## 3. Stripe

- [x] 3.1 Capa Stripe: PaymentIntent y Checkout Session, rechazo de claves que no son de prueba, pruebas de codificación
- [ ] 3.2 Verificación contra Stripe con una clave de prueba (requiere que la persona la aporte)

## 4. Cobro con QR

- [x] 4.1 Cobro pendiente, consulta de estado, expiración y cancelación, con el simulador
- [x] 4.2 Generador de QR en SVG, verificado con un decodificador

## 5. Detector de pasarelas

- [x] 5.1 Firmas y clasificación integración/mención, con pruebas
- [x] 5.2 Análisis de capturas y de una dirección, e informe en pantalla

## 6. Cierre

- [x] 6.1 Pruebas de navegador de los tres flujos y protección contra envíos de otro origen
- [x] 6.2 `pos/README.md` con arranque, uso del lector, clave de prueba y límites

## 7. Entorno gráfico

- [x] 7.1 Menú lateral con iconos, buscador y cabecera en todas las pantallas
- [x] 7.2 Panel de resumen con tarjetas, gráficos SVG y últimas ventas, con pruebas

## 8. Apariencia

- [x] 8.1 Modos claro, oscuro y automático, paletas y colores propios con validación de contraste, con pruebas
