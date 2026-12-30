# Evidencias – Fase 7 (cierre: producción, merge y v1.2.0)

- Fecha de ejecución: 2026-12-30
- Commit del tag v1.2.0: 2852d10
- Ambiente: producción (backend en Render, base de producción en Supabase); celular sin adb reverse
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29)

## Decisiones
- Las pruebas contra producción son de humo y de solo lectura (login con 2FA y navegación); las pruebas que crean datos se hicieron en las fases 1–6d con la base taskconnect_test.
- El APK se firma con un keystore propio guardado fuera del repositorio; las credenciales están en android/keystore.properties, ignorado por git.
- El APK se distribuye como adjunto del Release v1.2.0 de GitHub (no se versiona en el repositorio), con su hash SHA-256.
- Los hallazgos de seguridad pendientes del backend se tratan en la v1.3.0, según el plan de versiones del equipo.

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E7-1 | RF-13 | Campana corregida | Punto en la esquina; el globo se cierra al navegar | Se muestra correctamente la corrección a la campana, ahora ya se oculta al momento de usar su función de navegar | OK |
| E7-2 | RNF-13 | Versiones | 1.2.0 en los tres package.json y en versionName | Se muestra como se cambiaron la version de cada package.json para concordar con el Tag | OK |
| E7-3 | RF-01 | Render con API_PUBLIC_URL y desplegado | abrir-app 404 antes, 400 después | Se muestra como funciona en Render la variable agregada, mostranto como antes no lo reconocia y despues ya devolvia 400 cuando se desplego | OK |
| E7-4 | RNF-13 | Merge a main | PR merged sin conflictos | Se muestra como se unio por medio de un merged a main para que se suban los cambios | OK |
| E7-5 | §14.4 | APK de producción firmado | Firma propia (no Android Debug), versionName 1.2.0 | Se muestra en la captura que el APK es firmado por las claves generadas por el equipo, además de mostrar correctamente la version del tag | OK |
| E7-6 | §14.4, RF-14 | Ícono y arranque | Logo en el launcher; login "produccion" sin acceso de prueba | Se muestra desde el telefono como se ve correctamente el logo, además de mostar el login de produccion, viendo que no se muestra el login de prueba que tenia en desarrollo | OK |
| E7-7 | RF-01, RNF-02 | 2FA contra Render | Enlace de Render; entra; enlace reutilizado rechazado | Se muestra como la verificacion 2FA sigue funcionando correctamente ya en producción | OK |
| E7-8 | RF-12, RF-13 | Humo en producción | Pantallas cargan sin errores | Se muestra que las pestañas de la sesión utilizada se muestran correctamente en producción | OK |
| E7-9 | RNF-13 | Tag y Release | v1.2.0 en el remoto; APK adjunto con hash | Se muestra el Tag y Release subidos al repositorio, colocando los archivos correspondientes y el APK de la app desplegada, funcionan correctamente | OK |
| E7-10 | — | Instalación en el celular de un compañero | App instalada y abierta | Se muestra el dashboard y perfil desde el celular del compañero, se muestra las pantallas correctamente | OK |
| E7-11 | RNF-02 | Secretos fuera del repositorio | La búsqueda no devuelve archivos | Se muestra como el comando no devolvio ningun archivo, comprobando que coincide con lo esperado | OK    |