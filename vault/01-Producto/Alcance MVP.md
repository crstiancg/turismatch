---
tags: [producto]
---
# Alcance del MVP

## Entra
- Registro y login (correo + contraseña, y Google), roles y permisos → [[identidad]]
- Perfil público de usuario → [[usuarios]]
- Catálogo de lugares del Perú administrado desde el panel, con mapa (los datos demo empiezan por Puno) → [[lugares]]
- Solicitud y verificación de anfitriones → [[anfitriones]]
- Ofertas de anfitriones ligadas a un lugar (fecha, cupos, precio referencial) → [[ofertas]]
- Publicaciones de fotos en el perfil del anfitrión (anuncios, sus grupos, sus recorridos) → [[publicaciones]]. Se adelantó de la fase 2 a pedido del usuario; solo en el perfil.
- Solicitudes de viajeros a ofertas (aceptar o rechazar, control de cupos) → [[solicitudes]]
- Chat entre viajero y anfitrión → [[chat]]
- Reseñas tras una experiencia completada → [[resenas]]
- Reportes y moderación → [[moderacion]]
- Avisos por correo → [[notificaciones]]
- Español e inglés

## No entra todavía
- **Pagos**: viajero y anfitrión acuerdan el pago directamente; la plataforma conecta y da confianza.
- App móvil nativa (el MVP es web responsive).
- Publicaciones en el inicio, me gusta, comentarios y seguir personas. Los viajeros no publican.
- Login por OTP de teléfono (cuesta por SMS).
- Redis, Kafka, buscador dedicado, Kubernetes.

## Orden de construcción
Detalle de cada paso en [[Hoja de ruta]].

0. Cimientos: estructura, configuración y un "hola mundo" funcionando de punta a punta
1. [[identidad]] + [[usuarios]]
2. [[lugares]]
3. [[anfitriones]]
4. [[ofertas]]
5. [[solicitudes]] + [[notificaciones]]
6. [[chat]]
7. [[resenas]] + [[moderacion]]
