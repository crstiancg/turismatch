# turismomach

Red social de turismo: viajeros encuentran anfitriones locales en lugares curados por los administradores. Fase actual: MVP.

## Memoria del proyecto: el vault de Obsidian

La memoria del proyecto vive en `vault/` (se abre como vault en Obsidian). Antes de tocar código:

1. Lee `vault/00-Inicio.md`.
2. Lee la nota del módulo afectado en `vault/03-Modulos/`: dice dónde está su código, sus tablas, endpoints, eventos y pendientes.
3. Ve directo a los archivos que indica la nota; no recorras todo el repositorio.

Después de cambiar un módulo:
- Actualiza su nota (rutas, tablas, endpoints, eventos, pendientes) y agrega una línea en `## Historial`.
- Agrega o completa la entrada del día en `vault/04-Bitacora/AAAA-MM-DD.md`.
- Si tomaste una decisión de arquitectura, crea un ADR en `vault/02-Arquitectura/Decisiones/` con `vault/Plantillas/ADR.md`.

## Stack

- Backend: Java 21, Spring Boot, Spring Modulith; paquete base `pe.turismomach` → `backend/`
- Frontend: Next.js (App Router, TypeScript) → `frontend/`
- Datos: PostgreSQL + PostGIS con migraciones Flyway; imágenes en almacenamiento compatible con S3 (MinIO en local)
- Desarrollo local: PostgreSQL 17 + PostGIS instalado (localhost:5432, base `turismomach`) u opcionalmente en Docker (`deploy/local/docker-compose.yml`, ADR-0014); backend y frontend siempre fuera de Docker; archivos en disco (`backend/almacenamiento-local/`). Secretos locales en `backend/config/application-dev.yml` (gitignored). Guía para desarrolladores: `INSTALACION.md`.
- Producción: Docker + S3. Entorno demo en Dokploy: `deploy/demo/` (ADR-0013).

## Comandos

```bash
cd backend && ./mvnw spring-boot:run                  # API en :8080 (Windows: .\mvnw.cmd)
cd backend && ./mvnw test                             # tests (los de integración usan Testcontainers: requieren Docker)
cd backend && ./mvnw test -Dtest=ModularityTests      # límites entre módulos (sin Docker)
cd frontend && npm run dev                            # app en :3000
cd frontend && npm run lint && npm run typecheck && npm test
cd frontend && npm run api:generar                    # tipos de la API desde el backend corriendo
```

Next.js 16 cambió mucho respecto a versiones anteriores: antes de escribir código de Next, consulta `frontend/node_modules/next/dist/docs/`.

## Skills y plugins del proyecto

Skills propias en `.claude/skills/`; úsalas según la tarea:
- `buenas-practicas-backend`: SOLID, código limpio, JPA, seguridad y tests en Java/Spring. **Antes de tocar `backend/`.**
- `buenas-practicas-frontend`: SOLID en React, Next 16, datos, formularios y accesibilidad. **Antes de tocar `frontend/`.**
- `diseno-turismomach`: identidad, tokens, tipografía, movimiento y textos. **Antes de diseñar cualquier pantalla.**
- `nuevo-modulo`: lista de punta a punta para construir un módulo o un paso de la hoja de ruta.

Plugins oficiales (`.claude/settings.json`): `frontend-design` (dirección visual), `feature-dev` (`/feature-dev`: funcionalidades grandes con exploración y arquitectura) y `pr-review-toolkit` (`/review-pr`: revisión con agentes de calidad, tests, errores silenciosos y diseño de tipos). Además, el plugin `design` del usuario: `design:design-critique`, `design:accessibility-review`, `design:ux-copy`, `design:design-system`.

## Proyecto de referencia

`D:\SIS_NAYRA_GLOBAL` (proyecto propio del usuario, **solo lectura**) es la base de la configuración y las convenciones. Ver `vault/02-Arquitectura/Convenciones backend.md`. `D:\CRM` pertenece a una empresa: no se lee ni se copia.

## Reglas

- Un módulo no usa las clases internas de otro: solo su API pública (paquete raíz del módulo) o sus eventos.
- Todo cambio de esquema va en una migración Flyway nueva; nunca se edita una migración ya aplicada.
- Sin secretos en el repositorio: la configuración llega por variables de entorno.
- Git lo gestiona el usuario: no ejecutar `git init` ni hacer commits sin que lo pida.
- Idioma del vault y de la documentación: español.
