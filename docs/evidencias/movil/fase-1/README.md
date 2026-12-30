# Evidencias – App móvil, fase 1

- Fecha de ejecución: <2026-12-22>
- Commit evaluado: 0fd37b1 (rama feature/app-movil)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29) · MIUI V12 · WebView 158.0.8127.92
- Ambiente: producción (https://taskconnect-project.onrender.com) salvo E1-1b (desarrollo)

> Nota de trazabilidad: en las capturas, `git log` muestra `b7b7f8a` porque las pruebas se ejecutaron
> antes de confirmar los cambios de la fase 1. El código probado es el que se confirmó a continuación
> en `0fd37b1`, sin modificaciones entre la ejecución de las pruebas y el commit. Las evidencias se
> registraron en `b707706`.

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E1-1a/b | §14.4 | Buscar la URL en cada build | Prod solo Render; Dev solo localhost | Se muestra en la captura que la busqueda se hace correctamente | OK |
| E1-2 | RNF-01 | npm audit --omit=dev | 0 vulnerabilidades | Se observa las 0 vulnerabilidades, todo correcto | OK |
| E1-3 | RF-14, RNF-04 | Abrir con Render dormido | Contador, aviso y luego la app | Se muestra correctamente, su tiempo aproximado fue de 13 segundos | OK |
| E1-4 | RF-09, RNF-12 | Abrir en modo avión | Mensaje claro y botón Reintentar | Se muestra que perdio la conexion con el servidor | OK |
| E1-4b | §14.4 (logging) | Revisar el log del celular | Queda registrado el fallo | Se muestra el registro esperado en la captura de evidencia | OK |
| E1-5 | RNF-12 | Reintentar con red | Se recupera y entra a la app | Se muestra la recuperación y posteriormente entra a la app correctamente | OK |
| E1-6 | RNF-10 | npm run lint | Sin errores de estilo | Se muestra sin errores de lint pero con warn en prettier | OK |