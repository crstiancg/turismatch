---
tags: [adr]
estado: aceptada
fecha: 2026-12-07
---
# ADR-0011 Portada en la raíz y el inicio en su propia ruta

**Contexto.** El usuario pidió que quien llega por primera vez no caiga directo en el feed: primero una página que presente qué es turismomach (como rent-kano.net), con "Únete", y recién después la red social. Decidió (2026-12-07):
- La portada es para quien llega sin conocer el sitio. Después, la app sigue abierta sin cuenta: inicio, lugares, perfiles y enlaces compartidos se ven igual; la cuenta se pide para unirse, conversar o reseñar.
- Le habla primero al viajero, con una parte para anfitriones.
- Fotos reales de los lugares (Wikimedia) y, si se quiere, imágenes de ambiente hechas con IA.

El problema técnico es saber, **antes de mostrar nada**, si el visitante "ya conoce" el sitio. La sesión no sirve: el access token vive en memoria y la cookie de refresco solo viaja a `/api/auth` (ver [[identidad]]).

**Decisión.**
- `/es` y `/en` son la portada (`app/[lang]/page.tsx`, fuera del marco de la app). El feed se mudó a `/es/inicio` (`app/[lang]/(app)/inicio/page.tsx`) y todos los enlaces a "Inicio" apuntan ahí.
- Una cookie sin datos personales, `tm_conoce=1` (un año, `SameSite=Lax`, legible por JavaScript), marca al navegador que ya conoce el sitio. Se guarda al pulsar "Explorar sin cuenta" y cada vez que se abre una sesión (`CicloDeSesion`).
- El proxy (`proxy.ts` + `caminoInicial()` en `lib/portada.ts`) redirige `/es` → `/es/inicio` si existe la cookie. Con `?portada`, la portada se muestra igual: lo usa el enlace "¿Qué es turismomach?" del inicio.

**Alternativas descartadas.**
- Misma URL para las dos (el proxy *reescribe* `/es` a la portada o al feed): la caché del router del cliente guarda lo que vio en esa URL, y al entrar con sesión podía volver a mostrar la portada.
- Decidirlo en el cliente con la sesión: la portada o el feed parpadean hasta que la sesión se resuelve.
- Pedir cuenta para todo (como Instagram): el usuario lo descartó; además, los enlaces compartidos y los buscadores no verían nada.

**Consecuencias.**
- La portada se prerenderiza estática: los buscadores y quien no tiene la cookie ven la presentación en la URL principal.
- Quien borra sus cookies vuelve a ver la portada una vez. No es un dato de seguridad: el backend sigue validando todo.
- La portada no enlaza a `/es` con prefetch (para quien ya conoce el sitio, la raíz redirige); el logo usa `prefetch={false}`.
- El registro ahora respeta `?volver` (como el ingreso): "Quiero ser anfitrión" crea la cuenta y sigue al panel del anfitrión.
