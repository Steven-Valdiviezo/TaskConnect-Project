# Evidencias – Fase 6c (funciones del cliente)

- Fecha de ejecución: 2026-12-29
- Commit evaluado: 73d0f17
- Ambiente: desarrollo (backend local + taskconnect_test; celular vía adb reverse)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29)

## Decisiones
- Pagos SIMULADOS, igual que la web: se registra el pago (la BD calcula comisión 10% e IVA con triggers)
  y luego se marca como pagado. No hay pasarela real.
- La app consulta GET /pagos/contrato/:id solo para los contratos propios (de /contratos/mios); la falta de
  comprobación de dueño en ese endpoint se corrige en la fase de hallazgos del backend.
- Las 9 secciones siguen el orden del menú lateral de la web; la barra inferior se desliza y se centra sola.

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E6c-1 | RNF-07 | Video de la barra | Se desliza y se centra en la sección elegida | Se muestra en el video como funciona correctamente la barra | OK |
| E6c-2 | RF-12 | Dashboard | Activos, propuestas, total pagado y recientes | Se muestra el dashboard y se calcula de manera correcta | OK |
| E6c-3 | RF-04, RF-08, ERS-RF-006 | Publicar con errores y válido | Mensajes de validación; proyecto abierto | Se muestra la validacion para publicar proyectos, funciona correctamente | OK |
| E6c-4 | RF-11, ERS-RF-011 | Propuestas con filtros y perfil público | Contadores, filtros y perfil sin contacto | Se muestra como se aplican los filtros para las propuestas de manera correcta | OK |
| E6c-5 | RF-02, RNF-02 | Perfil con contacto desde Contratos | Correo y teléfono visibles | Se muestra el perfil del freelancer que mando la propuesta, asegurandose que mantiene sus datos correctamente | OK |
| E6c-6 | RF-04, RF-06, ERS-RF-015 | Registrar y marcar pago | Margen controlado; pendiente → pagado | Se muestra el proceso para registrar pagos desde movíl, funciona correctamente | OK |
| E6c-7 | RF-05, RF-10 | Pago en BD y auditoría | Comisión e IVA del trigger; INSERT/UPDATE | Se muestra correctamente los pagos dentro de la BD de pruebas | OK |
| E6c-8 | RF-12, ERS-RF-016 | Pantalla de pagos | Totales y historial | Se muestra de forma correcta los pagos completados y historial de los mismos, son correctos | OK |
| E6c-9 | RF-04, ERS-RF-018 a 020 | Calificar | 4 estrellas; reputación 4.0 | Se observa como es el sistema de calificaciones por estrellas, se la aplica correctamente a la freelancer Lucia | OK |
| E6c-10 | RF-04, RF-05, ERS-RF-017 | Cancelar contrato y proyecto | Proyecto reabierto por trigger y luego cancelado | Se muestra como funciona el cancelar contrato y proyecto, como vuelve a estar activo y como termina por ser cancelado, todo funciona correctamente | OK |
| E6c-11 | RF-02, RF-05, RF-08 | Reglas directo contra la API | 403/400/409/403/409/400/403/400 | Se muestra por la captura del comando que cada una de las 8 pruebas que se realizaron, salieron como se esperaba | OK |