---
tags: [adr]
estado: aceptada
fecha: 2026-12-07
---
# ADR-0004 Desarrollo local sin Docker

**Contexto.** El usuario quiere ver los cambios rápido en desarrollo, con todo corriendo directo en su máquina. Docker queda para producción.

**Decisión.**
- Desarrollo: PostgreSQL 17 + PostGIS instalado en Windows (localhost:5432, base `turismomach`), backend con `mvnw spring-boot:run` y frontend con `npm run dev`.
- Archivos en disco (`backend/almacenamiento-local/`), detrás de la misma interfaz que S3.
- Secretos de la máquina en `backend/config/application-dev.yml` (gitignored), como en la referencia.
- Se eliminó el `docker-compose` de servicios de desarrollo.
- Docker sigue haciendo falta solo para los tests de integración (Testcontainers) y para producción.

**Consecuencias.** Arranque inmediato y sin contenedores. A cambio, cada desarrollador instala PostgreSQL + PostGIS. Como el almacenamiento local no sirve en producción, `application-prod.yml` fija `tipo: s3`.

> Ampliada por [[ADR-0014 Base de datos en Docker como opción de desarrollo]]: la base también puede correr en Docker, como opción.
