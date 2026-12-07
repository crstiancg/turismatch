---
tags: [arquitectura, backend]
estado: aceptada
---
# Convenciones backend

Base tomada del proyecto propio del usuario **SIS_NAYRA_GLOBAL** (`D:\SIS_NAYRA_GLOBAL\backend`, solo lectura), adaptada a una red social pública y a Spring Modulith. El proyecto de la empresa (`D:\CRM`) **no se usa**.

## Plataforma (igual que la referencia)
- Java 21 · **Spring Boot 4.2.x** (la referencia usa 4.0.9) · **Maven con wrapper** (`mvnw.cmd` en Windows)
- Starters de Boot 4 con los nombres nuevos: `spring-boot-starter-webmvc` (no `-web`) y tests separados por capacidad (`spring-boot-starter-webmvc-test`, `-data-jpa-test`, `-security-test`…)
- Lombok como *annotation processor* explícito en `maven-compiler-plugin`
- JPA + PostgreSQL · Flyway es dueño del esquema (`ddl-auto: validate` en dev, `none` en prod)

## Paquetes

La referencia organiza todo en `modules/<módulo>/` con capas. Aquí se mantienen **las mismas capas**, pero los módulos van directo bajo el paquete raíz para que Spring Modulith los detecte:

```
pe.turismomach
├── TurismomachApplication.java
├── compartido/                 módulo abierto: BaseEntity, ApiResponse, PageResponse,
│                               AppException, GlobalExceptionHandler, validaciones, utilidades
├── config/                     seguridad (JWT, rate limit, CORS), OpenAPI, caché, correo
└── <modulo>/                   p. ej. lugares/
    ├── LugaresApi.java         ← API pública: lo único que otros módulos pueden llamar
    ├── LugarPublicado.java     ← eventos publicados
    ├── api/                    controllers REST
    ├── application/            servicios y casos de uso
    ├── domain/                 entidades JPA y reglas
    ├── dto/                    contrato con el frontend (records)
    └── infrastructure/         repositorios, consultas SQL, adaptadores
```

- Para Modulith, el paquete raíz del módulo es su API pública y los subpaquetes son internos. Así las capas de la referencia quedan privadas sin cambiar su forma.
- Las entidades nunca salen en la firma de un controller: siempre se mapean a DTO.
- Los listados no hacen una consulta por fila (evitar N+1).

## Contrato OpenAPI
- **Todo campo de un record DTO es obligatorio en el contrato, salvo que lleve `@Nullable`** (`org.jspecify.annotations.Nullable`). Lo aplica `config/openapi/CamposObligatoriosEnContrato`. Así el cliente TypeScript generado no obliga a comprobar `undefined` en campos que siempre llegan.
- Tras cambiar un DTO o un endpoint: `npm run api:generar` en el frontend, con el backend corriendo.

## Respuestas y errores (igual que la referencia)
- Toda respuesta va envuelta en `ApiResponse<T>(success, @Nullable message, @Nullable data)`; las páginas usan `PageResponse<T>`.
- Errores de negocio: `AppException` con fábricas (`badRequest`, `notFound`, `conflict`…).
- `GlobalExceptionHandler` traduce validación, bloqueo optimista, autenticación, acceso denegado y tamaño de subida a `ApiResponse.error`.

## Configuración (igual que la referencia)
- `application.yml` (común, elige el perfil con `SPRING_PROFILES_ACTIVE`, por defecto `dev`) + `application-dev.yml` + `application-prod.yml`
- Todo lo sensible por variables de entorno, documentado en `backend/.env.example`
- Hikari: tope de 20 conexiones, `minimum-idle` bajo, `leak-detection-threshold` en dev
- Propiedades tipadas con `@ConfigurationProperties` + records (`JwtProperties`, `RateLimitProperties`, `MailProperties`)

