---
tags: [producto, plan]
actualizado: 2026-12-07
---
# Hoja de ruta

Cada paso termina con algo **usable de punta a punta** (backend + frontend + tests) y con su nota de módulo actualizada. Alcance detallado en [[Alcance MVP]].

| Paso | Qué | Estado |
|---|---|---|
| 0 | Cimientos | ✅ hecho |
| 1 | Identidad y usuarios | 🧪 backend y frontend hechos · falta recorrerlo en el navegador |
| 2 | Lugares | 🧪 backend y frontend hechos · falta recorrerlo en el navegador |
| 3 | Anfitriones | 🧪 backend y frontend hechos · falta recorrerlo en el navegador |
| 4 | Ofertas | 🧪 backend y frontend hechos · falta recorrerlo en el navegador |
| 5 | Solicitudes y notificaciones | 🧪 backend y frontend hechos · falta recorrerlo en el navegador |
| 6 | Chat | 🧪 backend y frontend hechos · falta recorrerlo en el navegador |
| 7 | Reseñas y moderación | 🧪 backend y frontend hechos · falta recorrerlo en el navegador |
| 8 | Pulido para lanzar | ⏭️ siguiente |
| 9 | Producción | |
| 10 | Piloto en Puno | |

---

## Paso 0: Cimientos ✅
Backend Spring Boot 4.2 + Modulith, frontend Next 16 (es/en), PostgreSQL 17 + PostGIS local, almacenamiento local/S3, seguridad base, contrato OpenAPI → TypeScript, CI y vault. Ver [[2026-12-07]].

## Paso 1: Identidad y usuarios → [[identidad]], [[usuarios]]
**Backend**
- Tablas de cuentas, roles, permisos y tokens. Se cargan los 3 roles y los 11 permisos ([[Roles y permisos]]).
- Registro, login, refresh en cookie httpOnly (con rotación y detección de reuso), logout, "olvidé mi contraseña" y `/me`.
- Rate limit por IP, bloqueo tras 5 fallos y `@StrongPassword`.
- `PermisosEfectivos` como única fuente de verdad. Primer ADMIN creado al arrancar.
- Perfil público: nombre, foto, bio, idiomas, ciudad.
- Envío de correo detrás de una interfaz: en desarrollo va al log; en producción, Resend.
- Admin: listar usuarios, suspender o reactivar, asignar roles.

**Frontend**
- Registro → login → recuperar contraseña.
- Sesión: access token en memoria y refresh por cookie. Rutas protegidas y menú según el rol.
- "Mi perfil" (editar y foto). Panel `/admin` (solo ADMIN) con la lista de usuarios.

**Hecho cuando:** una persona se registra, entra y edita su perfil; el admin la ve y la puede suspender.

> Decisión (2026-12-07): la verificación del correo con código de 6 dígitos y el login con Google quedan para después del MVP.

## Paso 2: Lugares → [[lugares]]
**Backend**
- Región → ciudad → lugar, con categorías. Ubicación con PostGIS. Altitud y consejos (clima, altura, cómo llegar).
- Fotos y estado borrador/publicado.
- Búsqueda por texto (tolera tildes y errores) y por cercanía.
- Carga inicial con 10–15 lugares de Puno.

**Frontend**
- Admin: crear y editar lugares marcando el punto en un mapa, y subir y ordenar fotos.
- Público: listado con filtros y mapa (MapLibre + OpenStreetMap).
- Página `/lugares/[slug]` con galería e información práctica, optimizada para Google (metadatos y sitemap).

**Hecho cuando:** el admin publica "Lago Titicaca" con fotos y aparece en el mapa y en su página pública.

## Paso 3: Anfitriones → [[anfitriones]]
**Backend**
- Solicitud de verificación: foto del DNI y selfie en almacenamiento **privado**, con URL firmada de corta duración.
- El admin aprueba (con lo que la cuenta recibe el rol ANFITRION) o rechaza con una observación.
- Perfil de anfitrión: idiomas, especialidades y lugares que conoce.

**Frontend**
- "Quiero ser anfitrión" (formulario y estado de mi solicitud).
- Admin: cola de verificaciones con visor de documentos.
- Perfil público con insignia de **verificado**, y en cada lugar, "anfitriones que conocen este lugar".

**Hecho cuando:** un viajero solicita, el admin lo aprueba y su perfil aparece verificado en los lugares que conoce.

## Paso 4: Ofertas → [[ofertas]]
**Backend**
- Oferta ligada a un lugar: título, descripción, fecha y hora (UTC, mostrada en la zona del lugar), duración, cupos, precio referencial, punto de encuentro, idiomas y fotos.
- Estados (borrador, publicada, cerrada, cancelada) y búsqueda por lugar, fecha y cercanía.

**Frontend**
- Anfitrión: "Mis ofertas" (crear, editar, publicar, cancelar).
- Público: ofertas en la página de cada lugar, página propia de cada oferta y "Explorar" con las próximas.

