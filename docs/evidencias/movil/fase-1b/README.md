# Evidencias – Fase 1b (base de pruebas local)

- Fecha de ejecución: 2026-12-24
- Commit evaluado: 0cf66e8
- Ambiente: desarrollo (backend local + taskconnect_test en PostgreSQL 18; celular vía adb reverse)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29)

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E1b-1 | §14.4, RNF-10 | Contar tablas, triggers y funciones | 15 / 38 / ~39 | Se muestran la contabilización con los numeros esperados | OK |
| E1b-2 | RNF-02 | Catálogos y usuarios en la base de pruebas | Catálogos con datos; usuario = 2 | Se muestra que catalogo con datos y los usuarios concistente a lo esperado | OK |
| E1b-3 | §14.4, RNF-01 | .env.test ignorado; estadísticas de la base local | Regla de ignore; 2 usuarios / 2 proyectos | Se muestra el como se esta aplicando la regla del ignore correctamente | OK |
| E1b-4 | RF-02 | Login de prueba por rol | id_cliente / id_freelancer | Se muestra en la captura por medio de comandos que el login de prueba funciona correctamente | OK |
| E1b-5 | RF-09, RNF-12 | App con el backend apagado | Mensaje y Reintentar; "Ambiente: desarrollo" | Se muestra como se ve la app cuando se cierra el backend local | OK |
| E1b-6 | RNF-12 | Backend encendido + Reintentar | Pasa a la app | Se muestra como se restablecio la conexion cuando se encendio el backend local | OK |