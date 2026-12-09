---
modulo: chat
estado: por probar
depende_de: [identidad, solicitudes]
tags: [modulo]
---
# chat

> [!warning] Apagado hasta nuevo aviso (2026-12-09)
> Por pedido del usuario, el chat no se muestra en la app: `CHAT_ACTIVO = false` en `frontend/src/lib/funciones.ts`. Sin "Mensajes" en el menú ni en la cabecera, `/mensajes` lleva al inicio, sin botones al chat en planes, bandeja ni detalle de la salida, y la columna de la derecha muestra los avisos (`features/avisos/avisos-acoplados.tsx`). El backend sigue igual (las conversaciones se siguen abriendo al aceptar). Para volver: `CHAT_ACTIVO = true` y revisar los textos que se cambiaron para no hablar de mensajes (ver la bitácora del 2026-12-09).

## Propósito
Conversación entre viajero y anfitrión para coordinar una experiencia. Se abre sola cuando el anfitrión **acepta** la solicitud.

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/chat/`
  - Raíz (API pública): `ChatApi`, `MensajeInfo`, evento `MensajeEnviado`
  - `api/`: `ConversacionesController`
  - `application/`: `ChatService` (bandeja, mensajes, envío, leídos, anti-spam, listener `SolicitudAceptada`), `ChatApiImpl`
  - `domain/`: `Conversacion`, `Mensaje`
  - `infrastructure/`: `ConversacionRepository`, `MensajeRepository` (no leídos y últimos mensajes en consultas agrupadas)
- WebSocket (fuera del módulo, lo usan chat y notificaciones): `config/websocket/WebSocketConfig`, `AutenticacionStomp`
- Migración: `V10__chat.sql`
- Tests: `backend/src/test/java/pe/turismomach/chat/ChatTest.java` (servidor real + cliente STOMP)

## Modelo (tablas)
- `conversacion`: solicitud_id (único), oferta_titulo, viajero_id, anfitrion_id, ultimo_mensaje_en, `viajero_leido_hasta`, `anfitrion_leido_hasta`
- `mensaje`: conversacion_id, autor_id, texto (≤ 2000), `oculto` (moderación), created_at

## API (endpoints)
Con sesión (`chat:usar`, solo participantes; una conversación ajena responde 404):
- `GET /api/conversaciones` (bandeja con último mensaje y no leídos) · `GET /api/conversaciones/no-leidos`
- `GET /api/conversaciones/{id}/mensajes?antesDe&tamano` (del más nuevo al más antiguo; cursor por fecha)
- `POST /api/conversaciones/{id}/mensajes` (`{texto}`) · `POST /api/conversaciones/{id}/leer`

## WebSocket
- Endpoint `ws://<backend>/ws` (STOMP, sin SockJS). En el CONNECT: cabecera STOMP `Authorization: Bearer <access token>`.
- Suscribirse a `/user/queue/mensajes` (mensajes de chat) y `/user/queue/notificaciones` ([[notificaciones]]).
- Los clientes **no envían** por STOMP (SEND rechazado): escriben por REST.

## Eventos
- Publica: `MensajeEnviado(conversacionId, mensajeId, autorId, destinatarioId, ofertaTitulo)` → [[notificaciones]] crea un aviso por conversación (no uno por mensaje)
- Escucha: `SolicitudAceptada` → crea la conversación (idempotente)

## API pública (`ChatApi`)
`mensaje(id)` y `ocultarMensaje(id)` (las usa [[moderacion]]), `contarConversaciones()`.