**Hecho cuando:** un anfitrión publica "Atardecer en los Uros, sábado 5 p. m., 6 cupos" y cualquiera la encuentra.

## Paso 5: Solicitudes y notificaciones → [[solicitudes]], [[notificaciones]]
**Backend**
- El viajero solicita (número de personas y mensaje); el anfitrión acepta o rechaza.
- Control **atómico** de cupos: se reservan cuando el anfitrión **acepta** (no al pedir), con un UPDATE condicional. Cancelar, y el anfitrión marca la experiencia como completada.
- Precio referencial solo en soles (PEN).
- `notificaciones` escucha los eventos y envía correos, además de avisos dentro de la app.

**Frontend**
- Botón "Quiero unirme" y "Mis solicitudes" (viajero).
- Bandeja de solicitudes (anfitrión).
- Campanita de avisos.

**Hecho cuando:** dos viajeros piden cupo, el anfitrión acepta a uno, ambos reciben su aviso y los cupos cuadran.

## Paso 6: Chat → [[chat]]
**Backend**
- La conversación se abre al aceptar una solicitud.
- Mensajes en **tiempo real** (WebSocket STOMP, como en la referencia), con leído/no leído y límites contra spam.

**Frontend**
- `/mensajes`: bandeja y conversación en vivo, con contador de no leídos.

**Hecho cuando:** viajero y anfitrión coordinan el punto de encuentro por chat en tiempo real.

## Paso 7: Reseñas y moderación → [[resenas]], [[moderacion]]
**Backend**
- Reseña (1–5 y texto) tras una experiencia completada, con promedio en el perfil.
- Reportes de usuarios, ofertas, reseñas o mensajes. El admin oculta contenido o suspende cuentas.
- Auditoría de las acciones del admin.

**Frontend**
- Dejar reseña y ver reseñas en el perfil del anfitrión. Botón "Reportar".
- Admin: cola de reportes y un tablero con cifras básicas.

**Hecho cuando:** un viajero reseña al anfitrión y el admin puede atender un reporte de punta a punta.

## Paso 8: Pulido para lanzar
- ✅ Portada para quien llega por primera vez, adelantada a pedido del usuario el 2026-12-07 ([[ADR-0011 Portada en la raíz y el inicio en su propia ruta]]). Al hacer las páginas legales, enlazarlas desde su pie.
- Diseño final de pantallas (prototipo previo), versión móvil impecable y accesibilidad.
- Rendimiento: imágenes optimizadas, sin consultas N+1 y presupuesto de consultas por endpoint.
- SEO: sitemap e imágenes para compartir en redes. Traducción completa al inglés.
- Páginas legales: términos de uso y privacidad (Ley 29733 de protección de datos personales). Revisar la Ley 28529 del guía de turismo ([[Vision]]).
- Pruebas E2E con Playwright de los flujos clave.

## Paso 9: Producción
> Adelanto: hay un entorno demo para el cliente (compose en Dokploy con MinIO y datos de prueba, [[Despliegue demo]]). No cubre este paso: faltan respaldos, R2/CDN, correo real y CI/CD.

- Dockerfile del backend y del frontend, y compose o servicio gestionado.
- Servidor y dominio con HTTPS. PostgreSQL + PostGIS con **respaldos automáticos**.
- Cloudflare R2/S3 + CDN para fotos. Resend con dominio verificado.
- CI/CD que despliega al hacer merge. Monitoreo: logs, Actuator y alertas.

## Paso 10: Piloto en Puno
- Cargar los lugares reales y reclutar y verificar 10–20 anfitriones.
- Pruebas con viajeros reales y ajustes.
- Lanzamiento aprovechando una fecha fuerte (Candelaria, febrero).

---

## Después del MVP (fase 2)
- **Pagos** (Culqi / Mercado Pago / Niubiz, con Yape), después de la revisión legal.
- Login con Google, y app móvil (Expo / React Native).
- Feed social: publicaciones en el inicio, me gusta, comentarios y seguir personas y lugares. (Las publicaciones en el perfil del anfitrión ya están: [[publicaciones]].)
- Chat grupal por oferta. Reseñas en ambos sentidos.
- Más ciudades y regiones. Quechua y aimara.
- Escala cuando haga falta: Redis, buscador dedicado y réplicas de lectura.

## Historial
- 2026-12-07: backend de los pasos 1–7 hecho y probado (33 tests de integración y límites de módulos). Sin código de verificación de correo ni Google en el MVP; chat por WebSocket; solo PEN; el anfitrión marca la experiencia como completada.
- 2026-12-07: frontend de los pasos 1–7 (todas las pantallas, chat y avisos en vivo, panel admin). Typecheck, lint, Vitest (18) y build pasan; falta el recorrido en el navegador.
- 2026-12-07: adelantado de la fase 2, a pedido del usuario: publicaciones de fotos en el perfil del anfitrión ([[publicaciones]]) y perfil al estilo de Instagram.
