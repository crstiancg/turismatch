---
modulo: demo
estado: hecho
depende_de: [compartido]
tags: [modulo]
---
# demo

## Propósito
Llenar la base local con datos que parecen reales para poder ver y probar la app como una red social con vida: fotos de los lugares, anfitriones, viajeros, experiencias, solicitudes, chats, reseñas, avisos, verificaciones pendientes y un reporte. Corre en desarrollo (perfil `dev`) y en el entorno que se le muestra al cliente (perfil `demo`, ver [[Despliegue demo]]); nunca en el entorno público. Ver [[ADR-0008 Datos demo solo en desarrollo]] y [[ADR-0013 Entorno demo para el cliente]].

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/demo/`
  - `DatosDemo`: `ApplicationRunner` con `@Profile({"dev", "demo"})` y `@Order(100)`. Escribe con `JdbcTemplate` (SQL directo).
  - `ContenidoDemo`: records que leen `demo.json`; `Foto.credito()` arma el crédito (máx. 120 caracteres).
  - `DocumentoDemo`: genera imágenes falsas de DNI y selfie marcadas como "DOCUMENTO DE DEMOSTRACIÓN".
- Contenido: `backend/datos-demo/`
  - `demo.json`: 17 anfitriones de 8 regiones (con sus plantillas de oferta), 8 viajeros, reseñas y guiones de chat. **El orden de los anfitriones es el orden de verificación**: la lista pública (`/api/anfitriones`) va del más antiguo al más reciente, y la portada muestra los primeros 7; por eso se intercalan las regiones (Puno, Cusco, Arequipa, Loreto, Puno, Áncash, Ica, Lima, Amazonas…).
  - `fotos/*.jpg` (92 fotos de Wikimedia Commons de los 33 lugares, 1280 px en el lado largo) y `creditos.json` (`{ slug: [{archivo, autor, licencia, fuente}] }`; la primera es la portada).
  - `fotos/personas/<usuario>.jpg`: un retrato por persona demo (17 anfitriones y 8 viajeros). Son **personas que no existen**, generadas con IA (FLUX.1-schnell, Apache 2.0); detalle en `fotos/personas/LEEME.md`.
  - `publicaciones.json` (`{ usuario: [{dias, lugar, fotos, texto}] }`, 69 publicaciones de los 17 anfitriones) con fotos propias en `fotos/publicaciones/` (40 de Commons) o de los lugares; créditos en `creditos-publicaciones.json` (`{ archivo: {autor, licencia, fuente} }`).
- Configuración (`application-dev.yml` y `application-demo.yml`): `app.demo.activo` (`APP_DEMO_ACTIVO`, por defecto `true`) y `app.demo.carpeta` (`APP_DEMO_CARPETA`; `./datos-demo` en `dev` y `/app/datos-demo` en la imagen Docker).

## Qué carga
1. **Fotos de lugares**, solo en los lugares que aún no tienen ninguna, con su crédito en `lugar_foto.credito`.
2. **Personas y actividad**, solo si no existe la cuenta `rosa@demo.turismomach.local` (es la marca). Si ya existe, carga solo los **anfitriones de `demo.json` que aún no tienen cuenta**, con sus experiencias, solicitudes, chats y reseñas de los viajeros que ya están (`Carga.anfitrionesQueFaltan`). Así se suman anfitriones nuevos sin borrar la base:
   - Anfitriones verificados (solicitud APROBADA, fila en `anfitrion` y sus lugares).
   - Por cada plantilla de oferta: una pasada (con solicitudes COMPLETADAS, reseñas y chat) y dos futuras (con ACEPTADAS y PENDIENTES).
   - Escenarios para recorrer la app:
     - **sofia** (viajera): planes aceptados, uno pendiente, uno completado y reseñado, y otro completado sin reseñar con aviso sin leer.
     - **rosa** (anfitriona): solicitudes pendientes de emma y camila.
     - **mateo**: chat con juan que pide pagar por Yape, y un reporte de FRAUDE.
     - **camila** y **diego**: verificaciones pendientes para el admin.
3. **Experiencias futuras**: si quedan menos de 12, programa más (así los datos no "caducan").
4. **Publicaciones de los anfitriones** ([[publicaciones]]), de cada anfitrión que todavía no tiene ninguna: copia cada foto al almacenamiento y agrega al final del texto el crédito ("Foto: autor (licencia), Wikimedia Commons.").
5. **Fotos de perfil**: el retrato de `fotos/personas/` de cada persona demo cuya cuenta existe y aún no tiene foto (`fotosDePerfil`). No pisa una foto que alguien haya cambiado a mano.
6. **Gustos y categorías** (`gustos`): país, región e intereses de cada persona demo, con la bienvenida hecha; categorías de cada anfitrión (de `demo.json`) y, en cada salida sin categorías, las 3 primeras de su anfitrión.
7. **Fotos de categorías** (`fotosDeCategorias`): a cada [[categorias|categoría]] sin foto, una foto real ya descargada (`FOTO_DE_CATEGORIA`).

## Cuentas demo
Correo `<usuario>@demo.turismomach.local` (sofia, mateo, emma, lucas, camila, olivia, diego, ana; anfitriones de Puno: rosa, juan, valentin, lucia, marco, elena, teodoro, nilda; del resto del Perú: wilfredo y carmen (Cusco), rocio y hernan (Arequipa), marleny (Loreto), melchor (Áncash), pamela (Ica), renzo (Lima) y elmer (Amazonas)). Contraseña: la misma del ADMIN inicial (`app.identidad.admin-inicial.password` en `backend/config/application-dev.yml`).

## Empezar de cero
1. Detén el backend.
2. Borra y vuelve a crear la base `turismomach` (Flyway recrea el esquema, la extensión PostGIS, los 14 lugares de `V5__lugares_puno.sql` y los 19 de `V15__lugares_peru.sql`).
3. Opcional: borra `backend/almacenamiento-local/publico/` y `privado/` para no dejar fotos huérfanas.
4. Arranca el backend: se crea el ADMIN inicial y `DatosDemo` carga todo otra vez.

Para desactivarlo sin borrar nada: `APP_DEMO_ACTIVO=false`.

## Notas no obvias
- Ningún módulo depende de `demo` y `demo` no usa clases internas de otros: escribe en las tablas con SQL. Si cambia el esquema de un módulo, puede hacer falta ajustar `DatosDemo`.
- Las fotos son de Wikimedia Commons con licencias CC; el crédito se ve bajo la foto en el detalle del lugar. Las fotos de las ofertas demo son copias de las del lugar.
- Los nombres y las caras son ficticios: los retratos son generados con IA, nunca fotos de personas reales.
- **Tono**: los textos demo hablan como gente que arma salidas y suma a otros, no como guías ni agencias (ver [[Vision]]). Al cambiar un texto de `demo.json` o `publicaciones.json` en una base ya cargada, `DatosDemo` no lo actualiza: hay que hacer un UPDATE a mano o empezar de cero.

## Pendientes
- Nada para el MVP.

## Historial
- 2026-12-08: perfil `demo` para el entorno del cliente en Dokploy (ADR-0013); la imagen del backend copia `datos-demo/`
- 2026-12-07: módulo creado con fotos de Commons y datos completos de demostración
- 2026-12-07: publicaciones de los anfitriones (41, con 52 fotos)
- 2026-12-08: retratos generados con IA como foto de perfil (`fotosDePerfil`) y textos con tono social (presentaciones, 4 títulos, 3 publicaciones y las verificaciones)
- 2026-12-08: todo el Perú: 9 anfitriones de 7 regiones más (con experiencias y 28 publicaciones), fotos de los 19 lugares de V15 y carga de los anfitriones que falten sin rehacer la base
- 2026-12-09: gustos de las cuentas demo (país, región, intereses y bienvenida hecha), categorías de anfitriones (en `demo.json`, en lugar de especialidades) y de sus salidas (las 3 primeras del anfitrión), y la foto de cada categoría (`FOTO_DE_CATEGORIA`). Pasos idempotentes: corren también sobre una base ya cargada
