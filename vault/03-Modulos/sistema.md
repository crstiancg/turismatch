---
modulo: sistema
estado: por probar
depende_de: [compartido, identidad, lugares, anfitriones, ofertas, solicitudes, chat, resenas, moderacion]
tags: [modulo]
---
# sistema

## Propósito
- "Hola mundo" de punta a punta del paso 0, y chequeo después de cada despliegue: confirma que la API, la base de datos (con PostGIS) y el almacenamiento S3 responden.
- Tablero del admin (paso 7): cifras de todos los módulos y el registro de auditoría.

## API (endpoints)
- `GET /api/sistema/estado` (**público**) → `ApiResponse<EstadoSistemaResponse>` con `aplicacion`, `version`, `perfil`, `hora`, `baseDatos{disponible,detalle}` y `almacenamiento{disponible,detalle}`. El detalle del almacenamiento dice dónde se guardan los archivos (`Disco local · …` o `S3 · bucket …`).

- Admin (`hasRole('ADMIN')`):
  - `GET /api/admin/resumen` → `ResumenAdmin`: cuentas, viajeros, anfitriones, admins, verificacionesPendientes, lugaresPublicados, ofertasProximas, solicitudesPorEstado, conversaciones, resenas, reportesPendientes
  - `GET /api/admin/auditoria?pagina&tamano` → acciones del equipo, las más recientes primero, con el actor resuelto

## Dónde está el código
- `backend/src/main/java/pe/turismomach/sistema/`
  - `api/SistemaController`, `api/AdminSistemaController`
  - `application/ResumenAdminService`: solo lee las APIs públicas de cada módulo (`contar…`); no toca tablas ajenas
  - `application/EstadoSistemaService`: nunca lanza excepción; un componente caído sale como `disponible: false`
  - `dto/EstadoSistemaResponse`, `dto/ResumenAdmin`, `dto/EntradaAuditoria`
- La lectura de la auditoría está en `compartido/auditoria/Auditoria` (`recientes`, `total`)
  - `infrastructure/BaseDatosInfo`: `server_version` + `postgis_lib_version()` vía `JdbcTemplate`
- Tests: `backend/src/test/java/pe/turismomach/sistema/EstadoSistemaTest` (contexto completo + Testcontainers); el tablero se prueba en `moderacion/ResenasYModeracionTest`
- Frontend: ver la sección Frontend

## Frontend
- `features/admin/tablero.tsx` (`/admin`): primero **Por atender** (las verificaciones y los reportes pendientes con nombre y botón "Revisar"), luego la franja de cifras, solicitudes por estado, estado de la base de datos y el almacenamiento, y las últimas acciones del equipo. Cada sección lleva una línea que explica qué es.
- `features/admin/navegacion-admin.tsx`: el panel es otra aplicación ([[ADR-0009 Panel admin como aplicación aparte]]). `BarraAdmin` en escritorio (marca con la etiqueta "Admin"; ícono, nombre, explicación corta y contador de pendientes por sección; quién eres y "Volver a la app") y `CabeceraAdmin` en el celular (secciones como pestañas deslizables).
- `features/admin/auditoria-admin.tsx` (`/admin/auditoria`).
- Se quitó la tarjeta de estado de la página de inicio (`features/sistema/estado-sistema.tsx`): el inicio ahora es del producto, y el estado del sistema se ve en el tablero.

## Notas no obvias
- Si el almacenamiento no responde, el endpoint igual devuelve 200, con `almacenamiento.disponible = false`. Así el chequeo distingue qué pieza falla.

## Historial
- 2026-12-07: creado en el paso 0
- 2026-12-07: verificado de punta a punta en local (navegador → Next → API → PostgreSQL 17.12 + PostGIS 3.7.0)
- 2026-12-07: tablero del admin (`/api/admin/resumen`, `/api/admin/auditoria`) en el paso 7
- 2026-12-07: frontend hecho (typecheck, lint, Vitest y build pasan); falta recorrerlo en el navegador
- 2026-12-07: panel admin con barra lateral, contadores de pendientes y tablero que empieza por lo pendiente
- 2026-12-07: el panel admin pasa a tener su propio marco, fuera de la app (ADR-0009)
