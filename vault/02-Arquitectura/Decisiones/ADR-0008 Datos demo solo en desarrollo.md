---
tags: [adr]
estado: aceptada
fecha: 2026-12-07
---
# ADR-0008 Datos demo solo en desarrollo

**Contexto.** Con la base vacía la app no se podía evaluar: sin fotos, personas ni actividad, el inicio y el panel admin no mostraban nada y no se entendía para qué servían. El usuario pidió datos de prueba completos y fotos reales de los lugares.

**Decisión.**
- Un módulo `demo` con un `ApplicationRunner` que solo existe con el perfil `dev` y carga contenido de `backend/datos-demo/` (JSON y fotos).
- Escribe con SQL directo (`JdbcTemplate`) en vez de usar los servicios: así no obliga a abrir APIs públicas solo para sembrar datos ni dispara correos y eventos.
- Es idempotente: la cuenta `rosa@demo.turismomach.local` marca que ya se cargó. Además, mantiene al menos 12 experiencias futuras.
- Fotos de Wikimedia Commons con licencia libre, con autor y licencia guardados como crédito.
- No es una migración de Flyway: las migraciones también corren en producción.

**Consecuencias.**
- La app se puede recorrer como viajero, anfitrión y admin desde el primer arranque.
- Si cambia el esquema de un módulo, `DatosDemo` puede romperse; se nota al arrancar en local.
- El repositorio pesa unos 8 MB más por las fotos.
- Las cuentas demo usan la contraseña del ADMIN inicial: nunca deben existir fuera de desarrollo, y por eso el runner exige el perfil `dev`.
