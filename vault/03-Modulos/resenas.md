---
modulo: resenas
estado: por probar
depende_de: [identidad, solicitudes]
tags: [modulo]
---
# resenas

## Propósito
El viajero califica al anfitrión (1 a 5 estrellas y un texto opcional) después de una experiencia **completada**. En el MVP la reseña va en un solo sentido: del viajero al anfitrión.

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/resenas/`
  - Raíz (API pública): `ResenasApi`, `ResenaInfo`, evento `ResenaPublicada`
  - `api/`: `ResenasController`
  - `application/`: `ResenasService` (crear, listar por anfitrión, resumen, las mías), `ResenasApiImpl`
  - `domain/`: `Resena`
  - `dto/`: `CrearResenaRequest`, `ResenaDto`, `ResumenResenas`
  - `infrastructure/`: `ResenaRepository` (promedio y total en una consulta; `promedios()` para varios anfitriones a la vez)
- Migración: `V11__resenas.sql`
- Tests: `backend/src/test/java/pe/turismomach/moderacion/ResenasYModeracionTest.java` (cubre reseñas y moderación juntas)

## Modelo (tablas)
- `resena`: solicitud_id (**único**: una reseña por solicitud), autor_id, anfitrion_id, oferta_titulo (copiado), estrellas (1–5, check), texto (≤ 1000), `oculta` (moderación)

## API (endpoints)
- `POST /api/resenas` (`resena:crear`) con `{solicitudId, estrellas, texto?}` → 201
  - 404 si la solicitud no es suya; 409 si aún no está COMPLETADA o si ya la reseñó
- `GET /api/resenas/mias` (para marcar en "Mis planes" qué experiencias ya reseñó)
- Públicas: `GET /api/resenas/anfitrion/{id}` (paginado, más nuevas primero) y `GET /api/resenas/anfitrion/{id}/resumen` → `{promedio, total}`
- Pública: `GET /api/resenas/resumenes?anfitriones=<id>&anfitriones=<id>…` → `{ <anfitrionId>: {promedio, total} }` en una sola consulta (máx. 50 ids; más → 400). La usa el feed del inicio para no pedir un resumen por publicación.

## Eventos
- Publica: `ResenaPublicada(resenaId, anfitrionId, autorId, ofertaTitulo, estrellas)` → [[notificaciones]] avisa al anfitrión
- No escucha eventos: para crear una reseña consulta `SolicitudesApi.info()` (¿es suya? ¿está completada?)

## API pública (`ResenasApi`)
`resena(id)` y `ocultar(id)` (las usa [[moderacion]]), `contarResenas()` (tablero de [[sistema]]).

## Frontend
- `features/resenas/`: `use-resenas.ts`, `lista-resenas.tsx` (`ResumenEstrellas` y `ListaResenas`, en el perfil del anfitrión y en la oferta), `dialogo-resena.tsx` (se abre desde `/planes` en las experiencias completadas).
- `components/ui/estrellas.tsx`: `Estrellas` (lectura) y `ElegirEstrellas` (radios accesibles con teclado).

## Notas no obvias
- Una reseña ocultada por moderación no se borra: deja de listarse y de contar en el promedio.
- El promedio se redondea a un decimal; sin reseñas es 0 y `total` 0, y el frontend muestra "Nuevo" en vez de "0 ★".

## Pendientes
- Reseña del anfitrión al viajero (fase 2)
- Respuesta pública del anfitrión a una reseña

## Historial
- 2026-12-07: nota creada con el diseño inicial
- 2026-12-07: backend del paso 7 hecho y probado
- 2026-12-07: frontend hecho (typecheck, lint, Vitest y build pasan); falta recorrerlo en el navegador
- 2026-12-07: endpoint `GET /api/resenas/resumenes` (valoraciones de varios anfitriones a la vez) para el feed
