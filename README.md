# Billeteo

Billeteo es una cartera personal de billetes de transporte. Guarda tus PDF en un calendario y abre con un toque el billete de hoy o el próximo.

La beta está disponible para Android. El proyecto está desarrollado con Expo, React Native y TypeScript e incluye una vista web.

## Instalar la beta

La beta requiere **Android 7.0 o posterior** y un dispositivo ARM de 32 o 64 bits. Descarga y abre el archivo `Billeteo-1.1.0-beta.1.apk` desde tu teléfono. Si Android te lo pide, permite instalar desde la aplicación que descargó el archivo. El APK incluye todo lo necesario para abrir Billeteo sin Expo Go. [Descargar Android 1.1.0 beta 1](https://github.com/migppdev/billeteo/releases/tag/v1.1.0-beta.1)

## Guardar y consultar billetes

1. Selecciona la fecha del viaje y pulsa **Añadir PDF**.
2. Elige el archivo y pulsa **Guardar**. La app usa el día seleccionado y toma el nombre del archivo si dejas vacío el campo de nombre.
3. Toca cualquier fecha para consultar sus billetes. Puedes guardar varios en un día, por ejemplo, ida y vuelta.

En **Más detalles** puedes añadir el trayecto, la hora, la compañía y el tipo de transporte. Desde **Mis billetes** puedes buscar un viaje. Al abrir un billete puedes consultar el PDF, compartirlo o editar sus datos. Para mostrar un QR pequeño, pellizca o pulsa **+** y desplázate hasta el código. El visor vuelve a dibujar la zona ampliada hasta el 800 %.

<img src="docs/calendario.png" alt="Vista web en pantalla móvil con el billete de ejemplo destacado y el calendario de Billeteo" width="300">

*Vista web a tamaño móvil con billetes de ejemplo.*

### Compartir un PDF desde Android

En Android, abre un PDF en Archivos u otra app de Android, toca **Compartir** y elige **Billeteo**. Revisa el nombre del archivo, elige la **Fecha del viaje** y pulsa **Guardar**. Billeteo mostrará los billetes de ese día.

Para probar este flujo, recompila con `npx expo run:android` e instala la compilación en un dispositivo o emulador Android. Puedes probarlo también instalando el APK de esta beta.

## Almacenamiento y privacidad

Billeteo guarda los PDF y sus datos en el dispositivo. En la vista web usa el almacenamiento del navegador. La app funciona sin una cuenta propia y, en el móvil, puedes consultar los PDF guardados sin conexión. Si desinstalas la app o borras sus datos, puedes perder los billetes guardados.

## Estado de la beta

Se verificaron el calendario, la importación de PDF y la persistencia en la vista web. También se generó el APK de producción y se comprobó su firma. La instalación y el flujo completo en teléfonos Android físicos quedan pendientes de validar. iOS está configurado como plataforma del proyecto y todavía no tiene una compilación publicada.

Si encuentras un fallo, incluye la versión de Billeteo, el modelo del teléfono, la versión de Android y los pasos para reproducirlo. Usa archivos de ejemplo o redacta los datos de cualquier captura que adjuntes. [Reportar un fallo](https://github.com/migppdev/billeteo/issues/new)

## Desarrollo

Usa Node.js 24 LTS (24.3 o posterior) y npm.

```sh
npm ci
npm run typecheck
npm run web
```

Para iniciar el proyecto con el SDK 58 de Expo, ejecuta `npm start`. Con Expo Go compatible y un emulador Android en ejecución, puedes usar `npm run android`. Para compilar y ejecutar una app nativa local, instala el SDK de Android y ejecuta `npx expo run:android`.

Los perfiles de compilación de EAS están en `eas.json`. La primera beta de Android se compiló y se firmó localmente. Conserva la clave de firma fuera del repositorio para poder distribuir actualizaciones compatibles.

Consulta el archivo [LICENSE](LICENSE).
