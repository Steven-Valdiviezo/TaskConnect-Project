# Base de datos de pruebas (taskconnect_test)

Copia local de la estructura de TaskConnect v1.1 para probar la app móvil sin tocar Supabase.

| Archivo | Contenido | Origen |
|---|---|---|
| 01_esquema.sql | Tablas, funciones, triggers, restricciones y RLS | taskconnect_schema_v1.1.sql sin `\restrict`, `\unrestrict` ni `CREATE SCHEMA public;` |
| 02_catalogos.sql | Datos de categoria, profesion, metodo_pago y configuracion (tarifa_iva) | pg_dump --data-only desde Supabase |
| 03_secuencias.sql | Ajuste de secuencias tras cargar los catálogos | Manual |
| 04_recontratacion.sql | Cambios de la v1.3.0 (RF-021): un contrato vigente por proyecto y propuestas canceladas | Manual |
| 05_correcciones.sql | Cambios de la v1.3.1 (SC-003): reglas de contratos y pagos, y auditoría | Manual |


No contiene usuarios, contraseñas, proyectos, contratos ni pagos.

## Recrear la base (PostgreSQL 18, psql)
1. `psql -U postgres -h localhost -c "CREATE DATABASE taskconnect_test ENCODING 'UTF8' TEMPLATE template0;"`
2. `psql -U postgres -h localhost -d taskconnect_test -v ON_ERROR_STOP=1 -f 01_esquema.sql`
3. Igual con `02_catalogos.sql`, `03_secuencias.sql`, `04_recontratacion.sql` y `05_correcciones.sql`, en ese orden.

## Backend contra esta base
Crear `Backend/.env.test` (no versionado) con DB_HOST=localhost, DB_DATABASE=taskconnect_test, DB_SSL=false,
un JWT_SECRET propio, PERMITIR_LOGIN_PRUEBA=true y VERIFICAR_DNS_CORREO=false.
Arrancar con: `node --env-file=.env.test src/server.js` (desde Backend/).

Los usuarios de prueba se crean por la API (POST /api/usuarios/registro), no con INSERT directos.