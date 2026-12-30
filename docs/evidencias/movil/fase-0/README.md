# Evidencias – Fase 0 (proyecto base y plataforma Android)

- Fecha de ejecución: 2026-12-09
- Commit evaluado: b7b7f8a (proyecto base en 84fa8cd)
- Ambiente: desarrollo (plantilla en blanco de Ionic, sin conexión al backend)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29) · MIUI 12

## Decisiones
- La app vive en la carpeta `Mobile` del monorepo, sin repositorio Git propio (`Test-Path .git` = False), para versionarla junto con Backend y Frontend.
- Identificador de la app: `ec.edu.utmach.taskconnect`; nombre visible: TaskConnect.
- Se prueba en un celular físico por USB, sin emulador, por los 4 GB de RAM de la laptop.
- MIUI bloquea la primera instalación por USB (`INSTALL_FAILED_USER_RESTRICTED`) hasta aceptar el aviso en el celular o activar "Instalar vía USB" en las opciones de desarrollador.

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E0-1 | RNF-09 | Identificar el dispositivo por adb | Celular reconocido, con modelo y versión de Android | `adb devices` lista 65c99944c como device; Redmi Note 9 Pro, Android 10, API 29, MIUI V12; WebView 158.0.8127.92 | OK |
| E0-2 | RNF-09 | Versiones del proyecto base | Ionic 9, Angular 22 y Capacitor 8; appId propio; sin .git anidado | @angular/core 22.3.2, @ionic/angular 9.0.15, @capacitor/core y cli 8.6.3; appId ec.edu.utmach.taskconnect; Test-Path .git = False | OK |
| E0-3 | RNF-09 | Compilar e instalar el APK de debug | BUILD SUCCESSFUL e instalación en el celular | BUILD SUCCESSFUL en 10 min 23 s; APK de 4,12 MB; el primer intento fue rechazado por MIUI (INSTALL_FAILED_USER_RESTRICTED) y el segundo dio Success | OK |
| E0-4 | RNF-09 | Abrir la app en el celular | Se muestra la plantilla en blanco de Ionic | La app abre con la pantalla "Blank" y el texto "Ready to create an app?" | OK |