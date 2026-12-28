# Evidencias – Fase 3 (proceso del freelancer)

- Fecha de ejecución: 2026-12-24
- Commit evaluado: fb45884
- Ambiente: desarrollo (backend local + taskconnect_test; celular vía adb reverse)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29)
- Datos de prueba: 3 proyectos abiertos (Landing $300 y Logo $120 en la categoría Asistencia Virtual; App móvil $800 en Creación de contenido)

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E3-1 | RF-11 | Abrir la pestaña Proyectos | 3 proyectos abiertos | Se listaron 3 proyectos con categoría, monto y fecha | OK |
| E3-2 | RF-11 | Filtro por categoría y por presupuesto 200–500 | Solo App móvil / solo Landing | Se mostro el funcionamiento del filtro correctamente | OK |
| E3-3 | RF-08 | Mínimo 500 y máximo 100 | Mensaje de error, sin consulta | Se Mostro el mensaje de error | OK |
| E3-4 | RF-11 | Buscar "logo" | Solo Logo | Se muestra el filtro correctamente | OK |
| E3-5 | RF-08, RF-05 | Monto 500 y mensaje "Hola" | Errores de máximo y de longitud | Se muestra los errores y como corregirlos | OK |
| E3-6 | RF-04 | Enviar propuesta válida | Aviso + pendiente $280.50 | Se envia la propuesta | OK |
| E3-7 | RF-05 | Volver al proyecto postulado | "Ya postulaste" y sin formulario | Se muestra la postulación | OK |
| E3-8 | RF-05, RF-02 | Reglas directo contra la API | 400 / 400 / 400 / 403 / 400 | En la captura de evidencia se muestra los mensajes devueltos por el comandos, todos con el codigo esperado | OK |
| E3-9 | RF-09, RNF-12 | Enviar con el backend apagado y luego encendido | Mensaje de conexión; una sola propuesta | Se muestra que el error del servidor y se vuelve a enviar sin duplicados | OK |
| E3-10 | RF-04 | Retirar propuesta pendiente | Confirmación, aviso y desaparece | Se muestra correctamente la retirada | OK |
| E3-11 | §14.5 (consistencia) | Comparar base, API y app | Mismos datos | Se muestra la comparación correcta en la captura de la evidencia | OK |
| E3-12 | RF-11 | (Ajuste posterior, commit `<hash del fix>`) Elegir categoría y presupuestos sin botón Aplicar | La lista se filtra sola ~0,5 s después; solo queda "Limpiar filtros" | Se muestra el uso correcto del filtro sin botón | OK |