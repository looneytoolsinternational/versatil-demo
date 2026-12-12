# Versátil · Demo industrial

Propuesta de rediseño a partir del [sitio de Aarón Serrano](https://github.com/aaroneserrano7-del/Cunsultoria-y-servicios-industriales-Versatil-/tree/8ccb604). La portada permite explorar un motorreductor y las páginas de servicio ayudan a preparar una solicitud de cotización por correo.

![Vista interior del motorreductor en la portada de Versátil](docs/assets/demo-industrial.png)

## Cómo probar la demo

Con Node.js 24 o superior, abre una terminal en la raíz del repositorio y ejecuta `node server.js`. Abre [la web local](http://127.0.0.1:3000/) en el navegador.

- En **Inicio**, alterna entre Exterior e Interior. Abre los puntos del motor y amplía la imagen para deslizar el comparador.
- En **Servicios → Renta de maquinaria**, elige **Consultar disponibilidad** para ver el borrador de renta de una retroexcavadora.
- En **Cotizar**, cambia de servicio y revisa cómo cambian el destinatario y los datos solicitados. Puedes copiar el mensaje o abrirlo en tu aplicación de correo.

Las imágenes son ilustrativas. Las capturas y enlaces de la documentación original corresponden a la versión de referencia.

---

<img src="public/assets/versatil-symbol.svg" width="72" alt="V de Versátil con flecha ascendente">

## Consultoría y Servicios Industriales Versátil

**Versátil** integra consultoría relacionada con NOM para importación, comercialización industrial y renta de maquinaria. Este repositorio contiene el sitio corporativo, su diseño aprobado, el código del frontend y del servidor Node.js, las pruebas y la documentación de la empresa y del producto web.

La denominación aportada para el proyecto es **Consultoría y Servicios Industriales Versátil, S.A. de C.V.** Los datos corporativos y comerciales pendientes de respaldo se distinguen en la documentación y no se publican como hechos confirmados.

## Tres áreas, una presentación corporativa

| Área | Qué presenta la página | Correo oficial |
| --- | --- | --- |
| Consultoría / NOM | Orientación y acompañamiento para revisar casos relacionados con NOM para importación. | [nom@versatilconsulting.com.mx](mailto:nom@versatilconsulting.com.mx) |
| Comercialización industrial | Motorreductores y productos industriales. | [administracion@versatilconsulting.com.mx](mailto:administracion@versatilconsulting.com.mx) |
| Renta de maquinaria | Consulta de retroexcavadoras por ubicación, trabajo y fechas. | [maquinaria@versatilconsulting.com.mx](mailto:maquinaria@versatilconsulting.com.mx) |

**El correo electrónico es el único medio de contacto.** Las páginas muestran las direcciones completas y enlaces mailto; el visitante redacta y envía desde su propia cuenta. El sitio no contiene formularios, teléfono, WhatsApp ni envío SMTP y no necesita contraseñas de Google.

## Sitio original de referencia

[Ver la versión original en Netlify](https://frolicking-kleicha-53d5d3.netlify.app/).

El enlace de prueba no sustituye la revisión pendiente del texto completo del aviso de privacidad ni la confirmación del contenido corporativo antes de una publicación definitiva.

## Documentación del proyecto original

| Documento | Alcance |
| --- | --- |
| [Quién es Versátil](docs/EMPRESA.md) | Identidad, oferta, públicos y política de contacto. |
| [Arquitectura](docs/ARQUITECTURA.md) | Frontend, servidor, flujo de correo, construcción y pruebas. |
| [Diseño](docs/DISENO.md) | V aprobada, tipografía, colores, componentes, responsive y animaciones. |
| [Esquema de páginas](docs/ESQUEMA_DEL_SITIO.md) | Mapa de información, diez rutas, bloques y navegación. |
| [Desarrollo y publicación](docs/DESPLIEGUE.md) | VS Code, localhost, Netlify y estructura correcta de la entrega. |
| [Contacto y cotización](docs/CONFIGURAR_COTIZACIONES.md) | Funcionamiento exclusivamente por correo. |
| [Auditoría estricta](docs/AUDITORIA_ESTRICTA.md) | Hallazgos corregidos, comprobaciones realizadas y límites. |
| [Estado del proyecto](docs/ESTADO_DEL_PROYECTO.md) | Funciones implementadas y pendientes. |
| [Índice de documentación](docs/README.md) | Acceso a todas las especificaciones. |

El PDF original de referencia está marcado para uso interno y no se publica en este repositorio. Las especificaciones versionadas reflejan las decisiones vigentes del usuario.

## Arquitectura

```mermaid
flowchart LR
  U[Visitante] --> W[HTML + CSS + JavaScript]
  W -->|GET / HEAD local| N[Node.js]
  N --> P[Archivos de public]
  P --> E[Entrega estática para Netlify]
  W -->|mailto| C[Correo del visitante]
  C --> B[Buzón del departamento]
  G[GitHub Actions] --> T[Validaciones y pruebas]
```

El frontend usa HTML, CSS y JavaScript nativos. El servidor Node.js utiliza módulos nativos y no tiene dependencias de producción. La versión estática para Netlify funciona sin un proceso Node.js en el alojamiento. Las herramientas de desarrollo se emplean para validar HTML, accesibilidad y comportamiento.

No existe una API de recepción de cotizaciones, base de datos o bandeja administrativa. `GET /api/health` describe el servidor local con `{ "status": "ok", "contact": "email" }`.

## Diseño original aprobado

- V dorada con flecha ascendente y fondo transparente, junto a Versátil en tipografía serif.
- Composición azul marino y fondo claro, con acentos cálidos y dorados.
- Ilustración industrial conceptual, tarjetas de áreas y jerarquía técnica legible.
- Entradas discretas al desplazarse, respuesta de tarjetas y botones y menú móvil accesible.
- Movimiento reducido respetado y navegación disponible sin JavaScript.

La descripción exacta de paleta, fuentes y tiempos está en [DISENO.md](docs/DISENO.md).

<details>
<summary>Ver capturas de la versión original en escritorio y móvil</summary>

[Vista de escritorio](docs/assets/inicio-escritorio.png) · [Vista móvil](docs/assets/inicio-movil.png)

<img src="docs/assets/inicio-escritorio.png" width="720" alt="Página de inicio de Versátil en escritorio">

<img src="docs/assets/inicio-movil.png" width="240" alt="Página de inicio de Versátil en móvil">

</details>

## Esquema de páginas

```text
/                                       Inicio
/nosotros                               Presentación institucional
/consultoria                            Consultoría / NOM
/comercializacion                       Departamento comercial
/comercializacion/motorreductores        Categoría de transmisión
/comercializacion/productos-industriales Categoría de productos
/renta                                  Renta de maquinaria
/contacto                               Correos por departamento
/cotizar                                Cotización por correo
/aviso-de-privacidad                     Privacidad y estado del aviso
```

## Estructura del repositorio

```text
.github/workflows/       Validación de GitHub Actions
.vscode/                 Ejecución, depuración y tareas de VS Code
deploy/netlify/          Cabeceras y rutas para la entrega estática
docs/                    Empresa, diseño, arquitectura, esquema y auditoría
e2e/                     Navegador y accesibilidad automatizada
lib/                     Catálogo de correos para consistencia de pruebas
public/                  Páginas, estilos, JavaScript e ilustraciones
scripts/                 Validación y generación de entregas
test/                    Pruebas de servidor, contacto y despliegue
server.js                Servidor HTTP nativo
netlify.toml             Construcción y directorio de publicación
package.json             Comandos y herramientas de desarrollo
package-lock.json        Versiones e integridad de dependencias
Versatil.code-workspace  Apertura de la raíz correcta en VS Code
```

## Ejecutar en tu computadora

Requiere Node.js 24 o superior. Abre `Versatil.code-workspace` mediante **File → Open Workspace from File**. La terminal debe estar en la carpeta que contiene package.json.

```sh
npm ci
npm run dev
```

En PowerShell:

```powershell
npm.cmd ci
$env:PORT = "3001"
npm.cmd run dev
```

El servidor usa el puerto 3000 por defecto; el ejemplo de PowerShell utiliza 3001. Conserva la terminal abierta y abre la dirección local de ese puerto. No se necesita completar .env. Al actualizar desde un ZIP, utiliza la carpeta que contiene el workspace de la nueva versión para evitar carpetas anidadas.

## Validar y generar entregas

```sh
npm run validate
npx --no-install playwright install chromium
npm run test:ui
npm run build:static
```

- `validate`: sintaxis JavaScript, JSON, HTML, pruebas, build Node.js y arranque aislado.
- `test:ui`: las diez páginas a 1440, 768, 390 y 320 px con comprobaciones de accesibilidad y comportamiento.
- `build`: entrega Node.js en `dist`, iniciable con `node server.js` sin instalar dependencias.
- `build:static`: entrega para Netlify en `dist-static`, con index.html directamente en la raíz.

En PowerShell pueden usarse `npm.cmd` y `npx.cmd`. Las entregas generadas y node_modules están excluidos de Git.

## Historial del repositorio original

El proyecto original está integrado en `main` mediante el [PR #1 fusionado](https://github.com/aaroneserrano7-del/Cunsultoria-y-servicios-industriales-Versatil-/pull/1), con autorización del propietario el 10 de noviembre de 2026. Las cinco comprobaciones del PR aprobaron Node.js 24 y 26 en Ubuntu y Windows, además de Chromium en cuatro tamaños. El workflow vuelve a ejecutarse en cada actualización de `main`; su resultado actual se consulta en [GitHub Actions](https://github.com/aaroneserrano7-del/Cunsultoria-y-servicios-industriales-Versatil-/actions).

La integración incorpora el código y la documentación al repositorio. La configuración de Netlify no conecta cuentas ni ejecuta una publicación por sí misma; el workflow de GitHub valida el proyecto y no incluye despliegue. El sitio de revisión conserva noindex. El texto íntegro del aviso de privacidad y los datos comerciales pendientes de confirmación están señalados en la documentación.
