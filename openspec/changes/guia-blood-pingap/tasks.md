## 1. Verificaciones previas

- [ ] 1.1 Crear el contenedor con Blood 0.0.23, clang y wasm-ld; verificar `blood new`, `blood test` y `blood run`
- [ ] 1.2 Prueba mínima de WASM: exportar una función Blood que reciba y devuelva texto y llamarla desde el navegador
- [ ] 1.3 Verificar en una configuración mínima que Pingap sirve archivos estáticos y el tipo `application/wasm`

## 2. Entorno T3 Code y Blood Code

- [ ] 2.1 Instalar T3 Code en Windows, registrar versión y conectar un agente
- [ ] 2.2 Instalar Blood Code con versión fija, activarlo en una carpeta de prueba y revertirlo
- [ ] 2.3 Escribir `guia/01-instalacion.md` con resultados esperados, advertencia y errores observados

## 3. Lecciones de Blood

- [ ] 3.1 Escribir lecciones de funciones, tipos y control de flujo con ejercicios y soluciones
- [ ] 3.2 Escribir lecciones de errores, efectos y pruebas con ejercicios y soluciones
- [ ] 3.3 Escribir la lección de conexión con JavaScript y enlazar fragmentos fijos de Blood Code
- [ ] 3.4 Verificar que cada ejemplo da la salida documentada y cada ejercicio falla sin solución y pasa con ella

## 4. App de lista de tareas

- [ ] 4.1 Implementar la lógica pura en Blood (agregar, completar, eliminar, contar, validar)
- [ ] 4.2 Escribir pruebas unitarias, incluida una con semillas
- [ ] 4.3 Implementar exportaciones WASM, puente JavaScript, página y persistencia
- [ ] 4.4 Crear el comando de compilación y documentarlo

## 5. Despliegue con Pingap

- [ ] 5.1 Crear Compose y configuración con versión fija, puertos locales y contraseña por variable de entorno
- [ ] 5.2 Escribir `guia/03-despliegue.md` explicando cada bloque, validación y registros

## 6. Pruebas y evidencias

- [ ] 6.1 Escribir pruebas HTTP contra Pingap
- [ ] 6.2 Escribir pruebas de navegador para todos los escenarios de la app, con captura, video y traza
- [ ] 6.3 Crear el comando que ejecuta los tres niveles y guarda los reportes
- [ ] 6.4 Escribir `guia/04-pruebas.md`: cómo leer reportes y ejercicio de fallo provocado

## 7. Cierre

- [ ] 7.1 Escribir el README con el recorrido y los prerrequisitos
- [ ] 7.2 Seguir la guía completa desde un clon limpio y corregir lo que falle
