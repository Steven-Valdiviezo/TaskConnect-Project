# Evidencias – Fase 5 (login real con 2FA y cuentas guardadas)

- Fecha de ejecución: 2026-12-28
- Commits evaluados: backend e55fab9 · app d07e15a
- Ambiente: desarrollo (backend local + taskconnect_test + Brevo real; celular vía adb reverse)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29) · Gmail + navegador del sistema

## Decisiones y riesgos
- Esquema propio `taskconnect://login?token=...`. Gmail no permite enlaces con esquemas propios, así que el correo
  lleva un enlace https a una página puente de la API (`GET /api/usuarios/abrir-app`), que NO consume el token.
- La web no cambia: sin `origen: "movil"`, el enlace sigue apuntando a `/login/verificar-correo` del frontend.
- Riesgo residual: otra app podría declarar el mismo esquema. Mitigación: token de un solo uso, vence en 10 min,
  solo llega al correo del dueño y en la BD solo se guarda su hash. Mejora futura: Android App Links verificados.
- Cuentas guardadas: JWT cifrados con el almacenamiento seguro (Android KeyStore), allowBackup=false.
  "Salir" borra la cuenta; un 401 del servidor también la borra.
- Pendiente para la v1.2.0: definir API_PUBLIC_URL en Render al hacer el merge a main.

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E5-1 | RF-01, RNF-02 | Página puente con token mal formado y válido | 400 / 200 no-store con intent:// | Se evidencia por medio de la captura como funciona la pagina puente correctamente para el uso dado | OK |
| E5-2 | RF-01 (regresión web) | Login sin origen | Enlace a la web, sin cambios | Se muestra como sigue manteniendose intacto la version web despues del cambio del backend | OK |
| E5-3 | RF-01, RF-09 | Contraseña incorrecta en la app | "Credenciales inválidas", sin correo | Se visualiza la validacion correcta de la contraseña en la BD de pruebas | OK |
| E5-4 | RF-01 | Login real paso 1 | Pantalla "Revisa tu correo" | Se muestra el mensaje del envio de correo con indicaciones | OK |
| E5-5 | RF-01 | Correo en el celular | Correo con nota para el celular | Se envia correctamente el correo y el remitente lo recibe | OK |
| E5-6 | RF-01 | Página puente en el celular | Botón "Abrir TaskConnect" | Se muestra la pagina puente con el boton para verificar | OK |
| E5-7 | RF-01 | Abrir la app desde el enlace | Sesión abierta según el rol | Se evidencia la verificación abriendo automaticamente la aplicacion con la sesión ya abierta | OK |
| E5-8 | RF-01, RNF-02 | Reutilizar el enlace | Error de enlace usado; sesión intacta | Se evidencia el error de reutilizar el enlace, funciona correctamente | OK |
| E5-9 | RF-01, RNF-09 | Enlace con la app cerrada | Arranca, verifica y entra | Se verifica que hace el llamado al servidor para luego entrar en la cuenta que se le mando la verificación | OK |
| E5-10 | RNF-07 | Cambiar de cuenta guardada | Entra sin correo en ~1–2 s | Se evidencia el cambio de cuentas y el como guarda las sesiones abiertas, funciona correctamente | OK |
| E5-11 | RF-01, RNF-02 | Salir | La cuenta desaparece de la lista | Se evidencia el boton salir, mostrando como la cuenta es eliminada de la lista guardada | OK |
| E5-12 | RNF-02, RF-10 | Tabla token_2fa | Hash de 64 y usado = true | Se muestra en la captura como la contraseña dentro de la BD de pruebas tiene hash | OK |
| E5-13 | RF-02 | Administrador por 2FA | Rechazado, sin guardar sesión | Se evidencia como un administrador trata de entrar a la app pero es rechazado, ya que solo puede entrar desde la web | OK |