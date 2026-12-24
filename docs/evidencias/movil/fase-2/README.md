# Evidencias – Fase 2 (autenticación y autorización en la app)

- Fecha de ejecución: <2026-12-24>
- Commit evaluado: <0829b81>
- Ambiente: desarrollo (backend local + taskconnect_test; celular vía adb reverse)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29)

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E2-1 | RF-08 | Validar el formulario de login | Mensajes por campo, sin petición | <...> | <OK> |
| E2-2 | RF-01, RF-09 | Contraseña incorrecta | "Credenciales inválidas" | <...> | <OK> |
| E2-3 | RF-01 | Login del cliente | Inicio de cliente con datos del servidor | <...> | <OK> |
| E2-4 | RF-01, RNF-02 | Cerrar y reabrir la app | Sesión recuperada | <...> | <OK> |
| E2-5 | RNF-02 | Buscar el JWT en texto plano | Sin coincidencias | <...> | <OK> |
| E2-6 | RF-01 | Salir + botón atrás | No vuelve a la zona privada | <...> | <OK> |
| E2-7 | RF-01, RF-02 | Login de la freelancer | Inicio de freelancer | <...> | <OK> |
| E2-8 | RF-02, §14.6 | Sin token / otro rol / token alterado | 401 / 403 / 401 | <...> | <OK> |
| E2-9 | §14.6 (sesión) | Token vencido | Vuelve al login | <...> | <OK> |
| E2-10 | RF-02 | Login de administrador | Rechazado por la app | <...> | <OK> |