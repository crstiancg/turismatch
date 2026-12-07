---
tags: [adr]
estado: aceptada
fecha: 2026-12-07
---
# ADR-0007 Tiempo real con WebSocket STOMP

**Contexto.** El chat y los avisos tienen que llegar al instante (decisión del usuario: WebSocket en tiempo real, no polling). La referencia usa STOMP.

**Decisión.**
- Endpoint STOMP `/ws`, sin SockJS, con el broker simple de Spring y latidos cada 20 s.
- El access token va en la cabecera `Authorization` del frame CONNECT (`AutenticacionStomp`). SUBSCRIBE solo a `/user/queue/…`, y SEND rechazado.
- Los clientes **escriben por REST**: validación, permisos, límites y errores siguen el camino normal. El servidor empuja a `/user/queue/mensajes` y `/user/queue/notificaciones` **después del commit**.

**Consecuencias.**
- Un mensaje que no quedó guardado nunca llega a nadie; un fallo de WebSocket no pierde datos (la bandeja se recarga por REST).
- El broker en memoria sirve para una sola instancia. Con varias réplicas hay que cambiarlo por un relay STOMP (RabbitMQ) sin tocar los módulos.
- El frontend se conecta directo al backend (`ws://…:8080/ws`), no por el rewrite de Next.
