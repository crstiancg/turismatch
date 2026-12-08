---
tags: [producto]
---
# Visión

Red social **para no ir solo**. Alguien quiere ir a un lugar y no quiere ir solo: encuentra a alguien que ya va, o arma su propia *salida*, y la gente se suma sola, con amigos o en grupo. No es una agencia ni un directorio de guías: quien arma la salida puede saber mucho del lugar o solo conocer el camino; lo central es ir juntos y pasarla bien.

Lo aclaró el usuario el 2026-12-08: "yo vivo en Puno, me quiero ir a un lugar, pero no quiero ir solo… no solo entra como guía, simplemente para pasar el rato… con dos, con tres, un grupo".

- **Lugares**: páginas oficiales curadas por los administradores (no las gestiona ningún usuario común). Todo el contenido de la comunidad se cuelga de ellas.
- **Quienes se suman** (rol `VIAJERO` en el código): gente local o de visita que busca con quién ir; no solo turistas.
- **Anfitriones**: personas verificadas que arman salidas (fecha, cupos, costo referencial) en esos lugares.

Alcance: **todo el Perú** (costa, sierra y selva); más adelante, otros países. Los datos demo empezaron por Puno (Lago Titicaca, Uros, Taquile, Sillustani…) solo para probar la estructura: el producto no es de una sola región (aclarado por el usuario, 2026-12-08).

## Principios
- **Social antes que turístico**: tono coloquial, de grupo de amigos; nada de folleto turístico.
- **Confianza primero**: verificación de anfitriones, reseñas y moderación son el núcleo, no un extra.
- **Contenido curado**: los lugares tienen información confiable porque los mantiene el admin.
- **Familiar y con identidad propia**: patrones que la gente ya conoce (feed, historias, perfiles), con una marca viva: color, movimiento y la gente al frente. El usuario rechazó lo minimalista "al estilo Apple" por vacío (ver [[ADR-0012 Paleta de identidad de la portada]]).

## Notas de lenguaje
- Evitar todo lo que suene a citas o a algo peor: "servicios de compañía", "acompañante", "salir acompañado", "salir con…", "en pareja".
- En la interfaz se usa:
  - *salida* (no "experiencia" ni "oferta");
  - *sumarse*, *ir en grupo* y *no ir solo*;
  - *gente* y *quien arma la salida*.
- "Viajero" y "turista" no se usan. En el admin, el rol `VIAJERO` se muestra como "Miembro".
- En el código siguen los nombres internos (`oferta`, `VIAJERO`, claves `experiencias` del diccionario): cambiarlos no aporta y rompería el contrato con la API.

Relacionado: [[Roles y permisos]] · [[Alcance MVP]]
