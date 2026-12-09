---
tags: [producto, seguridad]
---
# Roles y permisos

Modelo RBAC: **una sola cuenta por persona**, con uno o más roles; cada rol agrupa permisos. Ver [[ADR-0003 Una cuenta con roles]].

## Roles

| Rol | Cómo se obtiene | Dónde trabaja |
|---|---|---|
| `VIAJERO` | Automático al registrarse | App web |
| `ANFITRION` | Un admin aprueba su solicitud de verificación (ver [[anfitriones]]). Conserva `VIAJERO` | App web |
| `ADMIN` | Lo asigna otro admin. El primero se crea por *seed* al desplegar | Panel `/admin` |

A futuro, sin cambiar el modelo: roles más finos para el equipo, como `MODERADOR` (solo reportes) o `EDITOR_LUGARES`.

## Permisos

| Permiso | Público | VIAJERO | ANFITRION | ADMIN |
|---|---|---|---|---|
| Ver lugares, ofertas, perfiles y reseñas (lectura pública de la API, sin permiso; en la web, sin cuenta solo se ve la portada y la vista previa de una salida: [[ADR-0016 Acceso solo con cuenta, bienvenida y categorías]]) | ✅ | ✅ | ✅ | ✅ |
| `lugar:gestionar` | | | | ✅ |
| `categoria:gestionar` (la lista de [[categorias]]) | | | | ✅ |
| `oferta:publicar` (propias) | | | ✅ | |
| `publicacion:crear` (fotos en su perfil; edita y borra solo las suyas) | | | ✅ | |
| `anfitrion:solicitar` | | ✅ | | |
| `anfitrion:verificar` | | | | ✅ |
| `solicitud:crear` (el anfitrión lo tiene porque conserva VIAJERO) | | ✅ | ✅ | |
| `solicitud:responder` (de sus ofertas) | | | ✅ | |
| `chat:usar` (solo participantes) | | ✅ | ✅ | |
| `resena:crear` (tras experiencia completada) | | ✅ | (por VIAJERO) | |
| `reporte:crear` | | ✅ | ✅ | |
| `reporte:resolver` | | | | ✅ |
| `usuario:gestionar` (suspender, asignar roles) | | | | ✅ |

## Implementación
- Tablas: `rol`, `permiso`, `rol_permiso`, `cuenta_rol` (módulo [[identidad]], `V3__identidad.sql`). Los permisos de cada rol viven en la base de datos, así se ajustan sin redeploy. Son 13 permisos (`publicacion:crear` llegó en `V13__publicaciones.sql` y `categoria:gestionar` en `V16__categorias.sql`).
- El JWT lleva **solo** el id de la cuenta (`sub`) y la fecha de emisión. Roles, permisos y estado se leen en cada petición desde `CuentasEnCache` (Caffeine, 1 minuto), que se invalida en cada cambio: suspender o quitar un rol tiene efecto inmediato, sin esperar a que venza el token.
- *Authorities* de Spring: los permisos y además `ROLE_<rol>` (para `hasRole('ADMIN')`).
- Endpoints protegidos con `@PreAuthorize("hasAuthority('oferta:publicar')")`.
- Las reglas de propiedad ("solo sus ofertas", "solo participantes del chat") se validan en la capa de servicio de cada módulo, no en el token.
- Un usuario suspendido no puede iniciar sesión y sus tokens de refresco se revocan.

## Historial
- 2026-12-07: tabla corregida con lo implementado (11 permisos; las lecturas públicas no son permisos) y cómo se cargan las authorities
- 2026-12-07: `publicacion:crear` para el anfitrión ([[publicaciones]])
- 2026-12-09: `categoria:gestionar` (V16) y la regla de la web: sin cuenta solo la portada
