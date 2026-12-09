---
modulo: anfitriones
estado: por probar
depende_de: [identidad, lugares]
tags: [modulo]
---
# anfitriones

## Propósito
Convertir a un viajero en anfitrión **verificado** (datos personales, documento y selfie revisados por el admin, [[ADR-0017 Datos personales para ser anfitrión]]) y mostrar su perfil público: presentación, idiomas, categorías ([[categorias]]) y lugares que conoce.

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/anfitriones/`
  - Raíz (API pública): `AnfitrionesApi`, eventos `AnfitrionVerificado`, `VerificacionRechazada`
  - `api/`: `AnfitrionesController`, `AdminVerificacionesController`
  - `application/`: `VerificacionService` (solicitud, cola, aprobar/rechazar, retención), `PerfilAnfitrionService` (perfil, búsqueda, listeners), `AnfitrionesApiImpl`
  - `domain/`: `SolicitudVerificacion`, `DatosPersonales` (embebido), `TipoDocumento` (formato de cada documento), `Anfitrion`, `EstadoVerificacion`
  - `infrastructure/`: `SolicitudVerificacionRepository`, `AnfitrionRepository`
- Migración: `V6__anfitriones.sql`; categorías en `V16__categorias.sql`; datos personales en `V17__anfitriones_datos_personales.sql`
- Tests: `backend/src/test/java/pe/turismomach/anfitriones/AnfitrionesTest.java`

## Modelo (tablas)
- `solicitud_verificacion`: cuenta, `dni_clave` y `selfie_clave` (almacenamiento **privado**), motivo (solo lo ve el admin), presentación (pública), idiomas, estado `PENDIENTE|APROBADA|RECHAZADA`, observación, revisado_por/en. Índice único parcial: una sola PENDIENTE por cuenta. Desde V17, datos personales (nombres, apellidos, tipo_documento `DNI|CE|PASAPORTE`, numero_documento, fecha_nacimiento, celular, region, ciudad; índice por documento).
- `solicitud_verificacion_categoria`: las categorías que pidió (1 a 6); pasan a `anfitrion_categoria` al aprobar
- `anfitrion`: cuenta_id (pk), presentación, idiomas, `activo`, verificado_en, `region` (V19, de la solicitud aprobada) (`especialidades` se quitó en V16)
- `anfitrion_seguidor` (V19): (anfitrion_id, seguidor_id) pk, created_at; no a uno mismo ([[ADR-0019 Seguir y buscar anfitriones]])
- `anfitrion_categoria`: de qué sabe, hasta 6 ([[categorias]])
- `anfitrion_lugar`: lugares que conoce (máx. 20)

## API (endpoints)
Públicos:
- `GET /api/anfitriones?q&lugar(slug)&categoria&pagina&tamano`: por nombre (sin acentos); primero los que viven en tu región, luego los que tienen un lugar ahí (`cercania`), después el resto, los más seguidos antes. Con sesión opcional (`sigues`).
- `GET /api/anfitriones/{id}` (con `region`, `seguidores` y `sigues`)

Con sesión:
- `POST /api/anfitriones/solicitud` (multipart: `nombres`, `apellidos`, `tipoDocumento`, `numeroDocumento`, `fechaNacimiento`, `celular`, `region`, `ciudad`, `categorias[]`, `dni`, `selfie`, `motivo`, `presentacion`, `idiomas[]`; permiso `anfitrion:solicitar`)
- `GET /api/anfitriones/solicitud/mia` (`data` vacío si nunca pidió)
- `GET|PUT /api/anfitriones/yo` (rol ANFITRION); `categorias` se valida con `CategoriasApi`
- `POST|DELETE /api/anfitriones/{id}/seguir` → `{sigues, seguidores}` (idempotentes; 400 a uno mismo, 404 si no es anfitrión activo)

Admin (`anfitrion:verificar`):
- `GET /api/admin/verificaciones?estado=PENDIENTE` (con `datos` (edad calculada) y `categorias`; `datos` es null en solicitudes anteriores a V17)
- `GET /api/admin/verificaciones/{id}/dni` · `/selfie`: streaming, `Cache-Control: no-store`, cada vista queda en la auditoría
- `POST /api/admin/verificaciones/{id}/aprobar` · `POST /api/admin/verificaciones/{id}/rechazar` (`{observacion}`)

## Eventos
- Publica: `AnfitrionVerificado(cuentaId)`, `VerificacionRechazada(cuentaId, observacion)` → [[notificaciones]]
- Escucha: `CuentaSuspendida` → `activo=false`; `CuentaReactivada` → `activo=true` (de [[identidad]])

## API pública para otros módulos (`AnfitrionesApi`)
`esAnfitrionActivo(cuentaId)` (la usa [[ofertas]]), `contarAnfitriones()`, `contarVerificacionesPendientes()`, `seguidosPor(cuentaId)` (la usan [[ofertas]] y [[publicaciones]] para el inicio).

## Frontend
- `features/anfitriones/`:
  - `solicitud/` (`/anfitrion/verificacion`, en el grupo `(acceso)`: pantalla completa y oscura como la bienvenida, con `MarcoPasos` de `components/app/marco-pasos.tsx`):
    - `ser-anfitrion.tsx`: carga la solicitud; si ya hay una, `estado-solicitud.tsx` (en revisión con la línea de lo que sigue, aprobada o rechazada con el motivo y "Enviar de nuevo"); si no, el flujo de 4 pasos;
    - `paso-datos.tsx` (datos personales, con una ficha amarilla que se llena mientras escribe), `paso-salidas.tsx` (`MosaicoCategorias` con máximo 6 + motivo), `paso-presentacion.tsx` (con la vista previa del perfil), `paso-fotos.tsx` (documento y selfie, reducidas en el navegador, sin EXIF);
    - `datos-solicitud.ts`: las mismas reglas que el backend, por paso, con tests; si el backend rechaza un campo, el flujo vuelve a su paso.
    - Los campos filtran lo que se escribe (`soloDocumento`, `soloCelular`, `soloNombre`) y cada uno se revisa al dejarlo; el resto, al pulsar "Siguiente".
  - `invitacion-anfitrion.tsx`: lo que ve en `/anfitrion` quien aún no es anfitrión (sobre el amarillo, con la foto en el marco de las puertas incas); si ya envió, dice "en revisión" o "no aprobada".
  - `panel-anfitrion.tsx` (`/anfitrion`, con "Nueva publicación" y el acceso a sus publicaciones), `editar-perfil-anfitrion.tsx` (`/anfitrion/perfil`, categorías con `SelectorCategorias`, máximo 6).
  - Perfil público `/anfitriones/[id]`, como un perfil de Instagram: `perfil-anfitrion.tsx` (cifras y pestañas Publicaciones · Experiencias · Reseñas; la pestaña va en `?ver=`), `cabecera-perfil.tsx` (foto, nombre con `MarcaVerificado`, cifras que llevan a su pestaña, presentación con "más", idiomas, categorías (`ChipsCategorias`) y acciones: el visitante ve experiencias, comparte o reporta; el dueño edita su perfil o publica) con `LugaresQueConoce` en círculos, y `experiencias-anfitrion.tsx` (sus salidas en rejilla de fotos como las publicaciones: `MosaicoSalida` de [[ofertas]], con fecha en sticker, cupos arriba y título abajo; paginada). Las publicaciones son de [[publicaciones]].
  - `insignia-verificado.tsx` (rombo de inspiración textil; `InsigniaVerificado` con texto y `MarcaVerificado` solo el rombo), `tarjeta-anfitrion.tsx`.
- Admin: `features/admin/verificaciones-admin.tsx` (`/admin/verificaciones`), con los datos personales para cotejar con las fotos y las categorías pedidas. Los documentos se piden como blob (`useDocumento`, sin caché) y se muestran con una URL de objeto que se libera al cerrar.
- `GET /api/anfitriones/solicitud/mia` responde 200 sin `data` si nunca pidió: el hook devuelve `null`.
- Al aprobar llega el aviso VERIFICACION_APROBADA por WebSocket y el frontend renueva la sesión para ver el rol nuevo sin recargar.

## Notas no obvias
- Aprobar llama a `IdentidadApi.asignarRol(ANFITRION)`. Como los permisos se leen en cada petición, el mismo token sirve al instante; no hace falta volver a entrar.
- **Retención**: cada noche (`03:15`) se borran el DNI y la selfie de solicitudes decididas hace más de 30 días; las columnas quedan en null y la cola muestra `documentosDisponibles=false`.
- Los documentos nunca tienen URL: solo se leen por los dos endpoints admin.
- `GET /api/anfitriones/*` es público, pero `/api/anfitriones/yo` está declarado antes como "personal" en `SecurityConfig` (`RUTAS_PERSONALES_BAJO_COMODIN`).
- Un documento ya **aprobado** en otra cuenta no se acepta (409, `documentoVerificadoEnOtraCuenta`); uno pendiente o rechazado sí, para no bloquear a alguien por un intento ajeno.
- La edad se calcula con la fecha de Lima; mínimo 18. La fecha de nacimiento se muestra con `fechaCalendario` (en UTC) para que no se corra un día.
- La retención de 30 días borra **solo las fotos**: los datos personales quedan con la solicitud.
- `RegionesPeru` vive en `compartido/domain` (la usan [[identidad]] y este módulo).
- Las solicitudes PENDIENTE del demo (camila y diego) reciben datos y categorías en `DatosDemo.completarVerificaciones()`, con DNI falsos 00000001 y 00000002.
- Si un admin quita el rol ANFITRION a mano, el perfil sigue `activo`. Pendiente decidir si debe ocultarse.

## Pendientes
- Decidir si un perfil se oculta cuando un admin quita el rol ANFITRION a mano

## Historial
- 2026-12-07: nota creada con el diseño inicial
- 2026-12-07: backend del paso 3 hecho y probado
- 2026-12-07: frontend hecho (typecheck, lint, Vitest y build pasan); falta recorrerlo en el navegador
- 2026-12-07: perfil público rediseñado como Instagram (cabecera con cifras, lugares en círculos, pestañas y rejilla de publicaciones)
- 2026-12-09: las especialidades en texto pasan a categorías predefinidas (`anfitrion_categoria`, hasta 6)
- 2026-12-09: la solicitud pide datos personales y categorías (V17) y pasa a un flujo por pasos a pantalla completa; invitación nueva en `/anfitrion`; el admin ve los datos
- 2026-12-09: la pestaña Salidas del perfil público pasa de tarjetas a rejilla de fotos (`MosaicoSalida`)
- 2026-12-09: `/anfitriones` (`buscar-anfitriones.tsx`): buscador, «Cerca de ti» y «Más anfitriones», botón Seguir (`boton-seguir.tsx`, `useSeguir` optimista). Pestañas «Salidas · Anfitriones» (`components/app/pestanas-busqueda.tsx`) en `/ofertas` y aquí; ítem «Anfitriones» en la barra lateral. En el perfil, cifra de seguidores y «Seguir» en lugar de «Ver salidas».
- 2026-12-09: seguir anfitriones y buscarlos (región del anfitrión, `anfitrion_seguidor`, V19, `ConsultaAnfitriones`, `Seguidores`, `SeguirService`) — [[ADR-0019 Seguir y buscar anfitriones]]
- 2026-12-09: `/anfitriones` rediseñada: cada anfitrión con sus 4 últimas fotos, región en su color y filtro por categoría (`?categoria=`)
