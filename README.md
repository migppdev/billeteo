# Billeteo

Cartera personal de billetes de transporte para Android y iOS, desarrollada en React Native con Expo. Incluye una vista web del mismo proyecto.

Al abrir la app puedes consultar con un toque el billete destacado de hoy o el próximo. Cuando seleccionas una fecha, la app muestra sus billetes junto al calendario o desplaza la pantalla hasta ellos en móviles.

1. Selecciona una fecha del calendario y pulsa **Añadir PDF**.
2. Elige el archivo y pulsa **Guardar**. La fecha ya está seleccionada y el nombre se toma del archivo si lo dejas vacío.
3. Pulsa otro día para consultar sus billetes. Cada fecha admite varios PDF. Abre un billete para ver el original, editar sus datos o compartirlo.

**Más detalles** permite añadir un nombre, el tipo de transporte, el trayecto, la hora y la compañía. Los billetes de ejemplo se pueden quitar desde el inicio y también desaparecen al guardar el primer billete real.

Los PDF y sus datos se guardan en el dispositivo. En las apps móviles se pueden consultar sin conexión. La vista web guarda los archivos en el almacenamiento del navegador.

## Ejecutar el proyecto

Con Node.js y npm:

```sh
npm ci
npm run typecheck
npm start
```

En Android, abre el proyecto con el código QR de Expo Go o conecta un emulador y ejecuta `npm run android`. Para probar la vista web, ejecuta `npm run web`. `npm run build:android-bundle` exporta el paquete JavaScript de Android. Para generar una aplicación Android con el SDK local se puede usar `npx expo run:android`.

## Compilación iOS en la nube

El proyecto incluye la configuración de EAS Build. Cuando se decida distribuir la app, habrá que vincularla a la cuenta Expo correspondiente y revisar el identificador de aplicación y la firma de Apple. EAS puede compilar iOS sin que tengas un Mac. La compilación y publicación quedan pendientes de autorización antes de incurrir en cualquier coste.
