## Purpose

Permite que una persona del equipo instale T3 Code y Blood Code en Windows, confirme que funcionan y vuelva al estado original.

## ADDED Requirements

### Requirement: Instalación reproducible
La guía MUST indicar prerrequisitos, versiones exactas, comandos y el resultado esperado de cada paso para instalar T3 Code y Blood Code en Windows.

#### Scenario: Instalación desde cero
- **WHEN** una persona sin T3 Code sigue la guía en Windows 11
- **THEN** ve Blood Code activo en T3 Code y puede abrir un hilo de prueba

#### Scenario: Windows no funciona
- **WHEN** la verificación en Windows falla
- **THEN** la guía MUST documentar el error observado y la alternativa probada, sin presentar el paso como exitoso

### Requirement: Uso seguro y reversible
La guía MUST advertir que Blood Code es una interfaz de terceros con acceso al servidor de T3 Code, pedir una carpeta de prueba sin código de la empresa y explicar cómo restaurar la interfaz original.

#### Scenario: Reversión
- **WHEN** la persona sigue los pasos de reversión
- **THEN** T3 Code vuelve a mostrar su interfaz original
