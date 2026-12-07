---
name: diseno-turismomach
description: Sistema de diseño e identidad visual de turismomach (red social de turismo con anfitriones locales, empezando por Puno). Úsala SIEMPRE antes de diseñar o maquetar una pantalla, componente, página pública o vista del panel admin, al elegir colores, tipografía, espaciados, movimiento o textos de interfaz, y al revisar si algo "se ve bien".
---

# Diseño de turismomach

Para la dirección creativa general, usa también la skill `frontend-design` del plugin oficial. Esta skill fija **lo propio del proyecto**: si las dos chocan, gana esta.

## El brief
- **Qué es**: una red social donde viajeros encuentran anfitriones locales verificados en lugares curados por el equipo (Lago Titicaca, Uros, Taquile, Sillustani…).
- **Quién la usa**:
  - **Viajeros**: casi siempre en el **celular**, a veces con mala señal y a 3 800 m de altura. Quieren decidir rápido y confiar.
  - **Anfitriones**: gente local, no siempre experta en tecnología. Necesitan formularios simples.
  - **Admin**: el equipo, en escritorio. Necesita densidad y eficiencia.
- **Trabajo principal de la interfaz**: transmitir **confianza** (verificación, reseñas, información real) y que el lugar se sienta vivo.
- **Dirección pedida por el usuario**: elegante y fácil de entender **como las páginas de Apple**, pero con algo nuevo y propio; patrones que la gente ya conoce.
- **Revisión del usuario (2026-12-07)**: se tiene que sentir como una **red social**, **moderna pero seria**, con **pocas tarjetas**, **sin degradados** y sin pantallas que se vean vacías. El panel admin es **otra aplicación**, fuera de la vista del usuario.

## Principios
1. **El lugar es el protagonista.** La fotografía real del lugar manda; la interfaz se retira. En cada página, lo que más resalta es el lugar o la persona, no los adornos.
2. **Claridad de Apple.** Mucho espacio, jerarquía tipográfica fuerte, una acción principal por pantalla y pocos colores.
3. **Identidad andina con mesura.** El azul ultramar del lago y el rojo cochinilla de los tejidos le dan carácter. La geometría andina aparece **solo en la marca** (la chakana del logotipo, `components/app/marca.tsx`) y en la insignia de verificado; nunca como fondo decorativo.
4. **Confianza visible.** La verificación, las reseñas y los datos prácticos (altitud, duración, punto de encuentro) se ven sin buscarlos.
5. **Familiar.** En el celular: barra inferior de 5 pestañas (Inicio · Lugares · Crear · Planes · Perfil) y arriba buscar, avisos y mensajes. En escritorio: **barra lateral izquierda** como Instagram o Threads en la web (angosta con íconos entre 1024 y 1280 px, con nombres desde 1280 px). Nadie necesita un tutorial.
6. **La audacia, en un solo lugar.** Un elemento memorable por pantalla (p. ej. el mapa vivo en Explorar, la foto hero en un lugar) y todo lo demás tranquilo.

## Tokens (fuente: `frontend/src/app/globals.css`)
| Token | Uso |
|---|---|
| `tinta` / `tinta-suave` | Texto principal / secundario. La base es **monocroma**: tinta casi negra sobre blanco. También botones neutros fuertes (`variante="tinta"`) |
| `lago-50…700` (+ `lago-400` para texto en modo oscuro) | Azul ultramar del Titicaca: acción principal, enlaces, foco, verificado, lo activo |
| `acento-100…600` | Cochinilla: **muy escaso**. Contadores de no leídos y pendientes, estado "pendiente" y algún detalle. Nunca en botones de acción |
| `fondo` / `superficie` / `linea` | Fondo de página / zonas grises (campos, marcadores de foto, barra del admin) / bordes y separadores |
| `exito` / `error` | Solo para estados, nunca como decoración |

- Estrellas de valoración en tinta (no en color).
- **Sin degradados**, ni en fondos ni para oscurecer fotos: el texto va **debajo** de la foto, no encima. Sobre una foto solo caben chips sólidos pequeños (`bg-black/55`, `bg-fondo`).
- Todos los pares de texto cumplen AA en ambos modos (medido al elegir la paleta).

- Modo claro y oscuro automáticos (`prefers-color-scheme`). Todo color nuevo se define como token y tiene sus dos versiones.
- Antes de agregar un color, comprueba si uno existente cumple la función. La paleta se mantiene corta.

