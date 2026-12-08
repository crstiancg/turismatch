---
modulo: anfitriones
estado: por probar
depende_de: [identidad, lugares]
tags: [modulo]
---
# anfitriones

## Propósito
Convertir a un viajero en anfitrión **verificado** (DNI + selfie revisados por el admin) y mostrar su perfil público: presentación, idiomas, especialidades y lugares que conoce.

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/anfitriones/`
  - Raíz (API pública): `AnfitrionesApi`, eventos `AnfitrionVerificado`, `VerificacionRechazada`
  - `api/`: `AnfitrionesController`, `AdminVerificacionesController`
  - `application/`: `VerificacionService` (solicitud, cola, aprobar/rechazar, retención), `PerfilAnfitrionService` (perfil, búsqueda, listeners), `AnfitrionesApiImpl`
  - `domain/`: `SolicitudVerificacion`, `Anfitrion`, `EstadoVerificacion`
  - `infrastructure/`: `SolicitudVerificacionRepository`, `AnfitrionRepository`
- Migración: `V6__anfitriones.sql`
- Tests: `backend/src/test/java/pe/turismomach/anfitriones/AnfitrionesTest.java`

## Modelo (tablas)
- `solicitud_verificacion`: cuenta, `dni_clave` y `selfie_clave` (almacenamiento **privado**), motivo (solo lo ve el admin), presentación (pública), idiomas, estado `PENDIENTE|APROBADA|RECHAZADA`, observación, revisado_por/en. Índice único parcial: una sola PENDIENTE por cuenta.
- `anfitrion`: cuenta_id (pk), presentación, idiomas, especialidades, `activo`, verificado_en
- `anfitrion_lugar`: lugares que conoce (máx. 20)

## API (endpoints)
Públicos:
- `GET /api/anfitriones?lugar(slug)&pagina&tamano` · `GET /api/anfitriones/{id}`

Con sesión:
- `POST /api/anfitriones/solicitud` (multipart: `dni`, `selfie`, `motivo`, `presentacion`, `idiomas[]`; permiso `anfitrion:solicitar`)
- `GET /api/anfitriones/solicitud/mia` (`data` vacío si nunca pidió)
- `GET|PUT /api/anfitriones/yo` (rol ANFITRION)

Admin (`anfitrion:verificar`):
- `GET /api/admin/verificaciones?estado=PENDIENTE`
- `GET /api/admin/verificaciones/{id}/dni` · `/selfie`: streaming, `Cache-Control: no-store`, cada vista queda en la auditoría
- `POST /api/admin/verificaciones/{id}/aprobar` · `POST /api/admin/verificaciones/{id}/rechazar` (`{observacion}`)

## Eventos
- Publica: `AnfitrionVerificado(cuentaId)`, `VerificacionRechazada(cuentaId, observacion)` → [[notificaciones]]
- Escucha: `CuentaSuspendida` → `activo=false`; `CuentaReactivada` → `activo=true` (de [[identidad]])

## API pública para otros módulos (`AnfitrionesApi`)
`esAnfitrionActivo(cuentaId)` (la usa [[ofertas]]), `contarAnfitriones()`, `contarVerificacionesPendientes()`.

## Frontend
- `features/anfitriones/`:
  - `verificacion.tsx` (`/anfitrion/verificacion`): DNI y selfie (reducidas en el navegador, sin EXIF), y los estados pendiente, aprobada y rechazada.
  - `panel-anfitrion.tsx` (`/anfitrion`, con "Nueva publicación" y el acceso a sus publicaciones), `editar-perfil-anfitrion.tsx` (`/anfitrion/perfil`).
  - Perfil público `/anfitriones/[id]`, como un perfil de Instagram: `perfil-anfitrion.tsx` (cifras y pestañas Publicaciones · Experiencias · Reseñas; la pestaña va en `?ver=`), `cabecera-perfil.tsx` (foto, nombre con `MarcaVerificado`, cifras que llevan a su pestaña, presentación con "más", idiomas, especialidades y acciones: el visitante ve experiencias, comparte o reporta; el dueño edita su perfil o publica) con `LugaresQueConoce` en círculos, y `experiencias-anfitrion.tsx`. Las publicaciones son de [[publicaciones]].
  - `insignia-verificado.tsx` (rombo de inspiración textil; `InsigniaVerificado` con texto y `MarcaVerificado` solo el rombo), `tarjeta-anfitrion.tsx`.
- Admin: `features/admin/verificaciones-admin.tsx` (`/admin/verificaciones`). Los documentos se piden como blob (`useDocumento`, sin caché) y se muestran con una URL de objeto que se libera al cerrar.
- `GET /api/anfitriones/solicitud/mia` responde 200 sin `data` si nunca pidió: el hook devuelve `null`.
- Al aprobar llega el aviso VERIFICACION_APROBADA por WebSocket y el frontend renueva la sesión para ver el rol nuevo sin recargar.

## Notas no obvias
- Aprobar llama a `IdentidadApi.asignarRol(ANFITRION)`. Como los permisos se leen en cada petición, el mismo token sirve al instante; no hace falta volver a entrar.
- **Retención**: cada noche (`03:15`) se borran el DNI y la selfie de solicitudes decididas hace más de 30 días; las columnas quedan en null y la cola muestra `documentosDisponibles=false`.
- Los documentos nunca tienen URL: solo se leen por los dos endpoints admin.
- `GET /api/anfitriones/*` es público, pero `/api/anfitriones/yo` está declarado antes como "personal" en `SecurityConfig` (`RUTAS_PERSONALES_BAJO_COMODIN`).
- Si un admin quita el rol ANFITRION a mano, el perfil sigue `activo`. Pendiente decidir si debe ocultarse.

## Pendientes
- Decidir si un perfil se oculta cuando un admin quita el rol ANFITRION a mano

## Historial
- 2026-12-07: nota creada con el diseño inicial
- 2026-12-07: backend del paso 3 hecho y probado
- 2026-12-07: frontend hecho (typecheck, lint, Vitest y build pasan); falta recorrerlo en el navegador
- 2026-12-07: perfil público rediseñado como Instagram (cabecera con cifras, lugares en círculos, pestañas y rejilla de publicaciones)
