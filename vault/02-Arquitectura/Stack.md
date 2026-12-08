---
tags: [arquitectura]
---
# Stack

| Capa | Tecnología | Nota |
|---|---|---|
| Lenguaje backend | Java 21 (21.0.12, el instalado) | LTS, *virtual threads* |
| Framework | Spring Boot 4.2.0 + Maven 3.9 (wrapper) | La referencia usa 4.0.9; mismos starters |
| Modularidad | Spring Modulith 2.2.0 | [[ADR-0001 Monolito modular con Spring Modulith]] |
| Seguridad | Spring Security + jjwt 0.13 (access 15 min + refresh en cookie httpOnly, rotado por familia), rate limit con Caffeine. Google OAuth2 después del MVP | [[Roles y permisos]] |
| Tiempo real | WebSocket STOMP (`/ws`, broker simple en memoria) para chat y avisos | [[chat]] |
| Base de datos | PostgreSQL 17 + PostGIS (3.7.0 en la máquina local; `postgis/postgis:17-3.5` en Testcontainers) | [[ADR-0002 PostgreSQL con PostGIS]] |
| Migraciones | Flyway | |
| Contrato API | springdoc-openapi 3.2 → `openapi-typescript` + `openapi-fetch` | `npm run api:generar` |
| Respuestas y errores | `ApiResponse<T>` + `AppException` + `GlobalExceptionHandler` | [[Convenciones backend]] |
| Archivos | Disco local en desarrollo · AWS SDK v2 (S3/R2) en producción | `compartido/almacenamiento`, propiedad `app.almacenamiento.tipo` |
| Tests | JUnit 5 + Testcontainers (sin Docker: base local `turismomach_test`) + Awaitility para los listeners asíncronos | |
| Frontend | Next.js 16.5 (App Router, Cache Components) + React 19.3 + TypeScript + Tailwind 4.3 | [[Convenciones frontend]] |
| Datos y formularios (frontend) | TanStack Query, react-hook-form + zod 4, zustand (sesión), sonner, cva | |
| Tiempo real (frontend) | `@stomp/stompjs` 7.5 | |
| Mapas | MapLibre GL 6.21 + teselas de OpenStreetMap | Las teselas públicas de OSM son solo para desarrollo: elegir proveedor antes del lanzamiento |
| Correo | En desarrollo, al log; Resend en producción | Como la referencia |
| Desarrollo | Local: PostgreSQL 17 + PostGIS instalado (puerto 5432), u opcionalmente en Docker (`deploy/local/`), y archivos en disco. Guía: `INSTALACION.md` | [[ADR-0004 Desarrollo local sin Docker]], [[ADR-0014 Base de datos en Docker como opción de desarrollo]] |
| Producción | Docker + S3 / R2. Ya hay `backend/Dockerfile`, `frontend/Dockerfile` (Next standalone) y un entorno demo en Dokploy con MinIO | [[ADR-0013 Entorno demo para el cliente]], [[Despliegue demo]] |

## Decidido
- **Chat en tiempo real**: WebSocket (STOMP), decidido el 2026-12-07. Con varias réplicas habrá que pasar a un relay STOMP (RabbitMQ).
- **Moneda**: solo soles (PEN) en el MVP.

## Diferido (cuando haga falta)
Redis, Kafka/NATS, Meilisearch, ScyllaDB, Kubernetes, app móvil (Expo).
