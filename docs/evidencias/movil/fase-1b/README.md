# Evidencias – Fase 1b (base de pruebas local)

- Fecha de ejecución: <AAAA-MM-DD>
- Commit evaluado: <hash del commit de la parte F>
- Ambiente: desarrollo (backend local + taskconnect_test en PostgreSQL 18; celular vía adb reverse)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29)

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E1b-1 | §14.4, RNF-10 | Contar tablas, triggers y funciones | 15 / 38 / ~39 | <...> | <OK> |
| E1b-2 | RNF-02 | Catálogos y usuarios en la base de pruebas | Catálogos con datos; usuario = 2 | <...> | <OK> |
| E1b-3 | §14.4, RNF-01 | .env.test ignorado; estadísticas de la base local | Regla de ignore; 2 usuarios / 2 proyectos | <...> | <OK> |
| E1b-4 | RF-02 | Login de prueba por rol | id_cliente / id_freelancer | <...> | <OK> |
| E1b-5 | RF-09, RNF-12 | App con el backend apagado | Mensaje y Reintentar; "Ambiente: desarrollo" | <...> | <OK> |
| E1b-6 | RNF-12 | Backend encendido + Reintentar | Pasa a la app | <...> | <OK> |