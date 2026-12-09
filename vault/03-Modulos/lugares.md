---
modulo: lugares
estado: por probar
depende_de: [compartido]
tags: [modulo]
---
# lugares

## Propósito
Catálogo curado de lugares turísticos. **Solo lo gestionan los administradores**; ofertas y anfitriones se cuelgan de aquí.

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/lugares/`
  - Raíz (API pública): `LugaresApi`, `LugarResumen`
  - `api/`: `LugaresController` (público), `AdminLugaresController`
  - `application/`: `CatalogoLugaresService` (lecturas públicas), `AdminLugaresService` (CRUD, fotos, regiones y ciudades), `LugaresApiImpl`, `VistaLugares` (entidad/fila → DTO)
  - `domain/`: `Region`, `Ciudad`, `Lugar` (con `Lugar.Datos`), `LugarFoto`, `Categoria`, `EstadoLugar`
  - `infrastructure/`: repositorios y `ConsultaLugares` (SQL nativo: texto, cercanía, primera foto)
- Migraciones: `V4__lugares.sql` (esquema), `V5__lugares_puno.sql` (semilla de Puno: 14 lugares) y `V15__lugares_peru.sql` (7 regiones más: Cusco, Arequipa, Loreto, Áncash, Ica, Lima y Amazonas, con 19 lugares)
- Tests: `backend/src/test/java/pe/turismomach/lugares/LugaresTest.java`
- Frontend: ver la sección Frontend

## Modelo (tablas)
- `region` (nombre, slug) → `ciudad` (nombre, slug, `zona_horaria` IANA, por defecto America/Lima) → `lugar`
- `lugar`: nombre, slug (único, no cambia al renombrar), resumen (200), descripción, categoría, latitud, longitud, **`ubicacion geography` generada** desde lat/lng, altitud_m, cómo llegar, clima, consejos, estado `BORRADOR|PUBLICADO`, publicado_en
- `lugar_foto`: clave del archivo, crédito, orden (la primera es la portada); máximo 12 por lugar
- Categorías: `LAGO, ISLA, ARQUEOLOGIA, MIRADOR, PUEBLO, IGLESIA, MUSEO, NATURALEZA`

## API (endpoints)
Públicos (solo publicados):
- `GET /api/lugares?texto&ciudad(slug)&categoria&lat&lng&radioKm&pagina&tamano`: con lat/lng ordena por distancia (radio por defecto 50 km, máx. 500) y devuelve `distanciaKm`
- `GET /api/lugares/mapa`: todos los publicados (para el mapa)
- `GET /api/lugares/{slug}` · `GET /api/regiones` (con sus ciudades)

Admin (`lugar:gestionar`):
- `GET /api/admin/lugares?texto&estado&categoria` · `GET /api/admin/lugares/{id}`
- `POST /api/admin/lugares` (queda en borrador) · `PUT /api/admin/lugares/{id}`
- `POST /api/admin/lugares/{id}/publicar` · `/despublicar` · `DELETE /api/admin/lugares/{id}` (solo borradores)
- `POST /api/admin/lugares/{id}/fotos` (multipart `foto`, `credito`) · `DELETE .../fotos/{fotoId}` · `PUT .../fotos/orden` (`{fotoIds}`)
- `POST /api/admin/regiones` · `POST /api/admin/ciudades`

## Eventos
- Publica: — (se quitó `LugarPublicado` del diseño: nadie lo escuchaba)
- Escucha: —

## API pública para otros módulos (`LugaresApi`)
`publicado(id)` (un borrador no existe para el resto), `resumenes(ids)`, `idPorSlug(slug)`, `contarPublicados()`, `idsEnRegion(slugRegion)` (lugares publicados de una región; la usa el «Para ti» de [[ofertas]]).

## Frontend
- `features/lugares/`: `use-lugares.ts` (claves `["publico", "lugares", …]`), `explorar-lugares.tsx` (búsqueda, categoría, "cerca de mí", mosaico de fotos o mapa; los filtros viven en la URL), `detalle-lugar.tsx` (portada a todo lo ancho con carrusel y crédito de la foto, quién conoce el lugar, "Antes de ir", experiencias como publicaciones del feed y anfitriones), `tarjeta-lugar.tsx` (`MosaicoLugares`: foto 4:5 con el nombre encima), `categorias.ts`.
- `components/mapa/mapa.tsx`: MapLibre, cargado solo en el navegador (`import()` dinámico), con teselas raster de OpenStreetMap.
- **Worker de MapLibre**: con Turbopack, MapLibre no encuentra su worker (lo busca junto a su propio archivo) y el mapa se quedaba cargando para siempre. `scripts/copiar-worker-mapa.mjs` lo copia a `public/vendor/` (en `predev` y `prebuild`; la carpeta está en `.gitignore`) y `mapa.tsx` llama a `setWorkerUrl("/vendor/maplibre-gl-worker.mjs")`.
- Admin: `features/admin/lugares-admin.tsx` y `editor-lugar.tsx` (el punto se marca con un clic en el mapa; fotos con orden y crédito).
- Páginas: `/lugares`, `/lugares/[slug]`, `/admin/lugares`, `/admin/lugares/nuevo`, `/admin/lugares/[id]`.
- Fotos con `next/image` (AVIF/WebP, caché de un año): `next.config.ts` permite `/archivos/**` (desarrollo), `/fotos/**` (demo: se leen del bucket por la red interna con `ARCHIVOS_URL_INTERNA`) y `ARCHIVOS_URL_REMOTA` si algún día van en una CDN. Ver [[ADR-0020 Fotos rápidas]].

## Notas no obvias
- JPA **no mapea** `ubicacion`: la calcula PostgreSQL (columna generada) y solo la usan las consultas nativas. Así no hace falta hibernate-spatial.
- `unaccent()` no es inmutable y no se puede indexar: V4 crea `inmutable_unaccent(text)` y el índice GIN trigram usa `inmutable_unaccent(lower(nombre))`. La búsqueda combina similitud (`%`, tolera errores de tipeo) con `LIKE` en nombre, resumen y ciudad.
- Las coordenadas y altitudes de las semillas (V5 y V15) son **aproximadas**: revisarlas en el panel antes del lanzamiento. La semilla no trae fotos.
- Borrar un lugar exige pasarlo a borrador; si una oferta lo referencia, la clave foránea lo impide (se hace `flush` antes de borrar los archivos).

## Pendientes
- Las teselas de `tile.openstreetmap.org` son solo para desarrollo (su política no admite uso intensivo): elegir proveedor antes del lanzamiento
- `/lugares/[slug]` se arma en el navegador: metadatos y HTML en el servidor para Google en el paso 8
- Sitemap y metadatos para Google (paso 8)

## Historial
- 2026-12-07: nota creada con el diseño inicial
- 2026-12-07: backend del paso 2 hecho y probado (catálogo, búsqueda por texto y cercanía, panel, fotos, semilla de 14 lugares de Puno)
- 2026-12-07: frontend hecho (typecheck, lint, Vitest y build pasan); falta recorrerlo en el navegador
- 2026-12-07: rediseño: mosaico de fotos en `/lugares` y detalle con portada y carrusel; arreglo del worker de MapLibre; fotos reales desde el módulo [[demo]]
- 2026-12-08: el catálogo es de todo el Perú: `V15` agrega 7 regiones, 17 ciudades y 19 lugares (Machu Picchu, Vinicunca, Maras, centro del Cusco, Santa Catalina, Colca, Misti, Pacaya Samiria, Belén, Laguna 69, Parón, Huacachina, Paracas, Ballestas, Nasca, Barranco, Miraflores, Kuélap y Gocta). La portada usa los slugs de región para decidir entre "Ver lugares" y "Muy pronto"
- 2026-12-09: `idsEnRegion` en la API pública, para el «Para ti»
