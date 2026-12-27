# T3 Code y Blood Code en Windows

> **Estado: sin verificar.** Estos pasos salen de la documentación de cada proyecto, consultada en diciembre de 2026. **No se han ejecutado en Windows 11.** Los resultados esperados son los que describe la documentación, no algo que hayamos visto.

[T3 Code](https://t3.codes/) es una interfaz para trabajar con agentes de programación. [Blood Code](https://bloodcode.dev/) es otra interfaz para T3 Code, escrita en Blood por un tercero (Amartya Singh, licencia MIT). No es un editor de Blood ni hace falta para las [lecciones](03-lessons.md): sirve para ver una aplicación real escrita en el lenguaje.

## Antes de empezar

**Riesgo.** Según la documentación de T3 Code, una interfaz personalizada se ejecuta con tus permisos de escritorio: puede leer conversaciones, entrar en los entornos conectados y ejecutar comandos. Blood Code es de terceros y su autor avisa de que las pruebas son limitadas.

- Si es un equipo de la empresa, confirma que está permitido.
- Usa una carpeta de prueba vacía, sin código ni credenciales de la empresa.
- No conectes entornos de trabajo mientras esté activa.

```powershell
New-Item -ItemType Directory "$HOME\t3-prueba"
```

## Requisitos

| Qué | Versión |
|---|---|
| Windows | 11 (la documentación de Blood Code no menciona Windows) |
| Node.js, para `npx` | La documentación no fija versión; este equipo tiene 24.14.1 |
| T3 Code | Blood Code se probó con 0.1.17, 0.1.18 y nightlies 0.1.18 y 0.1.19 |
| Blood Code | 1.3.1 |
| Agente con sesión iniciada | Al menos uno, por ejemplo Claude Code o Codex |

No necesitas instalar Blood: Blood Code se distribuye ya compilado a WebAssembly.

## 1. Instalar T3 Code

```powershell
winget install --id T3Tools.T3Code -e
winget list --id T3Tools.T3Code
```

`winget` ofrecía la 0.1.18 el 27-12-2026.

**Esperado:** `winget list` muestra T3 Code y su versión. Anótala: si es distinta de las probadas, puede no funcionar.

Inicia sesión en un agente (`claude auth login` o `codex login`), abre T3 Code, elige la carpeta `t3-prueba` y abre un hilo.

**Esperado:** el agente responde con la interfaz original.

## 2. Instalar Blood Code

El comando descarga y ejecuta un paquete de npm de terceros.

```powershell
npx t3extensions install @decocereus/blood-code
```

**Esperado:** imprime la ruta de una carpeta. Cópiala.

Si no quieres usar `npx`, descarga [`blood-code.tar.gz`](https://github.com/decocereus/blood-code/releases/latest/download/blood-code.tar.gz) y extráelo en una carpeta nueva.

En T3 Code (pulsa `Alt` si no ves el menú): **View → Use Custom Frontend**, pega la ruta y elige **Trust and Use**.

**Esperado:** T3 Code se muestra con la interfaz de Blood Code.

## 3. Verificar

- [ ] La interfaz cambió respecto a la original.
- [ ] Puedes abrir un hilo en `t3-prueba`.
- [ ] El agente responde a "lista los archivos de esta carpeta".

Si algo falla, no lo des por instalado: anota abajo el error y [vuelve a la interfaz original](#4-volver-a-la-interfaz-original).

## 4. Volver a la interfaz original

**View → Restore Default Frontend** (la documentación de T3 Code lo llama también *Restore Bundled Frontend*). Si la interfaz no carga, la pantalla de error ofrece **Use bundled frontend**.

**Esperado:** vuelve la interfaz original de T3 Code.

Restaurar no borra los archivos descargados: elimina la carpeta que copiaste en el paso 2. Para desinstalar T3 Code:

```powershell
winget uninstall --id T3Tools.T3Code -e
```

## Registro de la verificación

| Fecha | Versión de T3 Code | Resultado | Error observado y alternativa probada |
|---|---|---|---|
| | | Sin probar | |

Cuando los pasos 1 a 4 funcionen, quita el aviso del principio y marca la tarea 4.2 en `openspec/changes/guia-blood-pingap/tasks.md`.

## Fuentes

- [Blood Code](https://github.com/decocereus/blood-code)
- [T3 Code: instalación](https://t3.codes/docs/install)
- [T3 Code: interfaces personalizadas](https://t3.codes/docs/custom-frontends)
