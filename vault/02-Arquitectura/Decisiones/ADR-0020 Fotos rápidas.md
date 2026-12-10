---
tags: [adr]
estado: aceptada
fecha: 2026-12-09
---
# ADR-0020 Fotos rápidas

**Contexto.** En la demo las fotos tardaban mucho en el celular. Mediciones del 2026-12-09 (inicio, celular de 390 px):
- El servidor (Dokploy, lejos del Perú) responde lento a todo: ~0,5 s hasta el primer byte, incluso un JS de 13 KB. A ratos hay cortes: la misma foto bajó en 1,4 s y luego en 40 s.
- Todas las fotos ya pasaban por `next/image`, pero: solo WebP (~980 KB de fotos en el inicio); caché de 4 horas (después, cada foto se revalidaba con un viaje de ~0,6 s); el caché de fotos optimizadas vivía dentro del contenedor y **se perdía en cada despliegue**; y el optimizador leía cada foto original por el dominio público (salía a internet y volvía a entrar por Traefik), así que cada foto nueva podía costar segundos.
- Mientras una foto cargaba, su espacio quedaba vacío (la foto entra con fundido al terminar).

**Decisión.**
1. `next.config.ts`: `formats: ["image/avif", "image/webp"]` (AVIF pesa ~la mitad: una foto de 362 KB → WebP 85 KB → AVIF 41 KB) y `minimumCacheTTL` de un año (cada foto subida tiene clave UUID nueva: una URL nunca cambia de contenido).
2. Las fotos públicas se dan con URL **relativa** (`S3_URL_PUBLICA: /fotos` en la demo, como `/archivos` en desarrollo). Next las permite en `localPatterns` y, con `ARCHIVOS_URL_INTERNA` (build arg), reescribe `/fotos/*` al bucket por la red interna (`http://turismomach-minio:9000/fotos`). El optimizador ya no sale a internet. El dominio sigue sirviendo `/fotos` directo desde MinIO por Traefik.
3. El caché del optimizador (`/app/.next/cache`) va en un volumen (`cache-imagenes`): sobrevive a los despliegues.
4. Mientras una foto carga, su espacio brilla suave (`img[data-foto]` en `globals.css`) y los avatares muestran un círculo del color de los paneles.

**Consecuencias.**
- El inicio en celular baja de ~980 KB a ~440 KB de fotos. Al volver, el navegador no vuelve a pedir ninguna foto.
- La primera vez que se pide cada tamaño en AVIF, el servidor tarda un poco más en codificarla (luego queda en el volumen).
- `ARCHIVOS_URL_REMOTA` queda para cuando las fotos estén en otro dominio (una CDN).
- Lo que no se arregla con código: la latencia del servidor. Lo siguiente con más impacto sería poner una CDN delante (p. ej. Cloudflare con un dominio propio), que guarda las fotos cerca del Perú.
- Ampliación (2026-12-10): en los celulares de 2,5× o más, las fotos se piden a 2× como máximo (`enCelular(vw)` en `lib/tamano-foto.ts`, con `min-resolution` dentro de `sizes`). Un celular de 3× bajaba 4 veces lo que la PC (fotos de 1 200 px); ahora pide 828 px, igual que uno de 2×.
- Pendiente posible: un color dominante o una miniatura de pocos bytes guardada al subir cada foto, para mostrarla al instante en vez del brillo.
- No se pudo probar la optimización con el servidor standalone en Windows (ahí `sharp` no carga y entrega la original); en Linux (la demo) sí funciona, y en desarrollo se verificó AVIF.