## Tipografía
- Tres voces, cada una con su trabajo:
  - **Instrument Serif** (`font-serif`) para los titulares de contenido: el título de una experiencia, el encabezado del inicio, el día en el bloque de fecha, la bienvenida. Es lo que le da voz editorial de revista de viaje. No va en botones, menús ni formularios.
  - **Instrument Sans** para todo lo demás: interfaz, texto, nombres.
  - **Geist Mono** (`font-mono`) para los datos: hora, duración, cupos, altitud ("3812 m"), día de la semana y mes del bloque de fecha.
- Escala: titulares grandes y de peso medio (`text-5xl`–`text-7xl`, `tracking-tight`); cuerpo `text-base`/`text-lg`; líneas de menos de 80 caracteres; `text-balance` en titulares y `text-pretty` en párrafos.
- Sin mayúsculas sostenidas en etiquetas, y sin resaltar una sola palabra del titular con otro color o cursiva.

## Forma, profundidad y movimiento
- **Pocas tarjetas.** El contenido se separa con espacio y líneas (`border-b border-linea`, `divide-y`), no con recuadros. Las publicaciones del feed no llevan recuadro. Solo llevan borde los paneles que agrupan una acción (p. ej. "Quiero unirme") y las listas densas del admin.
- El radio depende de la jerarquía: fotos `rounded-2xl`/`rounded-3xl`, campos `rounded-xl`, y **botones, chips y avatares completamente redondos** (los botones son píldoras por defecto).
- Profundidad sobria: borde `linea` o desenfoque tipo vidrio en barras flotantes (sobre mapa o foto). Sin sombras grises repetidas en cada tarjeta.
- Movimiento solo como respuesta a una acción (abrir, confirmar, cambiar de pestaña), más **un** momento orquestado por pantalla como máximo. Nada de animar cada sección al hacer scroll. Respetar `prefers-reduced-motion`.

## Evitar (delatan un diseño genérico)
- Interfaces hechas de tarjetas idénticas con la misma sombra, y **cualquier degradado** (también como anillo de historias o para oscurecer fotos).
- **Parecer Instagram** (lo dijo el usuario: "lo veo y digo esto es Instagram"): nada de historias en círculos con anillo, foto vertical 4:5 con el avatar encima, "Ver tu perfil" arriba de la columna derecha ni "sugerencias" con un "Ver" azul. Las experiencias se cuentan como **planes con fecha** (bloque de fecha, título serif, con quién y dónde, foto horizontal 3:2, datos en mono) y los lugares, con su **altitud**.
- Contenido angosto en el centro de una pantalla ancha: en escritorio, la barra lateral y la columna derecha ocupan el espacio.
- Etiquetas en MAYÚSCULAS espaciadas sobre cada título; numeración 01/02/03 si el contenido no es una secuencia real.
- Uniones con punto medio ("A · B · C") como adorno: úsalas solo si separan datos de verdad, y con moderación.
- Fondo crema con acento terracota (#D97757); fondo casi negro con un único verde ácido.
- Flechas "→" pegadas a todos los botones.
- Fotos de banco genéricas. Mejor fotos reales del lugar (o un marcador neutro mientras tanto).


## Textos de interfaz (español, trato de "tú")
- Frases en minúscula inicial (sentence case), verbos concretos y sin relleno. El botón dice lo que pasa: "Publicar oferta", y luego el aviso "Oferta publicada".
- Nombres del mundo del usuario, no del sistema: "Mis planes", no "Solicitudes CRUD".
- Errores: qué pasó y cómo seguir, sin disculpas ni vaguedades ("Ese correo ya tiene cuenta. ¿Quieres iniciar sesión?").
- Vacíos: una invitación a actuar ("Aún no tienes planes. Explora lugares cerca de ti").
- Todo texto vive en los diccionarios `es.json` / `en.json`.

## Piso de calidad (no se anuncia, se cumple)
Diseño para celular primero y luego escritorio, objetivos táctiles de ≥ 44 px, foco visible, contraste AA en ambos modos, imágenes con `alt`, y todo usable con teclado.

## Proceso para una pantalla nueva
1. **Plan corto**: el trabajo de la pantalla, su elemento protagonista, una maqueta ASCII (celular y escritorio) y los tokens que usa.
2. **Contrastar con el brief**: ¿se vería igual en cualquier otra app? Si sí, cambia esa parte y explica por qué.
3. **Construir** con las primitivas de `components/ui/` y la skill `buenas-practicas-frontend`.
4. **Autocrítica**: revisar en 375 px y en escritorio, y en modo claro y oscuro. Quitar un adorno antes de dar por terminado. Para una revisión formal, usar `design:design-critique` y `design:accessibility-review`; para los textos, `design:ux-copy`.
