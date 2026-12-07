---
tags: [adr]
estado: aceptada
fecha: 2026-12-07
---
# ADR-0002 PostgreSQL con PostGIS

**Contexto.** Los datos son muy relacionales (usuarios, lugares, ofertas, solicitudes, reseñas) y geográficos ("ofertas cerca de mí"). Las grandes redes sociales (Instagram, Meta, Pinterest, Reddit) usan bases relacionales como núcleo y NoSQL solo para casos puntuales de escritura masiva.

**Decisión.** PostgreSQL con la extensión PostGIS como base única del MVP.

**Consecuencias.** Integridad referencial y consultas geográficas nativas. Si el chat crece mucho, sus mensajes pueden migrar a ScyllaDB sin tocar el resto.
