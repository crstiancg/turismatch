---
tags: [adr]
estado: aceptada
fecha: 2026-12-08
---
# ADR-0014 Base de datos en Docker como opción de desarrollo

**Contexto.** El usuario pidió un manual de instalación para otros desarrolladores, "ya sea con Docker o sin Docker". [[ADR-0004 Desarrollo local sin Docker]] dejó todo instalado en la máquina. Para alguien nuevo, el paso más difícil es instalar PostGIS, sobre todo en Windows.

**Decisión.**
- Se mantiene la opción sin Docker de ADR-0004 como principal.
- Se agrega una **opción con Docker solo para la base**: `deploy/local/docker-compose.yml`.
  - Solo levanta PostGIS 17-3.5: base `turismomach`, usuario `postgres` y contraseña `postgres`.
  - Escucha únicamente en `127.0.0.1`, y el puerto se cambia con `DB_PORT`.
- El backend y el frontend siguen corriendo fuera de Docker en las dos opciones, para tener recarga en caliente y depurar desde el editor.
- La guía completa es `INSTALACION.md`, en la raíz del repositorio. El README la resume.

**Consecuencias.**
- Quien tiene Docker arranca sin instalar PostgreSQL. Además, sus tests de integración usan Testcontainers, así que no necesita la base `turismomach_test`.
- Hay dos formas de tener la base. La configuración del backend es la misma (`backend/config/application-dev.yml`); solo cambia la contraseña.
- La imagen `postgis/postgis` es la misma que usan Testcontainers (`postgis.image` del pom) y el entorno demo.
