# Evidencias – Fase 2 (autenticación y autorización en la app)

- Fecha de ejecución: 2026-12-24
- Commit evaluado: 0829b81
- Ambiente: desarrollo (backend local + taskconnect_test; celular vía adb reverse)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29)

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E2-1 | RF-08 | Validar el formulario de login | Mensajes por campo, sin petición | Se muestra la validación correctamente | OK |
| E2-2 | RF-01, RF-09 | Contraseña incorrecta | "Credenciales inválidas" | Se muestra como rechaza el login al colocar una contraseña incorrecta | OK |
| E2-3 | RF-01 | Login del cliente | Inicio de cliente con datos del servidor | Se muestra como se realiza el login correctamente | OK |
| E2-4 | RF-01, RNF-02 | Cerrar y reabrir la app | Sesión recuperada | Se muestra como la sesion se mantiene tras cerrar y reabrir la app | OK |
| E2-5 | RNF-02 | Buscar el JWT en texto plano | Sin coincidencias | Se muestra que no tuvo coincidencias el JWT, como lo esperado | OK |
| E2-6 | RF-01 | Salir + botón atrás | No vuelve a la zona privada | Se muestra el como al salir se cierra la sesion y vuelve al login correctamente | OK |
| E2-7 | RF-01, RF-02 | Login de la freelancer | Inicio de freelancer | Se muestra el login desde el rol de freelancer, funciona correctamente | OK |
| E2-8 | RF-02, §14.6 | Sin token / otro rol / token alterado | 401 / 403 / 401 | En la captura se muestra como se comprobaron todas las respuestas, siendo iguales a las esperadas | OK |
| E2-9 | §14.6 (sesión) | Token vencido | Vuelve al login | Se modifico el token para que durara poco, se verifico que si lo detecta como vencido | OK |
| E2-10 | RF-02 | Login de administrador | Rechazado por la app | Se muestra como un admin intenta conectarse, siendo rechazado ya que es movíl | OK |