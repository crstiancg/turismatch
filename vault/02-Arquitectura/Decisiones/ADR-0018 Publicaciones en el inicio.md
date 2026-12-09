---
tags: [adr]
estado: aceptada
fecha: 2026-12-09
---
# ADR-0018 Publicaciones en el inicio

**Contexto.**
- [[ADR-0010 Publicaciones en un módulo propio]] dejó las publicaciones solo en el perfil del anfitrión; el inicio mostraba únicamente salidas.
- Un anfitrión publicó en el demo y no la vio por ningún lado: "no me aparece, está raro". En una red social, lo que publicas sale en el inicio de los demás.

**Decisión.**
- Endpoint público `GET /api/publicaciones/recientes?pagina&tamano=8`: las de todos los anfitriones activos, de la más nueva a la más antigua (índice parcial `ix_publicacion_recientes`, `V18`).
- El inicio mezcla en el frontend las dos listas: **una publicación cada dos salidas** (`features/feed/intercalar.ts`, con tests). Mientras queden salidas por cargar, las publicaciones que sobran esperan; cuando se acaban las salidas, van todas al final. Cada lista pagina por su cuenta con el mismo centinela del scroll infinito.
- La tarjeta (`features/feed/foto-anfitrion.tsx`) es como la de Instagram: quién y dónde, las fotos en carrusel, el texto recortado con "más" y "Ver más de {nombre}" al perfil con la publicación abierta.
- Si fallan las publicaciones, el inicio sigue con las salidas.

**Consecuencias.**
- Las publicaciones no se personalizan todavía ("para ti" solo ordena las salidas); cuando haya "seguir anfitriones", el orden puede pasar a ser de quienes sigues primero.
- Mezclar en el frontend es simple pero no da un orden global por fecha entre salidas y publicaciones; si hace falta, se puede pasar a un endpoint de feed único.
- Crear, editar o eliminar una publicación invalida la clave `["publico","publicaciones","recientes"]`.
