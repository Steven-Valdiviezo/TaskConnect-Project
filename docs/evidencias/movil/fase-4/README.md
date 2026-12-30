# Evidencias – Fase 4 (proceso del cliente)

- Fecha de ejecución: 2026-12-28
- Commit evaluado: f0153cd
- Ambiente: desarrollo (backend local + taskconnect_test; celular vía adb reverse)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29)
- Datos: cliente (Carlos), cliente 2 (Ana), freelancers Lucía y Pedro; proyectos Landing $300, App móvil $800, Logo $120
- Decisión de diseño: la app lista las propuestas con GET /propuestas/mias/recibidas (filtrado por dueño en el servidor) y no usa GET /propuestas/proyecto/:id, que tiene pendiente la comprobación de dueño.

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E4-1 | RF-04, RF-11 | Abrir Mis proyectos | 3 abiertos; 2, 1 y 0 propuestas | Se listaron Landing (2), App móvil (1) y Logo (0), todos "abierto" | OK |
| E4-2 | RF-04 | Abrir Landing | 2 pendientes con Aceptar/Rechazar | Se muestra las propuestas pendientes correctamente | OK |
| E4-3 | RF-02, RNF-02 | Acciones ajenas directo contra la API | 403 / 403 / 404 / 403 / total 0 | En la captura de evidencia se muestra como las reglas estan correctamente aplicadas | OK |
| E4-4 | RF-04 | Rechazar la propuesta de App móvil | Rechazada, proyecto sigue abierto | Se muestra correctamente el uso del rechazar propuesta, dejandola activa | OK |
| E4-5 | RF-06, RNF-12, RF-09 | Aceptar con el backend apagado | Mensaje de conexión; nada cambia | Se evidencia que no existen duplicados remanentes | OK |
| E4-6 | RF-04, RF-05, RF-06 | Aceptar la propuesta de Lucía | Contrato; proyecto en ejecución; Pedro rechazada por trigger | Se genera correctamente el contrato | OK |
| E4-7 | RNF-03, RF-10, §14.1 | Revisar la base tras aceptar | Un solo contrato; auditoría INSERT | Se muestra las acciones esperadas dentro de la BD de prueba | OK |
| E4-8 | RF-05, RF-02 | Reglas tras aceptar, directo contra la API | 400 / 400 / 404 / 400 / 400 / 403 / 403 | En la captura de evidencia se muestra como las reglas estan correctamente aplicadas | OK |
| E4-9 | RF-04 | Contratos (cliente) | Activo, $280.50 de $300.00, botón completar | Se muestra correctamente los contratos junto al botón | OK |
| E4-10 | RF-04, RF-02 | Vista de Lucía | Aceptada sin Retirar; contrato sin botón; Landing fuera de la búsqueda | Se muestra correctamente cada una de las comprobaciones para el freelancer con contrato activo | OK |
| E4-11 | RF-04 | Completar el contrato | Completado con fecha fin; proyecto finalizado | Se muestra el proceso para completar el contrato con el freelancer | OK |
| E4-12 | RF-10 | Auditoría del cambio | INSERT activo y UPDATE activo→completado | Se muestra las acciones esperadas dentro de la BD de prueba | OK |