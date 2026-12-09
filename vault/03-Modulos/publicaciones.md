---
modulo: publicaciones
estado: por probar
depende_de: [anfitriones, lugares, identidad, compartido]
tags: [modulo]
---
# publicaciones

## Propósito
Que cada anfitrión tenga su propio perfil de fotos, como en Instagram: anuncios, fotos con sus grupos, los lugares que recorre. Cada publicación tiene de 1 a 10 fotos, un texto opcional y, si quiere, un lugar del catálogo. Se ven en el perfil del anfitrión (`/anfitriones/[id]`) y en el inicio, una cada dos salidas. Ver [[ADR-0010 Publicaciones en un módulo propio]] y [[ADR-0018 Publicaciones en el inicio]].

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/publicaciones/`
  - Raíz (API pública): `PublicacionesApi` (`publicacion(id)` → `PublicacionInfo`, `ocultar(id)`), `PublicacionInfo(id, anfitrionId, texto, portadaUrl, oculta)`
  - `api/`: `PublicacionesController`
  - `application/`: `PublicacionesService` (listar del anfitrión, detalle, crear, editar, eliminar), `VistaPublicaciones` (arma las respuestas en lote: autor, lugar y fotos sin N+1), `PublicacionesApiImpl`
  - `domain/`: `Publicacion` (`MAXIMO_FOTOS = 10`, `MAXIMO_TEXTO = 2200`; el texto se guarda sin espacios de sobra y vacío = sin texto), `PublicacionFoto`
  - `dto/`: `CrearPublicacionRequest` (multipart: `fotos`, `texto?`, `lugarId?`), `EditarPublicacionRequest`, `PublicacionDetalle`, `FotoPublicacion`
  - `infrastructure/`: `PublicacionRepository`, `PublicacionFotoRepository`
- Compartido: `compartido/transaccion/SiSeRevierte` (borra archivos ya guardados si la transacción se revierte; pareja de `DespuesDelCommit`).
- Migraciones: `V13__publicaciones.sql` (tablas, índice y permiso), `V14__moderacion_publicaciones.sql` (tipo de reporte PUBLICACION), `V18__publicaciones_recientes.sql` (índice `ix_publicacion_recientes` para el inicio).
- Tests: `backend/src/test/java/pe/turismomach/publicaciones/PublicacionesTest.java` (integración; compila, pero no se pudo correr sin Docker).
- Frontend: `frontend/src/features/publicaciones/` (ver abajo).

## Modelo (tablas)
- `publicacion`: id uuid, `anfitrion_id` → `anfitrion(cuenta_id)`, `texto` (≤ 2200, nulo = sin texto), `lugar_id` → `lugar(id)` (opcional), `oculta` (moderación), `created_at`/`updated_at`, `version`
  - Índice `ix_publicacion_anfitrion (anfitrion_id, created_at desc, id desc) where not oculta`: el orden del perfil.
- `publicacion_foto`: id, `publicacion_id` (on delete cascade), `clave` del archivo, `orden` 0–9 (único por publicación; 0 = portada)

## API (endpoints)
- Públicas (en `SecurityConfig.LECTURAS_PUBLICAS`):
  - `GET /api/publicaciones?anfitrion=<id>&pagina&tamano=12`: las de un anfitrión, de la más nueva a la más antigua. 404 si el anfitrión no existe o no está activo.
  - `GET /api/publicaciones/recientes?pagina&tamano=8`: las de todos los anfitriones activos, de la más nueva a la más antigua.
  - `GET /api/publicaciones/portadas?anfitriones=…` (público, hasta 50): las 4 más nuevas de cada anfitrión, una foto por publicación (para la búsqueda de anfitriones).
  - Con sesión: `GET /api/publicaciones/para-ti` (las de quienes sigues cuentan 3 días más nuevas) y `GET /api/publicaciones/siguiendo` (solo las de quienes sigues). Son las que usa el inicio.
  - `GET /api/publicaciones/{id}`: una sola (para enlaces directos). 404 si está oculta.
- Con `publicacion:crear` (rol ANFITRION):
  - `POST /api/publicaciones` (multipart) → 201. 403 "Solo los anfitriones verificados pueden publicar." si el perfil no está activo; 400 sin fotos, con más de 10, con un archivo que no es imagen (JPG, PNG o WebP por sus bytes, ≤ 8 MB cada una), texto de más de 2200 o un lugar que no está publicado.
  - `PUT /api/publicaciones/{id}` con `{texto?, lugarId?}`: solo se editan el texto y el lugar (las fotos no). Lo que no venga queda vacío.
  - `DELETE /api/publicaciones/{id}`: borra la publicación y, después del commit, sus archivos.
  - Una publicación ajena responde 404 (no se revela que existe).

## Permisos
- `publicacion:crear` → ANFITRION (en `V13`). La propiedad ("solo las suyas") se valida en el servicio con el id de la sesión.

## Eventos
- No publica ni escucha. [[moderacion]] la usa por `PublicacionesApi`.

## Frontend
- `features/publicaciones/`:
  - `use-publicaciones.ts`: `usePublicacionesDe` (infinita, de 12 en 12), `usePublicacion` (una, para enlaces directos), crear, editar y eliminar. Editar y eliminar corrigen las rejillas en caché sin volver a pedirlas (y descuentan el total, que el perfil muestra como cifra).
  - `rejilla-publicaciones.tsx`: tres columnas cuadradas como Instagram, ícono de "varias fotos", al pasar el mouse se oscurece y muestra el lugar; carga más al acercarse al final. La abierta vive en la URL (`?p=<id>`).
  - `visor-publicacion.tsx`: `<dialog>` nativo. En escritorio, foto a la izquierda y texto a la derecha, flechas y ← → entre publicaciones; en el celular, pantalla completa con las publicaciones una debajo de otra desde la elegida. El autor edita (texto y lugar) o elimina desde "…"; los demás comparten o reportan.
  - `carrusel-fotos.tsx`: las fotos de una publicación (deslizar en el celular, flechas en escritorio, puntos).
  - `nueva-publicacion.tsx` + `elegir-fotos.tsx` (`/anfitrion/publicaciones/nueva`): soltar o elegir hasta 10 fotos, vista previa, quitar, "usar como portada", texto con contador y lugar. Al publicar va al perfil con la nueva abierta.
- Perfil del anfitrión rediseñado en [[anfitriones]] (cabecera, cifras y pestañas). "Crear" de la navegación ahora es un menú para el anfitrión: Publicación o Experiencia (`components/ui/menu-emergente.tsx`).

## Notas no obvias
- **Ubicación de las fotos**: el navegador siempre las redibuja antes de subirlas (`reducirImagen(f, 2000, 0.85, true)`), aunque la versión redibujada pese más: así se pierde el EXIF con el GPS. El servidor no lo quita.
- **Sin archivos huérfanos**: el servicio valida todas las fotos antes de guardar la primera; si algo falla después de guardar, `SiSeRevierte` borra lo guardado. Al eliminar, los archivos se borran recién después del commit.
- `spring.servlet.multipart.max-request-size` subió a 25 MB (10 fotos ya reducidas caben de sobra); el frontend no envía más de 24 MB.
- Una publicación ocultada por moderación no la ve nadie, tampoco su autor (el visor responde "Esta publicación ya no está disponible.").
- **URL del visor**: abrir hace `history.pushState` (así "atrás" cierra el visor), pasar a otra hace `replaceState` y cerrar vuelve atrás o quita `?p`. Next 16 sincroniza `useSearchParams` con la API de historial nativa (`lib/url.ts`).
- El `onClose` de React se propaga por el árbol: el visor solo se cierra si el evento es de su propio `<dialog>`, no del de reportar que vive adentro.
- Los datos demo traen 41 publicaciones con 52 fotos de Wikimedia Commons (ver [[demo]]); el crédito va al final del texto.

## Pendientes
- Me gusta y comentarios; video; seguir anfitriones (y con eso ordenar las del inicio).
- Reordenar fotos arrastrando (hoy solo "usar como portada").
- Hay dos carruseles: `components/ui/carrusel-fotos.tsx` (lugar y oferta) y el de publicaciones. Unificarlos.
- Correr `PublicacionesTest` con Docker.

## Historial
- 2026-12-07: módulo creado (backend, frontend y datos demo). Probado con curl contra el backend real (crear, editar, eliminar, validaciones, 401/403, reportar) y recorrido en Chrome (perfil, visor, enlace directo, atrás, publicar, editar y eliminar) en escritorio y celular, claro y oscuro.
- 2026-12-09: salen en el inicio, una cada dos salidas (`/api/publicaciones/recientes`, `feed/foto-anfitrion.tsx`, `feed/intercalar.ts`); crear, editar y eliminar refrescan el inicio
- 2026-12-09: el inicio usa `/para-ti` y `/siguiendo` (pestañas «Para ti · Siguiendo»); la clave de caché del inicio pasa a `["feed", …]` — [[ADR-0019 Seguir y buscar anfitriones]]
- 2026-12-09: `GET /api/publicaciones/portadas` para mostrar el trabajo de cada anfitrión en `/anfitriones`
- 2026-12-09: el inicio sin pestañas usa solo `/para-ti`; `/siguiendo` queda sin uso en el frontend
- 2026-12-09: El lugar al publicar y al editar una publicación se elige con `Desplegable` (fotos, buscador, por región) en vez del `<select>` nativo.
- 2026-12-09: Abrir el visor (`?p=`) ya no hace el fundido de página entera (se veía encimado en el celular): `TransicionPagina` solo anima cuando cambia la ruta.
- 2026-12-09: En el celular (< 1024 px) no hay fundido entre páginas: quedaba congelado a medias con las dos páginas encimadas. `TransicionPagina` usa `default="none"` ahí; el fundido queda solo en escritorio.
- 2026-12-09: En el visor del celular, la foto de la publicación abierta se pide primero (`loading="eager"` + `fetchPriority="high"`); antes competía con las 8 de alrededor.
