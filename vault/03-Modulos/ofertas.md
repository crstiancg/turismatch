---
modulo: ofertas
estado: por probar
depende_de: [identidad, lugares, anfitriones]
tags: [modulo]
---
# ofertas

## Propósito
Lo que un anfitrión verificado propone en un lugar: fecha y hora, duración, cupos, precio referencial en soles, punto de encuentro e idiomas.

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/ofertas/`
  - Raíz (API pública): `OfertasApi`, `OfertaResumen`, evento `OfertaCancelada`
  - `api/`: `OfertasController`
  - `application/`: `OfertasService` (catálogo público y gestión del anfitrión), `OfertasApiImpl` (cupos, moderación), `VistaOfertas` (tarjetas en lote)
  - `domain/`: `Oferta` (reglas de fechas, cupos y estados), `OfertaFoto`, `EstadoOferta`
  - `infrastructure/`: `OfertaRepository` (Specifications + UPDATE atómicos), `OfertaFotoRepository`
- Migración: `V7__ofertas.sql`
- Tests: `backend/src/test/java/pe/turismomach/ofertas/OfertasTest.java`; escenarios reutilizables en `soporte/Escenarios`

## Modelo (tablas)
- `oferta`: anfitrion_id, lugar_id, título, descripción, `inicio` (UTC), duracion_min (30–4320), cupos_totales (1–50), cupos_reservados, `precio_pen` (numeric, 0 = gratis), punto_encuentro, idiomas, estado `BORRADOR|PUBLICADA|CANCELADA`, motivo_cancelacion. Check: `0 ≤ reservados ≤ totales`.
- `oferta_foto`: máx. 6; si no hay, la tarjeta usa la portada del lugar.
- "Finalizada" no es un estado: se calcula (`inicio + duración < ahora`).

## API (endpoints)
Públicos:
- `GET /api/ofertas?lugar(slug)&anfitrion(id)&desde&hasta&lat&lng&radioKm&pagina&tamano`: solo publicadas que no empezaron, por fecha. `anfitrion` lo usa la pestaña Experiencias del perfil.
- `GET /api/ofertas/{id}`: publicadas y canceladas; un borrador solo lo ve su anfitrión

Anfitrión (`oferta:publicar`; solo las propias):
- `GET /api/ofertas/mias`
- `POST /api/ofertas` (borrador) · `PUT /api/ofertas/{id}` · `POST /api/ofertas/{id}/publicar` · `POST /api/ofertas/{id}/cancelar` (`{motivo}`)
- `POST /api/ofertas/{id}/fotos` · `DELETE /api/ofertas/{id}/fotos/{fotoId}`

## Eventos
- Publica: `OfertaCancelada(ofertaId, anfitrionId, titulo, motivo)` → [[solicitudes]] cancela las solicitudes vivas
- Escucha: —

## API pública para otros módulos (`OfertasApi`)
`resumen`/`resumenes`, `reservarCupos` (atómico), `liberarCupos`, `cancelarPorModeracion` (la usa [[moderacion]]), `contarPublicadasFuturas`.

## Frontend
- `features/ofertas/`:
  - `explorar-ofertas.tsx` (`/ofertas`): lugar, fechas y "cerca de mí", con los filtros en la URL.
  - `detalle-oferta.tsx` y `panel-unirse.tsx` (`/ofertas/[id]`): cabecera como de publicación (anfitrión, verificado, lugar, valoración), carrusel de fotos y el panel "Quiero unirme" fijo a la derecha en escritorio; crea la solicitud de [[solicitudes]].
  - `mis-ofertas.tsx` (`/anfitrion/ofertas`, `/anfitrion/ofertas/nueva`), `formulario-oferta.tsx`, `gestionar-oferta.tsx` (`/anfitrion/ofertas/[id]`: publicar, cancelar con motivo, fotos).
  - `use-ofertas.ts`, `tarjeta-oferta.tsx`.
- **Hora del lugar**: el formulario pide la hora local de la ciudad del lugar y la convierte a UTC (`lib/formato.ts`: `localAUtc`, `utcALocal`); las fechas se muestran siempre en la zona del lugar, no en la del navegador.
- Precio con `Intl` en PEN; 0 se muestra como "Gratis". **Solo se muestra en el detalle** (`panel-unirse.tsx`), no en el feed ni en las tarjetas de los listados: la publicación invita a entrar y el precio se ve al decidir.

## Notas no obvias
- **Orden estable**: las búsquedas ordenan por `inicio` y luego por `id`. Sin el desempate, varias ofertas a la misma hora salían en distinto orden en cada consulta y la paginación repetía o perdía algunas (el feed mostraba la misma publicación dos veces). Test: `ofertasALaMismaHoraNoSeRepitenNiSePierdenEntrePaginas`.
- El feed además descarta repetidos (`features/feed/sin-repetir.ts`): la paginación es por posición y una oferta nueva publicada mientras se baja corre las páginas.
- **Cupos atómicos**: `reservarCupos` es un único `UPDATE … where estado = PUBLICADA and inicio > ahora and reservados + n <= totales`; si no actualiza una fila, no había cupo. También sube `version`. La entidad mapea `cupos_reservados` como solo lectura (`insertable/updatable = false`) para que nunca pise ese contador. Probado con 10 hilos sobre 3 cupos.
- Anticipación mínima de **2 horas** para publicar o mover una oferta publicada.
- No se puede bajar `cuposTotales` por debajo de lo ya reservado, ni editar una oferta que empezó o está cancelada.
- La propiedad se valida con el id de la sesión; una oferta ajena responde 404 (no 403), para no revelar que existe.
- La cercanía usa `LugaresApi.idsCerca`: ofertas no lee las tablas de lugares.
- El precio es **informativo** (sin cobro en el MVP) y solo en soles.
- Matiz de Spring: con un cuerpo inválido, la validación (400) corre antes que `@PreAuthorize` (403).

## Pendientes
- Metadatos para compartir la oferta (Open Graph) en el paso 8

## Historial
- 2026-12-07: nota creada con el diseño inicial
- 2026-12-07: backend del paso 4 hecho y probado
- 2026-12-07: frontend hecho (typecheck, lint, Vitest y build pasan); falta recorrerlo en el navegador
- 2026-12-07: el inicio es un feed de experiencias (`features/feed/`) y el detalle de la oferta se rediseñó como publicación
- 2026-12-07: orden estable en las búsquedas (inicio + id); arreglo de publicaciones repetidas en el feed
- 2026-12-07: el precio sale de las publicaciones y las tarjetas; queda solo en el detalle
- 2026-12-07: la publicación del feed pasa a ser un plan con fecha (bloque de fecha, título serif, foto 3:2, datos en mono) para no parecer Instagram
- 2026-12-07: se probó el feed como agenda por días y se descartó
- 2026-12-07: el usuario rechazó también la versión editorial; la publicación vuelve a la original (anfitrión arriba, foto vertical 4:5)
- 2026-12-07: filtro `anfitrion` en la búsqueda (pestaña Experiencias del perfil del anfitrión)
