---
tags: [inicio]
---
# turismomach — Inicio

Mapa del vault. Toda sesión de trabajo empieza aquí.

## Producto
- [[Vision]]
- [[Roles y permisos]]
- [[Alcance MVP]]
- [[Hoja de ruta]]: los 10 pasos hasta el piloto en Puno, y la fase 2

## Arquitectura
- Instalación para desarrolladores: `INSTALACION.md`, en la raíz del repositorio
- [[Stack]]
- [[Estructura del repositorio]]
- [[Convenciones backend]]
- [[Convenciones frontend]]
- [[Despliegue demo]]: el entorno para mostrarle la app al cliente
- Decisiones:
  - [[ADR-0001 Monolito modular con Spring Modulith]]
  - [[ADR-0002 PostgreSQL con PostGIS]]
  - [[ADR-0003 Una cuenta con roles]]
  - [[ADR-0004 Desarrollo local sin Docker]]
  - [[ADR-0005 Identidad y perfil en un solo módulo]]
  - [[ADR-0006 Token mínimo y permisos leídos en cada petición]]
  - [[ADR-0007 Tiempo real con WebSocket STOMP]]
  - [[ADR-0008 Datos demo solo en desarrollo]]
  - [[ADR-0009 Panel admin como aplicación aparte]]
  - [[ADR-0010 Publicaciones en un módulo propio]]
  - [[ADR-0011 Portada en la raíz y el inicio en su propia ruta]]
  - [[ADR-0012 Paleta de identidad de la portada]]
  - [[ADR-0013 Entorno demo para el cliente]]
  - [[ADR-0014 Base de datos en Docker como opción de desarrollo]]
  - [[ADR-0015 La app con los colores de la portada]]
  - [[ADR-0016 Acceso solo con cuenta, bienvenida y categorías]]
  - [[ADR-0017 Datos personales para ser anfitrión]]
  - [[ADR-0018 Publicaciones en el inicio]]
  - [[ADR-0019 Seguir y buscar anfitriones]]
  - [[ADR-0020 Fotos rápidas]]

## Módulos

| Módulo | Estado | Responsabilidad |
|---|---|---|
| [[identidad]] | por probar | Registro, login, tokens, roles, permisos y perfil público |
| [[usuarios]] | fusionado | Ahora es parte de identidad (ADR-0005) |
| [[lugares]] | por probar | Catálogo curado por el admin: región → ciudad → lugar |
| [[categorias]] | por probar | Lista cerrada de gustos (admin), bienvenida y «Para ti» |
| [[anfitriones]] | por probar | Solicitud y verificación para ser anfitrión |
| [[ofertas]] | por probar | Lo que un anfitrión ofrece en un lugar |
| [[solicitudes]] | por probar | Viajero pide unirse a una oferta; control de cupos |
| [[chat]] | por probar | Conversaciones viajero ↔ anfitrión en tiempo real |
| [[resenas]] | por probar | Calificaciones después de una experiencia |
| [[publicaciones]] | por probar | Fotos del anfitrión en su perfil, como en Instagram |
| [[moderacion]] | por probar | Reportes y acciones del admin |
| [[notificaciones]] | por probar | Correos y avisos a partir de eventos |
| [[sistema]] | por probar | Estado de la API (paso 0) y tablero del admin (paso 7) |
| [[demo]] | hecho | Datos de demostración solo en desarrollo: fotos reales, personas y actividad |

"Por probar" = backend probado con tests de integración y frontend completo (typecheck, lint, Vitest y build), pero aún sin recorrer en el navegador.

Estados posibles: `planificado` → `en progreso` → `por probar` → `hecho`.

## Bitácora
- [[2026-12-07]] — definición del MVP, roles, vault, referencia, **paso 0 (cimientos)** y backend y frontend de los pasos 1–7
- [[2026-12-08]] — todo el Perú en el catálogo y los datos demo
- [[2026-12-09]] — portada en oscuro, la app con los colores de la portada y **acceso solo con cuenta, bienvenida y categorías**

## Cómo se usa este vault
- Cada módulo tiene una nota en `03-Modulos/` con: dónde está su código, sus tablas, endpoints, eventos, permisos y pendientes. La idea es ir directo al archivo correcto sin leer todo el código.
- Al terminar un cambio se actualiza la nota del módulo y se agrega una entrada en `04-Bitacora/`.
- Las decisiones de arquitectura se registran como ADR en `02-Arquitectura/Decisiones/`.
- Plantillas en `Plantillas/`. En Obsidian: *Ajustes → Plantillas → Ubicación de la carpeta de plantillas* = `Plantillas`.
