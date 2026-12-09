---
modulo: solicitudes
estado: por probar
depende_de: [identidad, ofertas]
tags: [modulo]
---
# solicitudes

## Propósito
El viajero pide unirse a una oferta (personas + mensaje); el anfitrión acepta, rechaza y, después de la experiencia, la marca como completada.

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/solicitudes/`
  - Raíz (API pública): `SolicitudesApi`, `SolicitudInfo`, `DatosSolicitud`, eventos `SolicitudCreada|Aceptada|Rechazada|Cancelada|Completada`
  - `api/`: `SolicitudesController`
  - `application/`: `SolicitudesService` (+ listener de `OfertaCancelada`), `SolicitudesApiImpl`
  - `domain/`: `Solicitud` (máquina de estados), `EstadoSolicitud`
  - `infrastructure/`: `SolicitudRepository`
- Migración: `V8__solicitudes.sql`
- Tests: `backend/src/test/java/pe/turismomach/solicitudes/SolicitudesTest.java`

## Modelo (tablas)
- `solicitud`: oferta_id, viajero_id, anfitrion_id (copia, para la bandeja), personas (1–10), mensaje, estado, motivo, respondida_en
- Índice único parcial: una solicitud **viva** (PENDIENTE o ACEPTADA) por viajero y oferta

## Estados
`PENDIENTE → ACEPTADA | RECHAZADA | CANCELADA` y `ACEPTADA → COMPLETADA | CANCELADA`

## API (endpoints)
Viajero:
- `POST /api/solicitudes` (`solicitud:crear`) · `GET /api/solicitudes/mias?estado=…` ("Mis planes") · `POST /api/solicitudes/{id}/cancelar` (`{motivo?}`)
- `GET /api/solicitudes/oferta/{ofertaId}/grupo` (con sesión): `GrupoSalida` = quiénes van (aceptadas y completadas, con cuántas personas lleva cada una, en el orden en que se sumaron), el total, y `mia` (la última solicitud propia a esa salida, si hay). No muestra pendientes ni mensajes de otros. Lo usa el detalle de la salida.

Anfitrión (`solicitud:responder`, solo las de sus ofertas):
- `GET /api/solicitudes/recibidas?estado=…`
- `POST /api/solicitudes/{id}/aceptar` · `/rechazar` (`{motivo?}`) · `/completar`

## Eventos
- Publica (todos con `DatosSolicitud`): `SolicitudCreada`, `SolicitudAceptada` (→ [[chat]] abre la conversación), `SolicitudRechazada`, `SolicitudCancelada(porOferta, motivo)`, `SolicitudCompletada` (→ habilita la reseña)
- Escucha: `OfertaCancelada` → cancela todas las solicitudes vivas de la oferta

## API pública (`SolicitudesApi`)
`info(id)` (la usan [[chat]] y [[resenas]]), `contarPorEstado()` (tablero admin).

## Frontend
- `features/solicitudes/`:
  - `mis-planes.tsx` (`/planes`): próximos y pasados; cancelar, escribir al anfitrión y dejar reseña cuando está completada.
  - `bandeja-anfitrion.tsx` (`/anfitrion/solicitudes`): por responder, confirmadas e historial; aceptar, rechazar con motivo y marcar como completada.
  - `use-solicitudes.ts` (`useAccion` genérico para aceptar, rechazar, cancelar y completar), `estado-solicitud.tsx`, `dialogo-motivo.tsx`.
- El botón "Quiero unirme" vive en `features/ofertas/panel-unirse.tsx`.

## Notas no obvias
- **Los cupos se reservan al aceptar**, no al solicitar: una solicitud pendiente no bloquea a otros. Al aceptar se llama a `OfertasApi.reservarCupos` (atómico); si no alcanza, responde 409 y la solicitud sigue pendiente (rollback).
- Al solicitar se valida contra los cupos disponibles de ese momento (aviso temprano), pero la garantía real es la reserva al aceptar.
- Cancelar una aceptada devuelve los cupos. No se cancela después de la hora de inicio.
- Completar solo después de la hora de inicio, y solo el anfitrión (decisión del usuario).
- Una solicitud ajena responde 404.

## Pendientes
- (ninguno por ahora)

## Historial
- 2026-12-07: nota creada con el diseño inicial
- 2026-12-07: backend del paso 5 hecho y probado
- 2026-12-07: frontend hecho (typecheck, lint, Vitest y build pasan); falta recorrerlo en el navegador
- 2026-12-09: `GET /api/solicitudes/oferta/{ofertaId}/grupo` (quiénes van y mi pedido) para el nuevo panel del detalle de la salida
