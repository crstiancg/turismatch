---
tags: [adr]
estado: aceptada
fecha: 2026-12-08
---
# ADR-0012 Paleta de identidad de la portada

**Contexto.** La primera portada ([[ADR-0011 Portada en la raíz y el inicio en su propia ruta]]) usaba la base de la app: blanco y negro con el azul `lago` y era casi solo de Puno. El usuario la rechazó (2026-12-08):
- "Muy muerto, no hay vida", "muy vacío", como Apple pero sin identidad y sin animaciones.
- Puso de ejemplo rent-kano.net, toda rosada y con identidad propia. No pidió rosado, sino **una paleta propia**.
- Pidió que se vieran los anfitriones (los de prueba, por ahora), más secciones, animaciones que llamen la atención y **todo el Perú**: Puno solo servía para probar la estructura. Más adelante, otros países.

**Decisión.**
- **Morado chicha** (`chicha-50…950`, del maíz morado y la chicha morada) como color de marca de la portada. Reemplaza al negro en la cabecera, la presentación, la confianza y el pie, y tiñe las secciones claras (`fondo-marca`: `#f7f2fc`; en oscuro, `#1f0d38`).
- Los colores de los tintes textiles andinos como acentos fuertes, **uno por región**: cochinilla (Cusco), azul del lago (Puno), naranja (Arequipa), verde selva (Loreto/Amazonía), turquesa de laguna (Áncash), amarillo inti (Ica), morado (Lima) y celeste nube (Amazonas). Están en `features/portada/regiones.ts`, con el color de texto que les da contraste.
- Los anfitriones salen en afiches de esos mismos colores (`COLORES_PERSONA`): con su foto si la tienen, si no con las iniciales.
- En oscuro, la portada no usa el negro neutro de la app: sus neutros se tiñen de morado (`[data-portada]` en `globals.css`).
- La app (feed, perfiles, admin) **no cambia**: sigue con su base neutra y el azul `lago`. La portada presenta; la app deja que manden las fotos.

**Alternativas descartadas.**
- Rosado como rent-kano: sería copiar su identidad.
- Rojo y blanco de la bandera: muy institucional; se confunde con las marcas del Estado y de PromPerú.
- Tierra y terracota: es el cliché del turismo andino, y la skill de diseño lo pide evitar.

**Consecuencias.**
- El usuario aprobó la portada el 2026-12-08 ("el diseño está chévere"): el ADR pasó a *aceptada* y la skill `diseno-turismomach` se actualizó con esta dirección, el tono social y el vocabulario (ver [[Vision]]).
- Hay que cuidar el contraste de cada región: `tinta` blanca sobre cochinilla, azul, verde y morado; `chicha-950` sobre naranja, turquesa, amarillo y celeste.
- Agregar una región nueva: una entrada en `regiones.ts` (con clases literales de fondo y de anillo), sus textos en `portada.regiones.lista` (es/en), sus fotos con crédito en `fotos.ts` y su punto en `mapa-peru.tsx`.
