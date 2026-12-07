---
tags: [adr]
estado: aceptada
fecha: 2026-12-07
---
# ADR-0003 Una cuenta con roles

**Contexto.** Hay tres tipos de usuario: administrador, viajero y anfitrión. Un anfitrión también puede viajar.

**Decisión.** Una sola cuenta por persona con roles acumulables (`VIAJERO`, `ANFITRION`, `ADMIN`). `ANFITRION` se obtiene solo tras la verificación de un admin.

**Consecuencias.** Nadie necesita dos cuentas; la verificación funciona como filtro de seguridad. Detalle en [[Roles y permisos]].
