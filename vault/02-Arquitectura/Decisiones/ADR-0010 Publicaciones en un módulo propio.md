---
tags: [adr]
estado: aceptada
fecha: 2026-12-07
---
# ADR-0010 Publicaciones en un módulo propio

**Contexto.** El usuario pidió que los anfitriones puedan subir fotos a su perfil, como en Instagram: anuncios, fotos con sus grupos, sus recorridos. El [[Alcance MVP]] dejaba el feed social para la fase 2, pero esta parte se adelantó. Había dos lugares posibles: dentro de [[anfitriones]] (el perfil ya vive ahí) o en un módulo nuevo.

**Decisión.** Un módulo nuevo, [[publicaciones]], con su API pública (`PublicacionesApi`) y su permiso (`publicacion:crear`, del rol ANFITRION). Depende de las APIs públicas de [[anfitriones]] (¿es un anfitrión activo?), [[lugares]] (el lugar etiquetado) e [[identidad]] (nombre y foto del autor). [[moderacion]] lo usa con una estrategia más (`PublicacionReportable`), sin tocar las otras. Las publicaciones solo se ven en el perfil; el inicio sigue mostrando experiencias (cambiado el 2026-12-09 por [[ADR-0018 Publicaciones en el inicio]]: ahora también salen en el inicio).

**Consecuencias.**
- `anfitriones` sigue siendo verificación y perfil; las publicaciones crecen aparte (me gusta, comentarios, video, verlas en el inicio) sin engordarlo.
- Si algún día publican los viajeros, el módulo cambia su regla de quién puede publicar, no de lugar.
- Contar las publicaciones del perfil es una consulta más desde el frontend (la primera página trae el total); no hay un contador guardado.
- `ModularityTests` verifica que nadie use sus clases internas.
