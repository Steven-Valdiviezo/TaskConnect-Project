# Evidencias – Fase 6b (base visual como la web)

- Fecha de ejecución: <2026-12-29>
- Commit evaluado: 2fd86da
- Ambiente: desarrollo (backend local + taskconnect_test; celular vía adb reverse)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29)

## Decisiones
- Colores tomados de cliente-shell y freelancer-shell de la web; el tema se aplica en <body> según el rol de la sesión.
- Sin sesión, las pantallas son claras como el login de la web (#F4FAF8).
- Mensajes pasa a ser una sección de la barra inferior (antes era un botón en cada contrato, que se veía desplazado).
- La barra inferior es desplazable; se aprovechará al agregar las secciones de las fases 6c y 6d.
- Animación de entrada al cambiar de sección; se desactiva si Android tiene "reducir movimiento".

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E6b-1 | RNF-07, §14.1 | Login y cuentas abiertas | Igual que el login de la web | Muestra correctamente las cuentas | OK |
| E6b-2 | RNF-07 | Tema cliente | Verde como cliente-shell; sin botón Mensajes en contratos | Muestra los botones y tema segun el rol de cliente | OK |
| E6b-3 | RNF-07 | Tema freelancer | Azul como freelancer-shell | Muestra correctamente el tema azul de los freelancers | OK |
| E6b-4 | ERS-RF-014 | Lista de conversaciones | Agrupadas por persona como la web | Enlista las conversaciones correctamente | OK |
| E6b-5 | ERS-RF-014 | Chat | Burbujas, hora y doble check como la web | Ahora ya se ven por chats separados, correctos concuerdan con la visual de la web | OK |
| E6b-6 | RF-13 | Globo y notificación | Globo naranja en Mensajes; notificación abre Mensajes | Se muestra correctamente el globo del mensaje | OK |
| E6b-7 | RNF-07 | Video de navegación | Transición animada entre secciones | En el video se puede observar el movimiento de navegación implementado correctamente | OK |
| E6b-8 | RNF-07 | Alerta de confirmación | Con los colores del tema | Concuerda con el tema del rol correctamente | OK |
| E6b-9 | RF-13 | (Ajuste, commit 434566e) Mensaje nuevo de Lucía | Fila de Lucía arriba, en naranja, con globo y vista previa; aviso con su nombre | Se muestra de quien es el mensaje enviado, gracias a la corrección aplicada | OK |