---
tags: [adr]
estado: aceptada
fecha: 2026-12-07
---
# ADR-0006 Token mínimo y permisos leídos en cada petición

**Contexto.** La idea inicial era guardar los permisos dentro del JWT de acceso. Pero el admin necesita que suspender una cuenta, quitar un rol o aprobar a un anfitrión tenga efecto **ya**: con los permisos en el token, la persona los conservaría hasta que venza (15 minutos), y un anfitrión recién aprobado tendría que volver a entrar.

**Decisión.** El JWT lleva solo `sub` (id de la cuenta) e `iat`. En cada petición, `FiltroJwt` obtiene roles, permisos, estado y `credencialesCambiadasEn` desde `CuentasEnCache` (Caffeine, 1 minuto). Todo cambio de roles, estado o contraseña invalida la entrada al momento y otra vez al terminar la transacción. Un token emitido antes de `credencialesCambiadasEn` no vale. Las *authorities* son los permisos más `ROLE_<rol>`.

**Consecuencias.**
- Suspender, cambiar roles o cambiar la contraseña tiene efecto en la siguiente petición, sin listas negras de tokens.
- Una consulta a la base como máximo por cuenta y por minuto. Con varias réplicas, la caché de cada una se invalida solo en esa réplica: hasta 1 minuto de retraso entre instancias. Si llega a importar, se pasa a Redis o a un evento de invalidación.
- El frontend no lee permisos del token: los pide a `GET /api/yo`.
