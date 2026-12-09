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
  - Raíz (API pública): `OfertasApi`, `OfertaResumen` (con `fotoUrl`: la primera foto de la oferta o la del lugar), evento `OfertaCancelada`
  - `api/`: `OfertasController`
  - `application/`: `OfertasService` (catálogo público y gestión del anfitrión), `OfertasApiImpl` (cupos, moderación), `VistaOfertas` (tarjetas en lote)
  - `domain/`: `Oferta` (reglas de fechas, cupos y estados), `OfertaFoto`, `EstadoOferta`
  - `infrastructure/`: `OfertaRepository` (Specifications + UPDATE atómicos), `OfertaFotoRepository`
- Migración: `V7__ofertas.sql`; categorías en `V16__categorias.sql`
- Tests: `backend/src/test/java/pe/turismomach/ofertas/OfertasTest.java`; escenarios reutilizables en `soporte/Escenarios`

## Modelo (tablas)
- `oferta`: anfitrion_id, lugar_id, título, descripción, `inicio` (UTC), duracion_min (30–4320), cupos_totales (1–50), cupos_reservados, `precio_pen` (numeric, 0 = gratis), punto_encuentro, idiomas, estado `BORRADOR|PUBLICADA|CANCELADA`, motivo_cancelacion. Check: `0 ≤ reservados ≤ totales`.
- `oferta_categoria`: de qué va la salida, de 1 a 3 ([[categorias]])
- `oferta_foto`: máx. 6; si no hay, la tarjeta usa la portada del lugar.
- "Finalizada" no es un estado: se calcula (`inicio + duración < ahora`).

## API (endpoints)
Públicos:
- `GET /api/ofertas?lugar(slug)&region(slug)&categoria&anfitrion(id)&desde&hasta&lat&lng&radioKm&pagina&tamano`: solo publicadas que no empezaron, por fecha. `anfitrion` lo usa la pestaña Experiencias del perfil.
- `GET /api/ofertas/{id}`: publicadas y canceladas; un borrador solo lo ve su anfitrión

Con sesión:
- `GET /api/ofertas/para-ti?pagina&tamano`: el feed del inicio, ordenado por la puntuación del «Para ti» (ver Notas no obvias)
- `GET /api/ofertas/siguiendo?pagina&tamano`: próximas salidas de los anfitriones que sigo, por fecha (vacío si no sigo a nadie)

Anfitrión (`oferta:publicar`; solo las propias):
- `GET /api/ofertas/mias`
- `POST /api/ofertas` (borrador) · `PUT /api/ofertas/{id}` (con `categorias`, de 1 a 3) · `POST /api/ofertas/{id}/publicar` · `POST /api/ofertas/{id}/cancelar` (`{motivo}`)
- `POST /api/ofertas/{id}/fotos` · `DELETE /api/ofertas/{id}/fotos/{fotoId}`

## Eventos
- Publica: `OfertaCancelada(ofertaId, anfitrionId, titulo, motivo)` → [[solicitudes]] cancela las solicitudes vivas
- Escucha: —

## API pública para otros módulos (`OfertasApi`)
`resumen`/`resumenes`, `reservarCupos` (atómico), `liberarCupos`, `cancelarPorModeracion` (la usa [[moderacion]]), `contarPublicadasFuturas`.

