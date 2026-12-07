---
tags: [adr]
estado: aceptada
fecha: 2026-12-07
---
# ADR-0005 Identidad y perfil en un solo módulo

**Contexto.** El diseño inicial separaba `identidad` (cuenta, contraseña, sesión, roles) de `usuarios` (perfil público). Al construir el paso 1, las dos partes resultaron inseparables en la práctica: el registro crea la cuenta **y** el perfil en la misma transacción, `GET /api/yo` devuelve datos de ambos, y lo que otros módulos necesitan de una persona (`PersonaResumen`: nombre y foto) sale del perfil pero se pide por id de cuenta.

**Decisión.** Un solo módulo `identidad` con las tablas `cuenta` y `perfil`. Los demás módulos usan solo `IdentidadApi` (`resumenes`, `email`, `tieneRol`, `asignarRol`, `suspender`…).

**Consecuencias.**
- Sin evento `CuentaRegistrada → crear perfil`: el perfil nunca falta, ni siquiera por un instante.
- Un solo módulo que conocer para todo lo de "personas"; `PerfilService` y los servicios de autenticación quedan separados por clase (SRP), no por módulo.
- Si más adelante el perfil crece mucho (seguidores, publicaciones), se puede volver a separar: los demás módulos no cambian porque solo ven `IdentidadApi`.
