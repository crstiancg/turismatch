---
modulo: moderacion
estado: por probar
depende_de: [identidad, ofertas, resenas, chat, publicaciones]
tags: [modulo]
---
# moderacion

## Propósito
La comunidad reporta personas, ofertas, reseñas, mensajes o publicaciones; el admin revisa la cola y resuelve con una acción. Toda resolución queda en la auditoría.

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/moderacion/`
  - Raíz (API pública): `ModeracionApi` (`contarReportesPendientes`)
  - `api/`: `ReportesController`
  - `application/`: `ModeracionService` (reportar, cola, resolver), `ModeracionApiImpl`
  - `application/objetivos/`: **patrón Strategy**, una clase por tipo de objetivo. Interfaz `ObjetivoReportable` (`responsable`, `contenido`, `foto` opcional, `accionesPosibles`, `aplicar`) e implementaciones `UsuarioReportable`, `OfertaReportable`, `ResenaReportable`, `MensajeReportable`, `PublicacionReportable`
  - `domain/`: `Reporte`, `TipoReporte`, `MotivoReporte`, `EstadoReporte`, `AccionModeracion`
  - `dto/`: `CrearReporteRequest`, `ResolverReporteRequest`, `ReporteAdmin`
  - `infrastructure/`: `ReporteRepository`
- Migraciones: `V12__moderacion.sql`, `V14__moderacion_publicaciones.sql` (agrega PUBLICACION al check `reporte_tipo_check`)
- Tests: `backend/src/test/java/pe/turismomach/moderacion/ResenasYModeracionTest.java`

## Modelo (tablas)
- `reporte`: reportante_id, tipo (USUARIO / OFERTA / RESENA / MENSAJE / PUBLICACION), objetivo_id (sin FK: apunta a tablas distintas), motivo (SPAM / FRAUDE / ACOSO / INAPROPIADO / OTRO), detalle, estado (PENDIENTE / RESUELTO / DESCARTADO), accion, nota_admin, resuelto_por, resuelto_en
- Índice único parcial: una persona no repite el mismo reporte mientras está pendiente (si lo repite, se ignora sin error)

## API (endpoints)
- `POST /api/reportes` (`reporte:crear`) con `{tipo, objetivoId, motivo, detalle?}` → 201
  - 404 si el objetivo no existe; 400 si es contenido propio
- Admin (`reporte:resolver`):
  - `GET /api/admin/reportes?estado=PENDIENTE&pagina&tamano`. Pendientes: del más antiguo al más nuevo. Resueltos: los últimos primero. Cada fila trae el contenido reportado (y `fotoUrl`, la portada, si es una publicación), el responsable, las acciones posibles y cuántos reportes pendientes tiene el mismo objetivo.
  - `POST /api/admin/reportes/{id}/resolver` con `{accion, nota?}`

## Acciones por tipo de objetivo
| Objetivo | Acciones |
|---|---|
| USUARIO | NINGUNA, SUSPENDER_CUENTA |
| OFERTA | NINGUNA, CANCELAR_OFERTA, SUSPENDER_CUENTA |
| RESENA | NINGUNA, OCULTAR_CONTENIDO, SUSPENDER_CUENTA |
| MENSAJE | NINGUNA, OCULTAR_CONTENIDO, SUSPENDER_CUENTA |
| PUBLICACION | NINGUNA, OCULTAR_CONTENIDO, SUSPENDER_CUENTA |

- Una acción que no corresponde al tipo de objetivo → 400.
- NINGUNA deja el reporte DESCARTADO; cualquier otra acción, RESUELTO.
- SUSPENDER_CUENTA suspende al **responsable** del contenido (vía `IdentidadApi.suspender`): cierra sus sesiones y, por eventos, desactiva su perfil de anfitrión y cancela sus ofertas.
- CANCELAR_OFERTA (vía `OfertasApi.cancelarPorModeracion`) cancela las solicitudes vivas y avisa a cada viajero con la nota como motivo.

## Eventos
- No publica ni escucha: actúa por las APIs públicas de [[identidad]], [[ofertas]], [[resenas]], [[chat]] y [[publicaciones]].

## Frontend
- `features/moderacion/boton-reportar.tsx`: en el perfil del anfitrión, la oferta, cada reseña, cada mensaje y cada publicación (en el visor). Sin sesión, pide ingresar.
- Admin: `features/admin/reportes-admin.tsx` (`/admin/reportes`): pendientes, resueltos y descartados; cada fila ofrece solo las acciones que trae del backend (`accionesPosibles`) y, si el contenido tiene foto, una miniatura que la abre en grande.

## Notas no obvias
- Para agregar un tipo de objetivo: valor nuevo en `TipoReporte` (y en el check de la migración) y una clase `ObjetivoReportable` nueva. El constructor de `ModeracionService` falla al arrancar si falta la estrategia de algún tipo.
- La nota del admin es interna, salvo al suspender o cancelar: ahí también es el motivo que ve la persona afectada. Sin nota se usa "Incumple las normas de la comunidad.".

## Pendientes
- Avisar al reportante cuando se resuelve su reporte

## Historial
- 2026-12-07: nota creada con el diseño inicial
- 2026-12-07: backend del paso 7 hecho y probado
- 2026-12-07: frontend hecho (typecheck, lint, Vitest y build pasan); falta recorrerlo en el navegador
- 2026-12-07: tipo PUBLICACION (`PublicacionReportable`, `V14`) y foto del contenido en la cola
