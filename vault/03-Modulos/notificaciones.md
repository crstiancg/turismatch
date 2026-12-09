---
modulo: notificaciones
estado: por probar
depende_de: [identidad, anfitriones, solicitudes, chat, resenas]
tags: [modulo]
---
# notificaciones

## Propósito
Convertir eventos de otros módulos en avisos dentro de la app (campanita, en vivo por WebSocket) y correos en los momentos importantes. **Nadie depende de este módulo.**

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/notificaciones/`
  - `api/`: `NotificacionesController`
  - `application/`: `NotificacionesService` (bandeja + empuje WebSocket), `OyenteDeEventos` (todos los listeners), `Correos` (textos de correo), `NotificacionesProperties`
  - `domain/`: `Notificacion`, `TipoNotificacion`
  - `infrastructure/`: `NotificacionRepository`
- Migración: `V9__notificaciones.sql`
- Probado dentro de `SolicitudesTest`

## Modelo (tablas)
- `notificacion`: cuenta_id, `tipo`, referencia_id (a qué enlaza), `contexto` (título de la oferta, nombre…), leida_en. **No guarda texto final.**

## Qué evento genera qué
| Evento | Aviso a | Tipo | Correo |
|---|---|---|---|
| `CuentaRegistrada` | la cuenta | BIENVENIDA | sí |
| `AnfitrionVerificado` | la cuenta | VERIFICACION_APROBADA | sí |
| `VerificacionRechazada` | la cuenta | VERIFICACION_RECHAZADA | sí |
| `SolicitudCreada` | anfitrión | SOLICITUD_RECIBIDA | sí |
| `SolicitudAceptada` | viajero | SOLICITUD_ACEPTADA | sí |
| `SolicitudRechazada` | viajero | SOLICITUD_RECHAZADA | no |
| `SolicitudCancelada` (porOferta) | viajero | SOLICITUD_CANCELADA_POR_OFERTA | sí |
| `SolicitudCancelada` (viajero) | anfitrión | SOLICITUD_CANCELADA_POR_VIAJERO | no |
| `SolicitudCompletada` | viajero | SOLICITUD_COMPLETADA | no |
| `MensajeEnviado` ([[chat]]) | destinatario | MENSAJE_NUEVO | no |
| `ResenaPublicada` ([[resenas]]) | anfitrión | RESENA_RECIBIDA | no |

## API (endpoints)
Con sesión: `GET /api/notificaciones` · `GET /api/notificaciones/no-leidas` · `POST /api/notificaciones/{id}/leer` · `POST /api/notificaciones/leer-todas`

WebSocket: cada aviso nuevo se empuja a `/user/queue/notificaciones` (ver [[chat]] para la conexión STOMP).

## Frontend
- `features/avisos/`: `avisos.ts` (texto y destino de cada tipo; un test exige texto en es y en para todos), `use-avisos.ts`, `lista-avisos.tsx` (`/avisos`). El contador está en `components/app/navegacion.tsx`.
- `features/tiempo-real/conexion-tiempo-real.tsx`: **una sola conexión STOMP por pestaña**, montada en el layout raíz. Valida cada mensaje con zod; un aviso invalida las consultas afectadas y muestra un toast (salvo MENSAJE_NUEVO, que ya se ve en el contador de mensajes). URL: `NEXT_PUBLIC_WS_URL` (por defecto `ws://localhost:8080/ws`).
- Los textos están en `avisos.tipos.*` de los diccionarios.

## Notas no obvias
- El texto lo arma el **frontend** con `tipo` + `contexto` desde sus diccionarios (`avisos.tipos.*`), así cada aviso sale en el idioma de quien lo lee. Los correos, por ahora, solo en español.
- Los listeners son `@ApplicationModuleListener`: corren después del commit del módulo que publicó, en otra transacción y de forma asíncrona; si fallan, el registro de eventos de Spring Modulith los guarda para reintentar. En los tests se esperan con Awaitility.
- En desarrollo los correos salen en la consola (`app.correo.proveedor=log`).
- El empuje por WebSocket se hace **después del commit** (`compartido/transaccion/DespuesDelCommit`, el mismo que usa [[chat]]): nadie recibe un aviso que no quedó guardado.

## Pendientes
- Correos en el idioma de la persona (guardar el idioma preferido en el perfil)
- Al leer una conversación, marcar también su aviso MENSAJE_NUEVO (ver [[chat]])

## Historial
- 2026-12-07: nota creada con el diseño inicial
- 2026-12-07: backend hecho con el paso 5 (bandeja, correos, listeners)
- 2026-12-07: el empuje por WebSocket pasa a hacerse después del commit (`DespuesDelCommit`)
- 2026-12-07: frontend hecho (typecheck, lint, Vitest y build pasan); falta recorrerlo en el navegador
- 2026-12-09: con el chat apagado, los avisos ocupan la columna de la derecha en escritorio (`features/avisos/avisos-acoplados.tsx`, fila compartida en `fila-aviso.tsx`) y salen del menú lateral; el aviso de mensaje nuevo lleva a los planes
