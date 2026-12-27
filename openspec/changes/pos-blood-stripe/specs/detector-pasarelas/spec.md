## Purpose

Informar qué pasarelas de pago se reconocen en las páginas de un sitio, distinguiendo una integración de una simple mención.

## ADDED Requirements

### Requirement: Detección con evidencia
El detector SHALL buscar Webpay/Transbank, Mercado Pago, PayPal, Stripe y Khipu, y por cada hallazgo SHALL indicar la página, el fragmento encontrado y si es una integración (recurso, formulario o marco que apunta a la pasarela) o solo una mención.

#### Scenario: Integración
- **WHEN** una página carga un recurso desde el dominio de una pasarela
- **THEN** se informa como integración, con la dirección encontrada

#### Scenario: Mención
- **WHEN** el nombre de la pasarela solo aparece en el texto
- **THEN** se informa como mención

#### Scenario: Sin hallazgos
- **WHEN** no se encuentra ninguna
- **THEN** el informe dice que no se detectó en las páginas analizadas, sin afirmar que el sitio no la use

### Requirement: Fuentes de análisis
El detector SHALL analizar capturas ya guardadas, y una dirección indicada por la persona respetando `robots.txt`. MUST detenerse ante un bloqueo o CAPTCHA, y MUST NOT iniciar sesión, llenar carritos ni enviar formularios de pago.

#### Scenario: Bloqueo
- **WHEN** el sitio responde con un bloqueo
- **THEN** se anota y no se reintenta
