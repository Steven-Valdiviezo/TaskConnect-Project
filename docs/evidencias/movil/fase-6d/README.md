# Evidencias – Fase 6d (freelancer, perfil, registro y campana)

- Fecha de ejecución: 2026-12-29
- Commit evaluado: 10834c2
- Ambiente: desarrollo (backend local + taskconnect_test; celular vía adb reverse)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29)

## Decisiones
- El registro en la app usa las mismas validaciones que la web y el backend; el administrador sigue siendo solo web.
- La campana está en Dashboard y Mi perfil (en la web está en la barra superior de todas las pantallas).
- El aviso "Registra el pago" sale para contratos completados, cuando la app permite pagar.
- "Mi perfil" reemplaza a la pantalla Inicio de la fase 2 y también se carga desde el servidor.

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E6d-1 | ERS-RF-001, RF-08 | Registro con errores y válido | Validaciones como la web; cuenta creada y login | Se muestra el apartado de registro con sus respectivas validaciones, han sido probadas todas y funcionan correctamente | OK |
| E6d-2 | RF-12 | Dashboard freelancer | Propuestas, contratos activos, ingresos del mes, recomendados | Se muestra los nuevos apartados diseñados para el freelancer, donde se puede observar el correcto funcionamiento de cada una | OK |
| E6d-3 | RF-12, ERS-RF-016 | Mis pagos freelancer | Recibido, por cobrar, comisión retenida | Se muestra el apartado de mis pagos, mostrando que los calculos han sido realizados de manera correcta | OK |
| E6d-4 | ERS-RF-016 | Contratos freelancer | Desglose sin botones de cliente | Se muestra correctamente el contrato generado y que comparte con el cliente | OK |
| E6d-5 | ERS-RF-003, ERS-RF-020 | Perfil freelancer | Reputación 4.00, completados, ingresos, reseña | Se muestra correctamente toda la informacion del perfil del freelancer | OK |
| E6d-6 | ERS-RF-003, RF-08 | Editar perfil | Validación; guardado; confirmado en el servidor | Se muestra la respuesta del sevidor al actualizar el perfil, todas los cambios fueron aplicados de manera correcta | OK |
| E6d-7 | ERS-RF-003 | Perfil cliente | Empresa y dirección actualizadas | Se muestra el perfil de cliente con sus respectivos apartados y boton de editar, todo funcional | OK |
| E6d-8 | RF-13 | Campana del cliente | Avisos y navegación | Se muestra la campana del cliente conjunto a su funcion de navegación | OK |
| E6d-9 | RF-13 | Campana del freelancer | Avisos de aceptación, cobros y espera de pago | Se muestra la campana del freelancer, funciona de manera correcta | OK |
| E6d-10 | RF-02, RF-08, RF-05 | Reglas directo contra la API | 400/409/400/400/400/400/401 | En la captura se muestra las reglas puestas a prueba, en donde cada codigo salio como lo esperado, todos fueron ejecutados y comprobados | OK |