## Seguridad (igual que la referencia)
- JWT con jjwt 0.12: access token de 15 min en `Authorization: Bearer`; refresh de 7 días en **cookie httpOnly** (path `/api/auth`), rotado en cada uso y con **detección de reuso** (si un token revocado reaparece, se revocan todas las sesiones)
- Lista **explícita** de rutas públicas (nunca `/api/auth/**` entero)
- `RateLimitFilter` por IP con Caffeine, dentro de la cadena de seguridad (para que el 429 lleve CORS)
- Bloqueo tras 5 intentos fallidos durante 15 min; "olvidé mi contraseña" no revela si la cuenta existe
- `@StrongPassword`: 10–72 caracteres, letra y número, sin contraseñas comunes
- Cabeceras: HSTS, `X-Frame-Options: DENY`, `Referrer-Policy`
- Cambiar o restablecer la contraseña revoca las sesiones

## Roles y permisos (igual que la referencia, simplificado)
- `PermisosEfectivos` es la **única fuente de verdad** de lo que puede hacer una cuenta. La usan la seguridad (authorities) y la respuesta `/me` al frontend.
- Authorities = `ROLE_<rol>` + permisos efectivos. Endpoints con `@PreAuthorize("hasAuthority('lugar:gestionar')")`.
- MVP: permisos de los roles. Más adelante, ajustes por cuenta (GRANT/DENY, el DENY gana), como en la referencia.
- El primer ADMIN se crea al arrancar desde variables de entorno (como la "cuenta de rescate" de la referencia).

## Lo que cambia respecto a la referencia, y por qué

| Referencia | turismomach | Motivo |
|---|---|---|
| Tests contra la base de desarrollo con rollback | **Testcontainers** (Postgres+PostGIS desechable) | La referencia ya sufrió datos de prueba que sobrevivían al rollback (auditoría en `REQUIRES_NEW`) |
| Archivos en disco y volúmenes Docker (`/app/public`) | **S3 / R2 en producción**; disco local solo en desarrollo, detrás de la misma interfaz `AlmacenamientoArchivos` | En la referencia se perdieron archivos al faltar un volumen. Una red social con fotos necesita CDN y escalar en horizontal |
| Hora fija de Lima (`LocalDateTime`) | **UTC** (`Instant` / `timestamptz`), mostrada en la zona del lugar | Usuarios de todo el mundo y lugares en varias regiones |
| Login por *username* | Login por **correo** (y Google) | Red social pública: no hay un admin que cree las cuentas |
| `modules/<x>` sin límites verificados | Spring Modulith + `ModularityTests` | Que los límites entre módulos los verifique un test |
| Frontend React + Vite | **Next.js** | SEO de las páginas públicas de lugares y ofertas |

## Archivos
- Los módulos usan solo la interfaz `AlmacenamientoArchivos`: `guardarPublico` devuelve una **clave**, y en la base se guarda la clave, nunca la URL.
- `app.almacenamiento.tipo`: `local` (desarrollo: `./almacenamiento-local`, servido en `/archivos/**`) o `s3` (producción, obligatorio en `application-prod.yml`).
- Las claves se generan con UUID (`ClavesDeArchivo`); nunca se usa el nombre que manda el usuario.

## Configuración local
- `backend/config/application-dev.yml` (gitignored, mismo mecanismo que la referencia): contraseña del Postgres local y secreto JWT de la máquina.

## Tests
- `ModularityTests`: verifica los límites entre módulos. No necesita Docker.
- Tests de integración: `@SpringBootTest` + `@Import(TestcontainersConfiguration.class)`, que levanta PostGIS en un contenedor y conecta el datasource con `@ServiceConnection`.
- MockMvc se arma a mano (`MockMvcBuilders.webAppContextSetup(ctx).apply(springSecurity())`), así no dependemos del paquete de autoconfiguración de Boot 4.
- La imagen de PostGIS se define una sola vez: propiedad `postgis.image` en el `pom.xml` (y la misma en `infra/docker-compose.yml`).

## Lo que no se trae (por ahora)
Candado de dispositivo y el módulo `sessions`, respaldos con `pg_dump`, Excel (POI), PDF, reportes con caché, WebSocket (vuelve con [[chat]]) y auditoría (vuelve con [[moderacion]]).