## Frontend
- `features/chat/`:
  - `mensajes.tsx` (`/mensajes?c=<id>`): dos paneles en escritorio y uno en el celular.
  - `agrupar-mensajes.ts` (+ test): bloques con fecha y hora centradas cuando pasan más de 15 min, y rachas seguidas de la misma persona (esquinas unidas; avatar del otro solo junto a su último mensaje). "Enviado" bajo tu último mensaje: no hay confirmación de lectura en la API.
  - `lista-conversaciones.tsx` y `conversacion.tsx`: la bandeja y una conversación (cabecera, mensajes, caja). Las usan la página y el panel flotante; `compacta` y `acciones` adaptan la conversación a la ventana pequeña. Enter envía y Shift+Enter salta de línea; botón de reportar en los mensajes del otro.
  - `mensajes-acoplados.tsx` + `panel-mensajes.tsx`: **mensajes siempre a mano en escritorio, como en LinkedIn**. Con sesión y `chat:usar`, y no dentro de `/mensajes`. Desde 1600 px (`(min-width: 100rem)`) es una **columna fija a la derecha** de arriba abajo, espejo de la barra izquierda: no tapa el contenido. Se puede ocultar (se recuerda en `localStorage`, `turismomach.mensajes-lateral-oculto`) y queda una barra abajo para volver a mostrarla. Entre 1024 y 1600 px es una barra abajo a la derecha que se abre en **una** ventana. Adentro: buscador (sin tildes ni mayúsculas) y bandeja. Al abrir una conversación desde la columna, **la columna se pliega**: arriba quedan siempre "Mensajes" y el buscador, con un botón para desplegar la lista (también se despliega al buscar o con la flecha ← del chat, que muestra los no leídos de las demás), y abajo, en el espacio de la columna, una **ventanita de chat estilo Messenger** (`ventana-chat.tsx`: pantalla completa, minimizar a su cabecera y cerrar; Esc la cierra). Al elegir otra persona, la lista se vuelve a plegar. El contenido de la página no se mueve. La columna conserva siempre su línea separadora (`border-l`): sin ella se veía mal. En la ventana flotante, la conversación ocupa la ventana con flecha para volver. Esc minimiza la ventana; al abrir una conversación el cursor queda en la caja. Se monta en `app/[lang]/(app)/layout.tsx` como hermano de la columna principal.
  - `use-chat.ts`: bandeja (`useBandeja(activa)`: el panel flotante la pide recién al abrirse), mensajes paginados hacia atrás (cursor `antesDe`, 40 por página), envío sin duplicar con lo que llega por WebSocket, marcar como leída.
  - `use-no-leidos.ts` (contador de la cabecera), `claves.ts`.
- El contador y el ícono de mensajes solo aparecen con el permiso `chat:usar`. El ADMIN no lo tiene: antes la cabecera pedía `/api/conversaciones/no-leidos` y recibía 403 en cada página.
- Los mensajes que llegan por STOMP se agregan a la caché de su conversación en `features/tiempo-real/conexion-tiempo-real.tsx`.

## Notas no obvias
- El empuje por WebSocket se hace **después del commit** (`compartido/transaccion/DespuesDelCommit`): nadie recibe un mensaje que no quedó guardado.
- El mensaje también se empuja al autor, para sus otras pestañas.
- Anti-spam: 30 mensajes por minuto por persona (Caffeine en memoria) → 429.
- Broker simple en memoria: sirve para una instancia. Con varias réplicas, cambiar a un relay STOMP (RabbitMQ).
- Latidos STOMP cada 20 s para detectar conexiones caídas (celulares con mala señal).
- SUBSCRIBE solo a `/user/queue/...`: evita escuchar colas de otras sesiones.
- El frontend se conecta **directo** al backend (`ws://localhost:8080/ws` en local), no por el rewrite de Next.

## Pendientes
- `POST /api/conversaciones/{id}/leer` con dos pedidos simultáneos (p. ej. dos pestañas) responde 409 por el bloqueo optimista. Es inofensivo (el otro sí marca), pero convendría una actualización atómica idempotente en el backend.
- Al leer una conversación, marcar también como leído su aviso MENSAJE_NUEVO (hoy se marcan por separado)

## Historial
- 2026-12-07: nota creada con el diseño inicial
- 2026-12-07: backend del paso 6 hecho y probado (incluida la entrega en vivo por STOMP)
- 2026-12-07: frontend hecho (typecheck, lint, Vitest y build pasan); falta recorrerlo en el navegador
- 2026-12-07: el contador de no leídos y el ícono de mensajes se muestran solo con `chat:usar` (el admin recibía 403)
- 2026-12-07: mensajería flotante tipo LinkedIn en escritorio (`chat-flotante.tsx`); la bandeja y la conversación pasan a ser piezas reutilizables
- 2026-12-07: el panel flotante pasa de dos ventanas a una sola (al usuario le pareció poco elegante); caja de escribir con el botón adentro
- 2026-12-07: en pantallas anchas los mensajes son una columna fija a la derecha, como en LinkedIn (`mensajes-acoplados.tsx`), con buscador
- 2026-12-07: la conversación se dibuja como Messenger (fechas entre bloques, rachas, avatar pequeño, "Enviado") y en la columna se abre en una ventanita propia; "marcar como leída" se envía una sola vez por mensaje nuevo (dos a la vez daban 409)
- 2026-12-07: con un chat abierto se oculta la columna de mensajes (pedido del usuario); al cerrarlo vuelve
- 2026-12-07: flecha ← en la cabecera del chat para volver a la bandeja, con los no leídos de las demás conversaciones
- 2026-12-07: con un chat abierto la columna ya no desaparece: se pliega dejando "Mensajes" y el buscador arriba para desplegar la lista
- 2026-12-09: apagado en el frontend hasta nuevo aviso (`CHAT_ACTIVO`); su columna de la derecha la ocupan los avisos
- 2026-12-09: la portada y el registro ya no prometen chat ("Conversa antes de ir" y el celular con mensajes pasaron a "¡Vas!" con hora y punto de encuentro); si se reactiva, volver a contarlo ahí
