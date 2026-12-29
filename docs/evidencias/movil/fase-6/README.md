# Evidencias – Fase 6 (contador de no leídos y notificación local)

- Fecha de ejecución: 2026-12-29
- Commit evaluado: db7e43d
- Ambiente: desarrollo (backend local + taskconnect_test; celular vía adb reverse)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29) · @capacitor/local-notifications 8.3.2

## Decisiones y límites
- Sin push (decisión del equipo): la app consulta GET /mensajes/no-leidos cada 30 s con sesión activa y al volver
  al primer plano. En segundo plano la notificación depende de que Android mantenga viva la app (ver E6-6).
- La notificación no incluye el contenido del mensaje, solo la cantidad. Al cerrar sesión se borran las notificaciones.
- Al cambiar de cuenta, el contador empieza de cero y no notifica los mensajes que ya existían.
- La conversación se abre desde cada contrato; escribir requiere contrato activo (lo impone el trigger del backend).

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E6-1 | RF-13, RNF-02 | Mensaje con la app abierta | Notificación sin contenido + globo 1 | Se muestra correctamente la notificacion | OK |
| E6-2 | RF-13 | Tocar la notificación | Abre Contratos | Abre contratos y muestra los mensajes | OK |
| E6-3 | ERS-RF-014 | Abrir la conversación | Mensaje visible; globo desaparece | Se muestra como la notificación desaparece al abrirla | OK |
| E6-4 | ERS-RF-014, §14.1 | Responder y revisar en el servidor | leido True/False; no leídos de Lucía = 1 | Se muestra como funciona el leer los mensajes hacia lucia | OK |
| E6-5 | RF-13 | Mensaje con el chat abierto | Aparece solo en ≤ 30 s | Se espera un aproximado de 30s para ver el mensaje que fue enviado desde la consola, llego correctamente | OK |
| E6-6 | RF-13 (límite) | App en segundo plano 1 min | <anotar caso>; al volver, globo 2 | Se muestra la notificacion aunque la app este minimizada, pero no hace ningun sonido ni "salta" cuando llega, pero aparece y funciona | OK |
| E6-7 | RF-13, RF-02 | Cambiar a Lucía | Globo 1, sin notificación falsa | Se muestra el mensaje enviado hacia el remitente, funciona correctamente con la otra cuenta | OK |
| E6-8 | RF-05, RF-02, RF-08 | Reglas directo contra la API | 400 / 400 / 400 / 404 / 401 | En la captura se muestra que cada error ocurre como lo esperado, comprobando que las reglas funcionan correctamente | OK |
| E6-9 | RF-05 | Contrato completado | Chat solo lectura; trigger 400 | Se muestra que una vez finalizado el contrato el chat pasa a ser solo de lectura, no se puede enviar mensajes | OK |