## Frontend
- `features/ofertas/`:
  - `explorar-ofertas.tsx` (`/ofertas`): tres botones Cuándo · Dónde · Qué (`FiltrosSalidas` en `filtros-salidas.tsx`) que abren su panel (hoja desde abajo en el celular), con los filtros en la URL.
  - `vista-previa-salida.tsx`: lo que ve quien abre `/ofertas/[id]` sin cuenta (foto, título y la invitación a crear la cuenta o entrar, con `?volver=`).
  - `panel-unirse.tsx`: la columna de la decisión. Fecha como sticker amarillo y precio; **Quiénes van** (`quienes-van.tsx`, lógica en `asientos.ts` con tests): cada cupo es un círculo, con la foto de quien va y un anillo de color, sus acompañantes del mismo color y los libres punteados (hasta 7 y luego "+N"), más los nombres de pila; contador − / + de cuántos van; "Escríbele a {anfitrión}" con ideas para empezar el mensaje en una fila deslizable; "Quiero ir" y el total referencial si van varios. Si ya pidió, en vez del formulario ve "Pediste unirte" o "¡Vas!" (de `GET /api/solicitudes/oferta/{id}/grupo`, que se refresca al pedir).
  - `detalle-oferta.tsx` (`/ofertas/[id]`): en el celular el panel va después de los datos y antes de quién la arma y la descripción; en escritorio, fijo a la derecha (rejilla de dos filas con el panel ocupando ambas). Con las categorías bajo el título; cabecera como de publicación (anfitrión, verificado, lugar, valoración), carrusel de fotos y el panel "Quiero unirme" fijo a la derecha en escritorio; crea la solicitud de [[solicitudes]].
  - `mis-ofertas.tsx` (`/anfitrion/ofertas`, `/anfitrion/ofertas/nueva`), `formulario-oferta.tsx` (con categorías), `gestionar-oferta.tsx` (`/anfitrion/ofertas/[id]`: publicar, cancelar con motivo, fotos).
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
- **«Para ti»** (`OfertaRepository.paraTi`, SQL nativo): primero todas las de anfitriones que sigue (`AnfitrionesApi.seguidosPor`; criterio de orden aparte, no puntos); luego 3 puntos por cada categoría que coincide con los gustos de la persona, 2 si el lugar está en su región (`LugaresApi.idsEnRegion`), 1 si empieza en 14 días o menos; después por `inicio` e `id` (paginación estable). Las listas vacías se cambian por un valor que no coincide con nada (`""`, UUID cero), porque `in ()` no es SQL válido. El feed (`features/feed/use-feed.ts`) usa esta ruta con la clave `["feed", "para-ti", "salidas"]`. `/siguiendo` existe pero el frontend no la usa (el inicio no tiene pestañas).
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
- 2026-12-09: categorías en las salidas (1 a 3), «Para ti» en el inicio y vista previa sin cuenta ([[ADR-0016 Acceso solo con cuenta, bienvenida y categorías]])
- 2026-12-09: panel de la salida rediseñado: quiénes van con sus caras, contador de personas, mensaje con ideas y estados "Pediste unirte" / "¡Vas!"
- 2026-12-09: `OfertaResumen` lleva `fotoUrl` (la de la oferta o la del lugar), para la rejilla de salidas del perfil
- 2026-12-09: `features/ofertas/mosaico-salida.tsx` (`RejillaMosaicos`, `MosaicoSalida`, `InsigniaMosaico`): la salida como foto cuadrada en rejilla de 3, compartida por el perfil de anfitrión y el perfil propio
- 2026-12-09: «Para ti» sube las salidas de quienes sigues (+10) y nueva `/api/ofertas/siguiendo` — [[ADR-0019 Seguir y buscar anfitriones]]
- 2026-12-09: «Para ti»: lo de quienes sigues pasa de +10 puntos a ir siempre primero (una salida ajena con muchos gustos se colaba)
- 2026-12-09: Explorar sin formulario ni calendario: tira de días (`TiraDias`: Todas, Este finde, próximos 21 días), «Cerca de mí» + regiones con su color (`FiltroDonde`) y categorías (`FiltroCategorias`, compartido con anfitriones), en `features/ofertas/filtros-salidas.tsx`. URL: `?cuando=finde|AAAA-MM-DD&region=&categoria=`. Backend: filtros `region` y `categoria` en la búsqueda (test en `OfertasTest`). Fechas en `lib/dias.ts` (6 tests).
- 2026-12-09: Los filtros de Explorar dejan de mostrarse todos de golpe: tres botones Cuándo · Dónde · Qué (`FiltrosSalidas`) con su panel (`MenuEmergente`, hoja en el celular) que muestran lo elegido; «Quitar filtros» al lado. Se quitaron `TiraDias`/`FiltroDonde`. Las pestañas «Salidas · Anfitriones» solo se ven en el celular (`PestanasBusqueda`, `lg:hidden`).
- 2026-12-09: Formulario de salida rehecho en tres secciones (El plan · Cuándo y dónde se juntan · El grupo) sin controles nativos: lugar con `Desplegable` (fotos, buscador, por región; `features/lugares/opciones-lugar.ts`), fecha y hora con `ElegirFechaHora` (`components/app/`: calendario del mes + horas cada 30 min, valor `AAAA-MM-DDTHH:mm`), duración con `Desplegable`, cupos con `ElegirNumero` (− / +) y precio con «S/» y botón «Gratis».
- 2026-12-09: Festejo al publicar (`gestionar-oferta.tsx`): la etiqueta salta a «Publicada», aparece un aviso grande (compartir salida / ver cómo la ven) y una lluvia de papelitos (`components/ui/festejo.tsx`, `lanzarFestejo`: Web Animations API, dos cañones desde las esquinas + estallido desde el aviso; nada con `prefers-reduced-motion`). Reemplaza al aviso corto «Salida publicada».
