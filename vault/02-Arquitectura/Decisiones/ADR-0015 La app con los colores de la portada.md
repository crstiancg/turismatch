---
tags: [adr]
estado: aceptada
fecha: 2026-12-09
---
# ADR-0015 La app con los colores de la portada

**Contexto.**
- La portada tiene identidad propia: morado chicha y un color por región ([[ADR-0012 Paleta de identidad de la portada]]).
- La app (inicio, menú, columna derecha) seguía con la base neutra del principio: casi negro `#09090b` sobre blanco y azul `lago` como único color. Al pasar de la portada a la app se sentía otro producto.
- El usuario pidió llevar los colores de la portada a la app, en modo claro y oscuro: «que le dé algo más de vida… sorpréndeme».

**Decisión.**
- **Neutros con alma morada**, en `globals.css` y para toda la app, admin incluido:
  - claro: fondo blanco (por las fotos), `superficie` `#f5f0fb`, `linea` `#ebe4f4`, `tinta` `#160926` (chicha-950) y `tinta-suave` `#6e5f83`;
  - oscuro: un morado casi negro `#0d0619`, `superficie` `#1a0f2c`, `linea` `#2a1d3f`, `tinta-suave` `#a99cbd` y `fondo-marca` `#170b2b`.
  - La portada mantiene su morado más intenso.
- **Roles de color**:
  - `lago` sigue siendo la acción principal («Quiero ir»).
  - `inti` (amarillo) marca lo propio de la marca: «Crear», el sticker de fecha en las publicaciones y lo activo del menú en oscuro.
  - Los colores de región se usan como anillos: `ANILLOS_MARCA` en `lib/colores-marca.ts`, en las historias de lugares y en los avatares.
- **Menú lateral** sobre `fondo-marca`, con la marca de lo activo en violeta (claro) o amarillo (oscuro).
- **Bloque «Ser anfitrión»** de la columna derecha en amarillo, como la parte para anfitriones de la portada.
- Siguen las reglas del usuario: sin tarjetas, sin degradados y las fotos como protagonistas.

**Consecuencias.**
- Cambian los colores de base de todas las pantallas a la vez, admin incluido. Si alguna pantalla usaba un gris «puro» a propósito, ahora se ve con un tinte morado.
- Contraste revisado: `tinta-suave` sobre `fondo` y `superficie` supera 4.5:1 en los dos modos.
- La guía de la skill `diseno-turismomach` (tokens `lago`/`tierra`, base neutra) quedó atrás: la referencia vigente es [[Convenciones frontend]].
