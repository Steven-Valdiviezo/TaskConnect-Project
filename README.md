# TaskConnect

Plataforma web y móvil que conecta **Clientes** y **Freelancers** para la publicación de proyectos, el envío de propuestas, la generación de contratos digitales, la mensajería interna, los pagos simulados y un sistema de calificaciones y reputación. Incluye un panel de **Administrador** para la gestión y auditoría de la plataforma.

Proyecto académico desarrollado para las asignaturas de Ingeniería de Software I e Ingeniería de Software II, en la Universidad Técnica de Machala, Carrera de Tecnologías de la Información.

El repositorio es un monorepo con tres módulos: un cliente web en Angular, una aplicación móvil para Android en Ionic y Capacitor, y una API REST en Node.js y Express, con arquitectura hexagonal y PostgreSQL como base de datos.

- **Demo (frontend):** https://task-connect-project.vercel.app
- **Versión actual:** 1.3.1 (corrige accesos, contratos, pagos y auditoría)
- **App para Android:** https://github.com/Steven-Valdiviezo/TaskConnect-Project/releases/tag/v1.3.1

## Índice

- [Estructura del repositorio](#estructura-del-repositorio)
- [Versiones](#versiones)
- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Roles y funcionalidades](#roles-y-funcionalidades)
- [Aplicación móvil](#aplicación-móvil)
- [Reglas de negocio](#reglas-de-negocio)
- [Arquitectura del backend](#arquitectura-del-backend)
- [Base de datos](#base-de-datos)
- [API REST](#api-rest)
- [Autenticación y 2FA](#autenticación-y-2fa)
- [Validaciones](#validaciones)
- [Requisitos previos](#requisitos-previos)
- [Instalación y configuración local](#instalación-y-configuración-local)
- [Variables de entorno](#variables-de-entorno)
- [Ejecución en desarrollo](#ejecución-en-desarrollo)
- [Pruebas y verificación](#pruebas-y-verificación)
- [Despliegue](#despliegue)
- [Flujo de trabajo y colaboración](#flujo-de-trabajo-y-colaboración)
- [Hoja de ruta](#hoja-de-ruta)
- [Equipo](#equipo)

## Estructura del repositorio

- `/Frontend`: aplicación cliente web (Angular).
- `/Mobile`: aplicación móvil para Android (Ionic, Angular, Capacitor).
- `/Backend`: API REST y lógica de servidor (Node.js, Express, TypeORM).
- `/docs`: scripts de la base de datos de pruebas (`docs/bd-pruebas`) y evidencias de pruebas de la app móvil (`docs/evidencias/movil`).

## Versiones

| Versión | Descripción |
| --- | --- |
| 1.0 | Primera versión funcional: módulos de usuarios, proyectos, propuestas, contratos, pagos, mensajería, calificaciones y administración. Backend en capas (routes, controllers, services, repositories) con `pg`. |
| 1.0.9 | Versión estable sobre la que se realizó la auditoría de calidad (Ingeniería de Software II). Incluye las mejoras de validaciones, IVA, contraseñas y verificación de correos (ISO/IEC 25010) y el 2FA con Brevo. |
| 1.1 | El backend se reescribió con arquitectura hexagonal y TypeORM. La API REST y el frontend no cambiaron. Su auditoría de calidad está pendiente. |
| 1.1.1 | Limpieza del repositorio (dependencias y package.json de la raíz) y actualización de versiones sobre la arquitectura hexagonal. |
| 1.2.0 | Aplicación móvil para Android con las funciones de cliente y freelancer. La API agrega el enlace del 2FA para la app. La web no cambia. |
| 1.3.0 | El cliente puede contratar a otro freelancer después de cancelar un contrato (RF-021). Cambia la base de datos, la API, la web y la app. |
| 1.3.1 | Correcciones de la auditoría de calidad: acceso a pagos y propuestas ajenas, cuentas desactivadas, reglas de contratos y pagos, registro de auditoría y dependencias vulnerables. Versión vigente del código. |

## Tecnologías utilizadas

**Frontend**

- Angular (componentes standalone, signals, `provideZonelessChangeDetection`, control de flujo `@if` / `@for`, Reactive Forms)
- TypeScript
- Bootstrap 5.3
- Font Awesome
- Animate.css

**Aplicación móvil**

- Ionic 9 y Angular 22
- Capacitor 8 (Android 7.0 o superior)
- Almacenamiento seguro para la sesión y notificaciones locales

**Backend**

- Node.js y Express (módulos ESM)
- TypeORM sobre PostgreSQL (`pg`)
- JWT (`jsonwebtoken`) para la sesión
- `bcryptjs` para el hash de contraseñas
- Brevo (API REST de correo transaccional) para el segundo factor
- CORS y dotenv

**Base de datos**

- PostgreSQL, con una capa de funciones y triggers propia: comisión, transiciones de estado, cascadas, bloqueo de borrado físico de proyectos, auditoría y reputación.

**Despliegue**

- Frontend en Vercel, backend en Render y base de datos en Supabase. El APK de Android se publica en los Releases de GitHub.

## Roles y funcionalidades

Los roles Cliente y Freelancer están disponibles en la web y en la app de Android. El Administrador solo trabaja desde la web.

**Cliente**

- Registro e inicio de sesión con verificación por correo (2FA).
- Publicación, edición y cancelación de proyectos.
- Revisión de propuestas recibidas, con filtros por estado y perfil público del freelancer.
- Aceptación o rechazo de propuestas. Al aceptar se genera el contrato automáticamente.
- Gestión de contratos: marcar como completado o cancelar. Si lo cancela, puede contratar a otro freelancer para el mismo proyecto.
- Registro de pagos simulados, con comisión de plataforma e IVA.
- Mensajería interna con los freelancers con los que tiene contrato activo.
- Calificación del freelancer al finalizar el contrato.

**Freelancer**

- Registro e inicio de sesión con verificación por correo (2FA).
- Perfil profesional: profesión, descripción y años de experiencia.
- Búsqueda y filtrado de proyectos abiertos por categoría y presupuesto.
- Envío, retiro y seguimiento de propuestas.
- Gestión de contratos activos.
- Consulta de pagos e ingresos.
- Mensajería interna con sus clientes.
- Reputación pública a partir de las calificaciones recibidas.

**Administrador**

- Listado de usuarios y activación o desactivación de cuentas.
- Gestión de catálogos: categorías, profesiones y métodos de pago.
- Estadísticas generales de la plataforma.
- Consulta del registro de auditoría (accesos, usuarios, proyectos, propuestas, contratos y pagos, con el usuario que hizo cada operación).

**Visitante**

- Landing pública con estadísticas generales (conteos agregados, sin datos sensibles).

## Aplicación móvil

La app de Android ofrece las funciones de cliente y freelancer de la web, con la misma apariencia y los colores de cada rol. Consume únicamente la API REST de Render; nunca se conecta directamente a la base de datos.

- **Cuenta:** registro, login con 2FA, cuentas guardadas en el celular para cambiar de una a otra sin volver a verificar el correo, y perfil editable.
- **Cliente:** dashboard, publicar y cancelar proyectos, propuestas recibidas, contratos, pagos simulados y calificaciones.
- **Freelancer:** dashboard con proyectos recomendados, búsqueda con filtros, propuestas, contratos y pagos recibidos.
- **Mensajería:** chat por contrato, contador de mensajes no leídos y notificación local (sin el contenido del mensaje), además de una campana con avisos según el rol.
- **Seguridad:** el JWT se guarda en el almacenamiento seguro del sistema y no en texto plano. En producción solo se usa HTTPS. La autorización la verifica siempre el backend; la app solo oculta lo que no corresponde al rol.
- **Render dormido:** al abrir, la app espera a que el backend despierte y muestra un aviso con la opción de reintentar.

**Instalación:** descargar `TaskConnect-1.3.1.apk` desde el [Release v1.3.1](https://github.com/Steven-Valdiviezo/TaskConnect-Project/releases/tag/v1.3.1), permitir la instalación desde esa fuente y, si Play Protect lo advierte, elegir "Instalar de todos modos" (la app no se distribuye por Google Play). El Release incluye el hash SHA-256 del archivo.

## Reglas de negocio

- **Registro público:** solo permite los roles `cliente` y `freelancer`. El administrador se crea directamente en la base de datos.
- **Proyecto:** estados `abierto`, `ejecucion`, `finalizado` y `cancelado`. Tiene una fecha de entrega opcional que no puede ser pasada. Solo se edita mientras está abierto. No se permite el borrado físico (lo impide un trigger), por eso se cancela.
- **Propuesta:** estados `pendiente`, `aceptada`, `rechazada` y `cancelada`. Un freelancer solo puede tener una propuesta por proyecto. El monto propuesto no puede superar el presupuesto, y no se puede postular al propio proyecto. Retirar una propuesta la elimina, y solo se permite si está pendiente o rechazada. Después de retirarla se puede volver a postular mientras el proyecto siga abierto. Solo el cliente dueño del proyecto ve sus propuestas.
- **Contrato:** lo genera el cliente dueño del proyecto al aceptar una propuesta pendiente. Estados `activo`, `completado` y `cancelado`. Al crearlo, el proyecto pasa a `ejecucion`, la propuesta queda `aceptada` y las demás pendientes se rechazan. Al completarlo, el proyecto pasa a `finalizado`. Un contrato completado no se puede cancelar ni completar otra vez, y tampoco se cancela si su pago ya fue confirmado. Al cancelarlo, el proyecto vuelve a `abierto`, la propuesta queda `cancelada` y el cliente puede contratar a otro freelancer; el del contrato cancelado no puede volver a postular. Un proyecto tiene como máximo un contrato vigente, sin contar los cancelados. 
- **Pago:** lo registra el cliente. La comisión de la plataforma es del 10 %, calculada por un trigger y mostrada como 5 % a cargo de cada parte. El IVA de Ecuador (15 %) se lee de la tabla `configuracion` y se aplica sobre el monto total del servicio. El monto cubre al menos lo acordado y no puede superar el presupuesto del proyecto. No se registran ni se confirman pagos de contratos cancelados. Solo las partes del contrato y el administrador pueden consultarlo. Estados `pendiente` y `pagado`.
- **Mensajería:** solo entre usuarios que tienen un contrato activo entre sí, con indicador de mensaje leído.
- **Calificaciones:** a nivel de API son unidireccionales (cliente hacia freelancer); el esquema de BD admite ambos sentidos. Solo sobre contratos completados y una por contrato. Puntuación de 1 a 5 y comentario opcional de hasta 500 caracteres. La reputación se obtiene con la función `fn_calcular_reputacion`.
- **Freelancer inactivo:** no se puede aceptar su propuesta ni completar su contrato.
- **Cuentas:** el administrador las desactiva o reactiva. Una cuenta desactivada pierde el acceso de inmediato, aunque tenga una sesión abierta. No puede desactivar su propia cuenta. No hay bloqueo automático por intentos fallidos.
- **Catálogos:** una categoría, profesión o método de pago en uso no se puede eliminar.

## Arquitectura del backend

Desde la versión 1.1 el backend sigue una **arquitectura hexagonal (puertos y adaptadores)**, de modo que la lógica de negocio no depende de Express ni de la base de datos.

| Capa | Responsabilidad |
| --- | --- |
| Dominio | Entidades y reglas puras, puertos (interfaces de repositorio) y especificaciones como `ProyectoSpecification`. No depende de ningún framework. |
| Aplicación | Casos de uso con sus DTOs y validaciones. Orquestan el dominio mediante los puertos. |
| Infraestructura | Adaptadores de salida: schemas de TypeORM de las 15 tablas, repositorios TypeORM que implementan los puertos, envío de correo (Brevo), JWT y hash de contraseñas. |
| Presentación | Adaptadores de entrada: controllers, rutas y middlewares de Express (autenticación, roles y manejo de errores). |
| Composición | El container conecta casos de uso con adaptadores concretos. `src/server.js` arranca el servidor. |

Puntos a tener en cuenta:

- Los errores de negocio llevan un `status` HTTP. Los `RAISE EXCEPTION` de PostgreSQL se traducen a 400. Las violaciones UNIQUE se traducen a 409. Las de FK, a 409 al eliminar y a 400 al crear o editar.
- Se configuró el parser de `NUMERIC` (tipo 1700) para que los montos lleguen como número y no como texto.
- Para cambiar de base de datos o de proveedor de correo basta con escribir un adaptador nuevo que cumpla el puerto, sin tocar los casos de uso.

```text
Backend/
└── src/
    ├── application/          # Lógica de aplicación y casos de uso
    │   ├── dtos/             # Objetos de transferencia de datos (entrada/salida)
    │   ├── errors/           # Excepciones personalizadas de la aplicación
    │   ├── use-cases/        # Separación CQRS de la lógica de negocio
    │   │   ├── commands/     # Operaciones de escritura (crear, actualizar, eliminar)
    │   │   └── queries/      # Operaciones de lectura (listar, obtener, estadísticas)
    │   ├── utils/            # Utilidades de sesión y tokens
    │   └── validations/      # Reglas de validación de datos
    ├── domain/               # Núcleo del negocio (independiente de frameworks)
    │   ├── ports/            # Interfaces de repositorios y servicios externos
    │   └── specifications/   # Reglas de negocio reutilizables para consultas
    ├── infrastructure/       # Implementaciones técnicas y herramientas externas
    │   ├── database/         # Configuración de conexión (DataSource)
    │   ├── dns/              # Verificación de dominios de correo
    │   ├── mail/             # Envío de correos (Brevo)
    │   ├── orm/              # Entidades/esquemas y transformadores de TypeORM
    │   ├── repositories/     # Implementación de puertos con TypeORM
    │   └── security/         # Encriptación (bcrypt) y generación de JWT
    ├── main/                 # Punto de entrada, configuración e inyección de dependencias
    └── presentation/         # Capa de exposición HTTP (API REST)
        ├── controllers/      # Controladores de los endpoints
        └── middlewares/      # Autenticación, manejo de errores y defaults
```

## Base de datos

El modelo tiene 15 tablas: `usuario`, `profesion`, `freelancer`, `cliente`, `categoria`, `proyecto`, `propuesta`, `contrato`, `metodo_pago`, `pago`, `mensaje`, `calificacion`, `auditoria`, `token_2fa` y `configuracion`. El motor es PostgreSQL 17 (Supabase).

El archivo `taskconnect_schema_v1_1.sql` contiene el esquema de la versión 1.1 (tablas, restricciones, funciones y triggers) exportado de la base de datos real, sin datos. Para recrearla hay que ejecutarlo sobre una base vacía y luego aplicar, en orden, `docs/bd-pruebas/04_recontratacion.sql` (versión 1.3.0) y `docs/bd-pruebas/05_correcciones.sql` (versión 1.3.1). Después hay que cargar los catálogos (categorías, profesiones, métodos de pago) y la fila `tarifa_iva` en `configuracion`.

Para las pruebas de la app móvil se usa una base local, `taskconnect_test`, que se arma con los scripts de `docs/bd-pruebas` (esquema, catálogos, secuencias y cambios de las versiones 1.3.0 y 1.3.1). Tiene el mismo esquema que producción, pero solo con catálogos y sin usuarios reales. El procedimiento está en `docs/bd-pruebas/README.md`.

Triggers principales:

- Comisión del 10 % y cálculo del IVA (tarifa leída de `configuracion`) antes de insertar un pago.
- Validación de que el proyecto esté abierto antes de crear un contrato o una propuesta.
- Al crear un contrato: proyecto a `ejecucion`, propuesta aceptada y las demás rechazadas.
- Al completar un contrato: proyecto a `finalizado`. Al cancelarlo, el proyecto vuelve a `abierto` y su propuesta pasa a `cancelada`.
- Máquina de estados del contrato: solo se permiten `activo → completado`, `activo → cancelado` y `completado → activo`.
- Inmutabilidad: las calificaciones no se editan ni se borran. Los mensajes no se editan ni se borran (solo cambian de no leído a leído). Los contratos, proyectos y usuarios no se eliminan físicamente. Una propuesta solo se elimina si está pendiente o rechazada.
- Un usuario no puede cambiar de rol. Los perfiles cliente y freelancer solo se crean para usuarios activos con el rol correspondiente.
- No se permite el auto-contrato ni la auto-postulación.
- Solo hay mensajería entre usuarios con contrato activo, y solo se califican contratos completados.
- Auditoría de `usuario`, `proyecto`, `propuesta`, `contrato`, `pago`, `token_2fa` y `configuracion`, con datos anteriores y nuevos en JSONB y el usuario responsable. No guarda contraseñas ni tokens.
- El nombre del usuario se guarda en mayúsculas.

## API REST

Las rutas protegidas requieren el encabezado `Authorization: Bearer <JWT>`. El payload del token incluye `id_usuario`, `nombre`, `rol` y, según el rol, `id_cliente` o `id_freelancer`.

| Módulo | Rutas |
| --- | --- |
| `/api/usuarios` | `POST /registro`, `POST /login` (acepta `origen: 'movil'`), `POST /login/verificar-2fa`, `GET /abrir-app` (página puente del 2FA de la app), `POST /login-prueba` (solo desarrollo), `GET /perfil`, `PUT /perfil`, `GET /freelancer/:id` (público), `GET /freelancer/:id/contacto` (cliente con contrato previo) |
| `/api/proyectos` | `GET /` (filtros `id_categoria`, `presupuesto_min`, `presupuesto_max`), `GET /mios`, `GET /:id`, `POST /`, `PUT /:id`, `PATCH /:id/cancelar`, `DELETE /:id` (administrador) |
| `/api/propuestas` | `GET /mias/recibidas` (cliente), `GET /mias/enviadas` (freelancer), `GET /proyecto/:idProyecto`, `POST /`, `PATCH /:id/rechazar`, `DELETE /:id` |
| `/api/contratos` | `POST /aceptar/:idPropuesta`, `GET /mios`, `PATCH /:id/completar`, `PATCH /:id/cancelar` |
| `/api/pagos` | `POST /`, `PATCH /:id/marcar-pagado`, `GET /contrato/:idContrato` |
| `/api/mensajes` | `GET /no-leidos`, `POST /`, `GET /conversacion/:idUsuario`, `PATCH /:id/leido` |
| `/api/calificaciones` | `POST /`, `GET /mias/emitidas`, `GET /usuario/:idUsuario`, `GET /reputacion/:idFreelancer` |
| `/api` (catálogos) | `GET /categorias`, `GET /profesiones`, `GET /metodos-pago`, `GET /configuracion` (tarifa del IVA). Altas, cambios y bajas solo para administrador |
| `/api/admin` | `GET /usuarios`, `PATCH /usuarios/:id/desactivar`, `PATCH /usuarios/:id/reactivar`, `GET /auditoria`, `GET /estadisticas` |
| `/api/estadisticas` | `GET /` (público) |

## Autenticación y 2FA

La sesión se maneja con un JWT. Como segundo factor se usa un enlace de verificación (magic link) que el backend envía por correo con la API de Brevo.

**En la web:**

1. `POST /api/usuarios/login` valida correo y contraseña, genera un token aleatorio, guarda solo su hash SHA-256 en `token_2fa` (de un solo uso, con vencimiento) y envía el enlace por correo.
2. El usuario abre `FRONTEND_URL/login/verificar-correo?token=...`.
3. La página de Angular llama a `POST /api/usuarios/login/verificar-2fa` con el token. El backend lo consume y devuelve el JWT de sesión.

El JWT se guarda en `localStorage` en el frontend web.

**En la app de Android:**

1. La app llama a `POST /api/usuarios/login` con `origen: 'movil'`. El backend genera el token igual que en la web, pero el enlace del correo apunta a `API_PUBLIC_URL/api/usuarios/abrir-app?token=...`.
2. Esa página puente, servida por el backend sin guardarse en caché, abre la app con el esquema propio `taskconnect://login?token=...`. Se usa una página intermedia porque los clientes de correo eliminan los enlaces que no son `https`.
3. La app recibe el token y llama a `POST /api/usuarios/login/verificar-2fa`. El JWT se guarda en el almacenamiento seguro del celular.

El token es de un solo uso, vence a los pocos minutos y en la base solo queda su hash, de modo que interceptar el enlace después de usarlo no sirve. El administrador no puede iniciar sesión en la app.

En la versión 1.0 el segundo factor se hacía con Firebase Authentication. Se reemplazó por Brevo para evitar los límites del plan gratuito y mantener toda la lógica en el backend.

Para desarrollo existe `POST /api/usuarios/login-prueba`, que omite el 2FA. Solo funciona si `PERMITIR_LOGIN_PRUEBA=true` y debe desactivarse en producción. La compilación de producción de la app no muestra esta opción.

## Validaciones

Las mismas reglas se aplican en el frontend web, en la app móvil y en el backend, para que no se puedan evitar llamando a la API directamente.

- **Nombre:** exactamente 2 nombres y 2 apellidos para clientes y freelancers, solo letras. El administrador tiene nombre libre.
- **Correo:** formato válido, rechazo de dominios de prueba, desechables y errores de tipeo frecuentes, y consulta DNS (registro MX) para comprobar que el dominio recibe correo.
- **Teléfono:** opcional, con formato de Ecuador.
- **Contraseña:** de 8 a 64 caracteres, con mayúscula, minúscula, número y carácter especial. Sin espacios, sin secuencias (`123`, `abc`), sin repeticiones (`aaa`), sin palabras comunes y sin contener el nombre ni el correo. La web y la app muestran cada requisito como un indicador y una barra de fortaleza.
- **Proyecto:** título de 5 a 150 caracteres, descripción de 20 a 2000, presupuesto positivo con máximo 2 decimales y tope de 1.000.000.
- **Propuesta:** mensaje de 20 a 1000 caracteres y monto positivo que no supere el presupuesto.
- **Mensaje:** de 1 a 1000 caracteres.
- **Calificación:** entero de 1 a 5 y comentario de hasta 500 caracteres.

La política de contraseñas se documentó tomando como referencia NIST, OWASP e ISO/IEC 27001. Los requisitos de calidad siguen la norma ISO/IEC 25010.

## Requisitos previos

- [Node.js](https://nodejs.org/) 24.15 o superior (la app móvil no compila con versiones anteriores).
- Angular CLI global: `npm install -g @angular/cli`.
- Una instancia de PostgreSQL (local o Supabase).
- Una cuenta de [Brevo](https://www.brevo.com/) con una API key y un remitente verificado.
- Para la app móvil: JDK 21, Android SDK con `adb`, y un celular Android con la depuración USB activada.

## Instalación y configuración local

### 1. Clonar el repositorio

```bash
git clone https://github.com/Steven-Valdiviezo/TaskConnect-Project.git
cd TaskConnect-Project
```

### 2. Levantar el backend

```bash
cd Backend
npm install
```

Crea un archivo `.env` en `Backend` (ver [Variables de entorno](#variables-de-entorno)). Está ignorado por Git: **nunca lo subas al repositorio.**

### 3. Levantar el frontend

En otra terminal:

```bash
cd Frontend
npm install
```

Configura la URL de la API (`apiUrl`) en `src/environments/environment.ts` y `environment.prod.ts`.

### 4. Preparar la app móvil

```bash
cd Mobile
npm install
```

La URL de la API está en `src/environments/environment.ts` (desarrollo, `http://localhost:3000/api`) y `environment.prod.ts` (Render). Las claves de firma de producción (`*.jks` y `android/keystore.properties`) están ignoradas por Git: **nunca las subas al repositorio.**

## Variables de entorno

Ejemplo de `Backend/.env`:

```
# Servidor
PORT=3000

# Base de datos
DB_USER=postgres
DB_HOST=localhost
DB_DATABASE=taskconnect
DB_PASSWORD=tu_password
DB_PORT=5432
# DB_SSL=true   # activar si la conexión a Supabase lo requiere

# JWT
JWT_SECRET=una_clave_secreta_larga_y_dificil_de_adivinar
JWT_EXPIRES_IN=1d

# 2FA con Brevo
BREVO_API_KEY=xkeysib-...
BREVO_SENDER_EMAIL=tu_correo_verificado@ejemplo.com
BREVO_SENDER_NAME=TaskConnect
FRONTEND_URL=http://localhost:4200   # en producción: URL de Vercel
API_PUBLIC_URL=http://localhost:3000   # en producción: URL de Render (enlace del 2FA en la app)
MAGIC_LINK_EXPIRES_MIN=10

# Opcionales
PERMITIR_LOGIN_PRUEBA=true    # solo desarrollo: habilita /login-prueba (sin 2FA)
VERIFICAR_DNS_CORREO=true     # false para desarrollar sin internet
```

En producción, los datos de conexión corresponden a los que entrega Supabase, y `PERMITIR_LOGIN_PRUEBA` debe quedar en `false` o eliminarse.

## Ejecución en desarrollo

Mantén los servicios corriendo en terminales separadas.

**Backend:**

```bash
cd Backend
npm run dev    # con nodemon; o npm start
```

El servidor arranca desde `src/server.js` y escucha en el puerto definido por `PORT` (3000 por defecto).

**Frontend:**

```bash
cd Frontend
ng serve
```

La aplicación queda disponible en `http://localhost:4200/`.

**Aplicación móvil** (celular conectado por USB, con la depuración activada y el backend local encendido):

```bash
cd Mobile
npm run build:dev
npx cap sync android
cd android
./gradlew assembleDebug        # en Windows: .\gradlew.bat assembleDebug
adb reverse tcp:3000 tcp:3000  # el celular llega al backend local por el cable
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

En desarrollo la app solo permite tráfico sin cifrar hacia `localhost`.

## Pruebas y verificación

Durante la migración a la arquitectura hexagonal se escribieron scripts de comprobación en `Backend/scripts` que validan cada capa por separado:

- `comprobar-typeorm.js`: los 15 schemas de TypeORM contra la base de datos.
- `comprobar-dominio.js`: puertos y especificaciones del dominio.
- `comprobar-repos-a.js` y `comprobar-repos-b.js`: repositorios TypeORM.
- `comprobar-casos-a.js` a `comprobar-casos-d.js`: casos de uso con repositorios falsos en memoria.
- `comprobar-presentacion.js`: controllers, rutas y middlewares.
- `flujo-completo.js`: recorrido de punta a punta de 60 pasos contra la API en ejecución (proyecto, propuesta, contrato, mensajes, pago, calificación, rechazo, retiro, cancelación y auditoría).

Las respuestas de la API nueva se compararon con las de la versión 1.0.9 y no hubo diferencias.

El script `flujo-completo.js` deja proyectos de prueba. Como no se pueden borrar físicamente, se cancelan por la API.

**Aplicación móvil:** se probó por fases en un celular físico (Redmi Note 9 Pro, Android 10) contra el backend local y la base `taskconnect_test`. Cada fase tiene su ficha con capturas, resultado obtenido y commit evaluado en `docs/evidencias/movil/fase-0` a `fase-7`. Las reglas de autorización también se verificaron llamando a la API directamente, sin pasar por la app. Contra producción solo se hicieron pruebas de humo de solo lectura (login con 2FA y navegación).

## Despliegue

| Componente | Servicio |
| --- | --- |
| Base de datos (PostgreSQL) | [Supabase](https://supabase.com/) |
| Backend (Node/Express) | [Render](https://render.com/) |
| Frontend (Angular) | [Vercel](https://vercel.com/) |
| App de Android (APK) | [Releases de GitHub](https://github.com/Steven-Valdiviezo/TaskConnect-Project/releases) |

**Limitaciones del plan gratuito:**

- Render "duerme" el backend tras un período de inactividad y la primera petición puede tardar bastante.
- Supabase pausa la base de datos por inactividad prolongada.

**Antes de una demo en vivo**, conviene despertar ambos servicios (abrir la URL del backend y entrar al panel de Supabase).

Al desplegar:

- Configura en Render las variables de entorno de producción, con los datos reales de Supabase y de Brevo.
- Define `FRONTEND_URL` con el dominio de Vercel, porque el enlace del 2FA de la web se arma con ese valor.
- Define `API_PUBLIC_URL` con la URL de Render, porque el enlace del 2FA de la app se arma con ese valor.
- El CORS del backend permite `http://localhost:4200` y `FRONTEND_URL`. La app no necesita entrada de CORS, porque sus peticiones salen por la red nativa de Android.

**APK de producción:** se compila con `npm run build` (usa `environment.prod.ts`), `npx cap sync android` y `gradlew assembleRelease`, y se firma con un keystore que se guarda fuera del repositorio. Las versiones siguientes deben firmarse con el mismo keystore para que se puedan instalar encima de la anterior. El APK no se versiona: se adjunta al Release del tag correspondiente junto con su hash SHA-256.

## Flujo de trabajo y colaboración

1. **No hagas commits directos a `main`.** La rama principal es solo para código estable.
2. Crea una rama para cada funcionalidad o corrección: `git checkout -b feature/nombre-de-la-tarea`.
3. Haz tus cambios y commits: `git add .` y `git commit -m "feat: ..."`.
4. Sube la rama: `git push origin feature/nombre-de-la-tarea`.
5. Abre un **Pull Request** para revisión. Una vez aceptado, vuelve a `main` y actualiza: `git checkout main` y `git pull origin main`.
6. Al cerrar una versión, actualiza `"version"` en los `package.json` de Backend, Frontend y Mobile (y `versionName` y `versionCode` en `Mobile/android/app/build.gradle`), y crea el tag sobre `main`.

## Hoja de ruta

- **Auditoría de calidad de la versión 1.1** (arquitectura hexagonal), pendiente.
- Paginación del listado de proyectos.
- Pasarela de pago real, que sustituiría la simulación actual.
- Notificaciones push en tiempo real.

## Equipo

- Johan Andrés Villamar Brito
- Ernesto Jahir Maldonado Gómez
- Juan Francisco Sandoval Salazar
- Steven Paul Valdiviezo Suquilanda

Docentes responsables: Ing. Sist. Molina Rios Jimmy Rolando, Phd / Ing. John Patricio Orellana Preciado / Ing. Milton Rafael Valarezo Pardo

Universidad Técnica de Machala, Carrera de Tecnologías de la Información, 2026.