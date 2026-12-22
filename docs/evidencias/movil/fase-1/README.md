# Evidencias – App móvil, fase 1

- Fecha de ejecución: <2026-12-22>
- Commit evaluado: <hash que salió en git log --oneline -1> (rama feature/app-movil)
- Dispositivo: Redmi Note 9 Pro · Android 10 (API 29) · MIUI V12 · WebView 158.0.8127.92
- Ambiente: producción (https://taskconnect-project.onrender.com) salvo E1-1b (desarrollo)

| ID | Requisito | Prueba | Esperado | Obtenido | Estado |
|---|---|---|---|---|---|
| E1-1a/b | §14.4 | Buscar la URL en cada build | Prod solo Render; Dev solo localhost | <...> | <OK> |
| E1-2 | RNF-01 | npm audit --omit=dev | 0 vulnerabilidades | <...> | <OK> |
| E1-3 | RF-14, RNF-04 | Abrir con Render dormido | Contador, aviso y luego la app | <N s> | <OK> |
| E1-4 | RF-09, RNF-12 | Abrir en modo avión | Mensaje claro y botón Reintentar | <...> | <OK> |
| E1-4b | §14.4 (logging) | Revisar el log del celular | Queda registrado el fallo | <...> | <OK> |
| E1-5 | RNF-12 | Reintentar con red | Se recupera y entra a la app | <...> | <OK> |
| E1-6 | RNF-10 | npm run lint | Sin errores de estilo | <...> | <OK> |