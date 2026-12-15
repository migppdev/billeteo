# Billeteo

**Cartera de billetes sin conexión para Android** · [Read in English](README.md)

Si compras los viajes de toda la semana de una vez, encontrar el billete de hoy puede obligarte a abrir varios adjuntos casi idénticos. Billeteo coloca el viaje de hoy o la próxima salida encima del calendario. Toca el billete para enseñarlo al subir, incluso sin cobertura.

**[Descargar la beta firmada para Android](https://github.com/migppdev/billeteo/releases/tag/v1.1.0-beta.8)** · [Instalación](#instalación) · [Decisiones técnicas](#decisiones-técnicas) · [Comunicar un fallo](https://github.com/migppdev/billeteo/issues/new)

<p align="center">
  <img src="docs/calendar-es.png" width="31%" alt="Billete de hoy de Madrid a Valencia sobre el calendario">
  <img src="docs/wallet-es.png" width="31%" alt="Buscador y cuatro billetes agrupados por día">
  <img src="docs/settings-es.png" width="31%" alt="Ajustes de idioma automático, español e inglés">
</p>

*Vista web a tamaño móvil con viajes de ejemplo. Android también permite recibir PDF y programar avisos locales.*

## Una semana de viajes

1. **Guarda un billete.** Elige un día, pulsa **Añadir billete**, selecciona un PDF o una imagen y guarda. La fecha ya está puesta. Puedes añadir el trayecto y la hora en **Más detalles**.
2. **Busca una salida.** Toca cualquier día para ver sus viajes o busca por estación, compañía o nombre en **Mis billetes**. Si abres un PDF ya guardado desde otra aplicación Android, irás directamente al visor.
3. **Activa los avisos.** Toca la campana y elige una antelación de 5 a 120 minutos. Para billetes sin hora, el aviso se programa a las 08:00 del día del viaje. Tócalo para abrir el billete.
4. **Enseña el código.** Amplía con dos dedos hasta el 800 %. El visor vuelve a dibujar la zona visible del PDF para facilitar la lectura de códigos QR pequeños. En imágenes, el detalle depende de la resolución original.

## Decisiones técnicas

Proyecto de [migppdev](https://github.com/migppdev) desarrollado con **React Native, Expo y TypeScript**. Las prioridades son el acceso sin conexión, la integración con Android y la rapidez al guardar un billete.

| Problema | Solución |
| --- | --- |
| El mismo archivo llega por varias aplicaciones | Abrir con y Compartir usan el mismo proceso de importación de PDF. El contenido permite identificar duplicados aunque cambie el nombre. |
| Un documento incluye ida y vuelta | PDF.js lee en el dispositivo los billetes compatibles de Interbus de una página. El usuario revisa las fechas, horas y paradas antes de guardar. Ambos viajes comparten el PDF y tienen avisos independientes. |
| El teléfono pierde cobertura | Billetes y preferencias se guardan en el dispositivo. Los avisos locales abren el viaje correspondiente. Las traducciones al español y al inglés se incluyen en la aplicación. |
| El formato y el tamaño varían | Antes de guardar se comprueban el contenido y el tamaño. Se admiten PDF e imágenes fijas JPEG, PNG, GIF, WebP y BMP de hasta 12 MiB. El límite por imagen es de 20 megapíxeles y 12 000 píxeles por lado. |

Para otras compañías, documentos escaneados e imágenes, la fecha se introduce a mano. La app no usa OCR. Las restricciones de batería de Android pueden retrasar los avisos.

## Instalación

Abre la [página de la beta](https://github.com/migppdev/billeteo/releases/tag/v1.1.0-beta.8) desde un teléfono ARM con Android 7.0 o posterior. Toca el enlace al APK al principio de la página, abre la descarga y sigue las indicaciones de Android. Instala las actualizaciones sobre la versión anterior. Funciona sin ordenador, cuenta ni Expo Go. Todavía no hay una versión publicada para iOS.

**Conserva los originales.** No hay sincronización en la nube. Si borras los datos o desinstalas Billeteo, puedes perder los billetes. Para comunicar fallos, utiliza archivos de ejemplo y oculta los códigos QR, los nombres y los localizadores.

## Portfolio y condiciones de uso

Este repositorio contiene la presentación, las capturas de ejemplo y las descargas oficiales. El desarrollo y el historial del código son privados. Los archivos que GitHub genera automáticamente como código fuente solo incluyen los archivos del portfolio.

© 2026 migppdev. Se permite el uso personal de las versiones oficiales. Consulta las [condiciones](LICENSE) sobre modificación, redistribución y uso comercial y el [aviso de Expo](third-party/Expo-MIT.txt).
