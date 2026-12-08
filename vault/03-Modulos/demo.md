---
modulo: demo
estado: hecho
depende_de: [compartido]
tags: [modulo]
---
# demo

## Propósito
Llenar la base local con datos que parecen reales para poder ver y probar la app como una red social con vida: fotos de los lugares, anfitriones, viajeros, experiencias, solicitudes, chats, reseñas, avisos, verificaciones pendientes y un reporte. **Solo para desarrollo** (perfil `dev`); nunca corre en producción. Ver [[ADR-0008 Datos demo solo en desarrollo]].

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/demo/`
  - `DatosDemo`: `ApplicationRunner` con `@Profile("dev")` y `@Order(100)`. Escribe con `JdbcTemplate` (SQL directo).
  - `ContenidoDemo`: records que leen `demo.json`; `Foto.credito()` arma el crédito (máx. 120 caracteres).
  - `DocumentoDemo`: genera imágenes falsas de DNI y selfie marcadas como "DOCUMENTO DE DEMOSTRACIÓN".
- Contenido: `backend/datos-demo/`
  - `demo.json`: 8 anfitriones (con sus plantillas de oferta), 8 viajeros, reseñas y guiones de chat.
  - `fotos/*.jpg` (36 fotos de Wikimedia Commons, 1280 px) y `creditos.json` (`{ slug: [{archivo, autor, licencia, fuente}] }`; la primera es la portada).
  - `publicaciones.json` (`{ usuario: [{dias, lugar, fotos, texto}] }`, 41 publicaciones de los 8 anfitriones) con fotos propias en `fotos/publicaciones/` (37 de Commons) o de los lugares; créditos en `creditos-publicaciones.json` (`{ archivo: {autor, licencia, fuente} }`).
- Configuración (`application-dev.yml`): `app.demo.activo` (`APP_DEMO_ACTIVO`, por defecto `true`) y `app.demo.carpeta` (`APP_DEMO_CARPETA`, por defecto `./datos-demo`).

## Qué carga
1. **Fotos de lugares**, solo en los lugares que aún no tienen ninguna, con su crédito en `lugar_foto.credito`.
2. **Personas y actividad**, solo si no existe la cuenta `rosa@demo.turismomach.local` (es la marca):
   - Anfitriones verificados (solicitud APROBADA, fila en `anfitrion` y sus lugares).
   - Por cada plantilla de oferta: una pasada (con solicitudes COMPLETADAS, reseñas y chat) y dos futuras (con ACEPTADAS y PENDIENTES).
   - Escenarios para recorrer la app:
     - **sofia** (viajera): planes aceptados, uno pendiente, uno completado y reseñado, y otro completado sin reseñar con aviso sin leer.
     - **rosa** (anfitriona): solicitudes pendientes de emma y camila.
     - **mateo**: chat con juan que pide pagar por Yape, y un reporte de FRAUDE.
     - **camila** y **diego**: verificaciones pendientes para el admin.
3. **Experiencias futuras**: si quedan menos de 12, programa más (así los datos no "caducan").
4. **Publicaciones de los anfitriones** ([[publicaciones]]), solo si todavía no hay ninguna: copia cada foto al almacenamiento y agrega al final del texto el crédito ("Foto: autor (licencia), Wikimedia Commons.").

## Cuentas demo
Correo `<usuario>@demo.turismomach.local` (sofia, mateo, emma, lucas, camila, olivia, diego, ana; anfitriones rosa, juan, valentin, lucia, marco, elena, teodoro, nilda). Contraseña: la misma del ADMIN inicial (`app.identidad.admin-inicial.password` en `backend/config/application-dev.yml`).

## Empezar de cero
1. Detén el backend.
2. Borra y vuelve a crear la base `turismomach` (Flyway recrea el esquema, la extensión PostGIS y los 14 lugares de `V5__lugares_puno.sql`).
3. Opcional: borra `backend/almacenamiento-local/publico/` y `privado/` para no dejar fotos huérfanas.
4. Arranca el backend: se crea el ADMIN inicial y `DatosDemo` carga todo otra vez.

Para desactivarlo sin borrar nada: `APP_DEMO_ACTIVO=false`.

## Notas no obvias
- Ningún módulo depende de `demo` y `demo` no usa clases internas de otros: escribe en las tablas con SQL. Si cambia el esquema de un módulo, puede hacer falta ajustar `DatosDemo`.
- Las fotos son de Wikimedia Commons con licencias CC; el crédito se ve bajo la foto en el detalle del lugar. Las fotos de las ofertas demo son copias de las del lugar.
- Los nombres son ficticios. No se usan fotos de personas reales: los avatares son iniciales.

## Pendientes
- Nada para el MVP.

## Historial
- 2026-12-07: módulo creado con fotos de Commons y datos completos de demostración
- 2026-12-07: publicaciones de los anfitriones (41, con 52 fotos)
