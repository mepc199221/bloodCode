## ADDED Requirements

### Requirement: Usuarios opcionales
Sin usuarios la caja SHALL funcionar sin iniciar sesión. Al crear el primer usuario MUST exigir sesión en todas las rutas salvo la de entrada, el pago simulado y la hoja de estilo.

#### Scenario: Sin sesión
- **WHEN** hay usuarios y alguien abre el panel sin sesión
- **THEN** se le envía a la pantalla de entrada

### Requirement: Claves y sesiones
Las claves MUST guardarse con Argon2id y sal aleatoria; la sesión MUST usar una cookie HttpOnly y SameSite=Strict con caducidad. La pantalla MUST advertir que es para uso local.

#### Scenario: Clave incorrecta
- **WHEN** la clave no coincide
- **THEN** no se crea sesión y el mensaje no revela si el usuario existe
