---
name: diseno-turismomach
description: Sistema de diseño, identidad visual y tono de turismomach (red social para no ir solo: gente que arma salidas a lugares de todo el Perú y otros se suman). Úsala SIEMPRE antes de diseñar o maquetar una pantalla, componente, página pública o vista del panel admin, al elegir colores, tipografía, espaciados, movimiento o textos de interfaz, y al revisar si algo "se ve bien".
---

# Diseño de turismomach

Para la dirección creativa general, usa también la skill `frontend-design` del plugin oficial. Esta skill fija **lo propio del proyecto**: si las dos chocan, gana esta.

## El brief
- **Qué es**: una **red social para no ir solo**. Alguien arma una *salida* a un lugar curado por el equipo (de todo el Perú: un lago, un mirador, una fiesta) y otros se suman solos, con amigos o en grupo. **No es una agencia ni un directorio de guías**: quien arma la salida puede saber mucho del lugar o solo conocer el camino (ver `vault/01-Producto/Vision.md`).
- **Quién la usa**:
  - **Quienes se suman**: gente local que no quiere ir sola (alguien de Puno que quiere ir a Sillustani el sábado) y también visitantes. Casi siempre en el **celular**, a veces con mala señal y en altura. Quieren decidir rápido y confiar.
  - **Anfitriones**: quienes arman salidas, verificados. Gente común, no siempre experta en tecnología: formularios simples.
  - **Admin**: el equipo, en escritorio. Necesita densidad y eficiencia.
- **Trabajo principal de la interfaz**: que se sienta **social** (gente, grupos, caras) y transmitir **confianza** (verificación, reseñas, información real).
- **Revisión del usuario (2026-12-07)**: se tiene que sentir como una **red social**, **moderna pero seria**, con **pocas tarjetas**, **sin degradados** y sin pantallas que se vean vacías. El panel admin es **otra aplicación**, fuera de la vista del usuario.
- **Revisión del usuario (2026-12-08)**: rechazó lo minimalista "tipo Apple" y el blanco y negro ("muy muerto"). Aprobó la portada con **identidad viva**: morado chicha, un color textil por región, muchas secciones y movimiento (ADR-0012, en `vault/02-Arquitectura/Decisiones/`). Pidió el tono **coloquial y social**, no de página de turismo.

## Principios
1. **El lugar y la gente son los protagonistas.** Fotos reales del lugar y caras de quienes van; la interfaz se retira. En cada página, lo que más resalta es el lugar o la persona, no los adornos.
2. **Claro, pero no vacío.** Jerarquía tipográfica fuerte y una acción principal por pantalla, sin caer en el minimalismo frío: en la app manda el contenido (feed, fotos, caras); en la portada, el color de marca tiñe secciones enteras.
3. **Identidad andina con mesura.** El azul ultramar del lago y el rojo cochinilla de los tejidos le dan carácter. La geometría andina aparece **solo en la marca** (la chakana del logotipo, `components/app/marca.tsx`) y en la insignia de verificado; nunca como fondo decorativo.
4. **Confianza visible.** La verificación, las reseñas y los datos prácticos (altitud, duración, punto de encuentro) se ven sin buscarlos.
5. **Familiar.** En el celular: barra inferior de 5 pestañas (Inicio · Lugares · Crear · Planes · Perfil) y arriba buscar, avisos y mensajes. En escritorio: **barra lateral izquierda** como Instagram o Threads en la web (angosta con íconos entre 1024 y 1280 px, con nombres desde 1280 px). Nadie necesita un tutorial.
6. **La audacia, en un solo lugar.** Un elemento memorable por pantalla (p. ej. el mapa vivo en Explorar, la foto hero en un lugar) y todo lo demás tranquilo.

## Tokens (fuente: `frontend/src/app/globals.css`)
| Token | Uso |
|---|---|
| `tinta` / `tinta-suave` | Texto principal / secundario. La base es **neutra**: casi negro `#09090b` sobre blanco y, en oscuro, al revés (como Layers o Refero). También botones neutros fuertes (`variante="tinta"`) |
| `lago-50…700` (+ `lago-400` para texto en modo oscuro) | Azul ultramar **eléctrico** del Titicaca (`#3348ff`): acción principal, enlaces, foco, verificado, lo activo |
| `acento-100…600` | Cochinilla: **muy escaso**. Contadores de no leídos y pendientes, estado "pendiente" y algún detalle. Nunca en botones de acción |
| `inti-400…600` | Ámbar del sol del altiplano: **solo estrellas y valoraciones** |
| `fondo` / `superficie` / `linea` | Fondo de página / zonas grises (campos, marcadores de foto, barra del admin) / bordes y separadores |
| `exito` / `error` | Solo para estados, nunca como decoración |
| `chicha-*`, `fondo-marca` y los colores de región (`selva-*`, `naranja-500`, `turquesa-400`, `nube-300`) | **Solo en la portada**: morado chicha de marca y un tinte textil por región (ADR-0012). En oscuro, la portada tiñe sus neutros de morado (`[data-portada]`). La app sigue con la base neutra |

- Estrellas de valoración en ámbar `inti-500` (llenas) y tinta al 25 % (vacías).
- **Sin degradados**, ni en fondos ni para oscurecer fotos: el texto va **debajo** de la foto, no encima. Sobre una foto solo caben chips de cristal pequeños (`bg-black/35 ring-1 ring-white/20 backdrop-blur-xl`, texto blanco).
- Todos los pares de texto cumplen AA en ambos modos (medido al elegir la paleta).

- Modo claro y oscuro: por defecto sigue al sistema y la persona puede fijarlo con el selector de tema (Automático · Claro · Oscuro) en la barra lateral, o con el botón de sol/luna en la cabecera del celular. `data-tema` en `<html>` manda; `dark:` de Tailwind lo respeta (variante propia en `globals.css`). Todo color nuevo se define como token y tiene sus dos versiones, y se revisa en ambos modos.
- Antes de agregar un color, comprueba si uno existente cumple la función. La paleta se mantiene corta.

## Tipografía
- **Mona Sans** (variable, con eje de ancho) para todo. Titulares en `font-bold`, `tracking-[-0.02em]`…`[-0.03em]` y algo más anchos (`font-stretch-[105%]`–`[115%]`: títulos de página 110 %, logotipo 115 %). Geist Mono solo para datos técnicos del admin (auditoría).
- Se cambió desde Instrument Sans a pedido del usuario ("la de ahora ta horrible"), mirando Layers, Refero y Dribbble.
- **Sin serif editorial**: se probó Instrument Serif para titulares y monoespaciada para datos en el feed, y al usuario le pareció horrible. No volver a proponerla.
- Escala: titulares grandes y gruesos; cuerpo `text-base`/`text-lg`; líneas de menos de 80 caracteres; `text-balance` en titulares y `text-pretty` en párrafos.
- Sin mayúsculas sostenidas en etiquetas, y sin resaltar una sola palabra del titular con otro color o cursiva.

## Forma, profundidad y movimiento
- **Pocas tarjetas.** El contenido se separa con espacio y líneas (`border-b border-linea`, `divide-y`), no con recuadros. Las publicaciones del feed no llevan recuadro. Solo llevan borde los paneles que agrupan una acción (p. ej. "Quiero unirme") y las listas densas del admin.
- **Las fotos con su forma real.** En el feed cada foto usa su proporción (`useProporcion` en `lib/proporcion.ts`), acotada entre 4:5 y 1.91:1: una horizontal se ve horizontal. En rejillas y portadas de detalle, recorte parejo horizontal (4:3, 3:2, 16:9); no forzar 4:5 vertical, porque las fotos de lugares son casi todas horizontales.
- El radio depende de la jerarquía: fotos `rounded-2xl`/`rounded-3xl`, campos `rounded-xl`, y **botones, chips y avatares completamente redondos** (los botones son píldoras por defecto).
- Profundidad sobria: borde `linea` o desenfoque tipo vidrio en barras flotantes (sobre mapa o foto). Sin sombras grises repetidas en cada tarjeta.
- Movimiento (tokens en `globals.css`): curvas `ease-resorte` (lo que responde a un toque) y `ease-salida` (lo que aparece); animaciones `animate-pop` (ícono que se activa), `animate-aparecer` (publicación que entra, historias en cascada) y `animate-latido` (punto "en vivo"). Botones y pestañas se hunden al presionar (`active:scale-[0.96]`), las fotos entran con fundido al cargar (`FotoSuave`) y se acercan un 3–4 % al pasar el mouse, y al navegar el contenido cambia con una transición de vista (`ViewTransition default="pagina"` en el layout). Todo se apaga con `prefers-reduced-motion`.
- En la app, nada de animar cada sección al hacer scroll. La **portada** es la excepción: revelado y paralaje con CSS (`data-revelar`, `data-paralaje`), cintas y columnas en bucle con botón de pausa (ver `vault/02-Arquitectura/Convenciones frontend.md`).

## Íconos
- **Propios** para la navegación y la marca: `components/ui/iconos.tsx` (`<Icono nombre="lugares" activo />`). Cuadrícula de 24, trazo 1.75, puntas redondas; activos, rellenos con detalles calados (puerta, cordillera, corte del boleto, puntos del chat) y un "pop".
- Detalles andinos: **el anfitrión es un chullo** y el pin de lugares lleva la cordillera. Un ícono nuevo de navegación se dibuja en el mismo estilo; lucide queda para íconos chicos dentro de las páginas.

## Evitar (delatan un diseño genérico)
- Interfaces hechas de tarjetas idénticas con la misma sombra, y **cualquier degradado** (también como anillo de historias o para oscurecer fotos).
- **Rediseños grandes cuando se pide un ajuste.** Al usuario le gustan las publicaciones tipo red social (anfitrión arriba, foto vertical grande, historias de lugares). Cuando dijo "parece Instagram", se probaron una dirección editorial (bloque de fecha, serif, foto 3:2) y una agenda por días: las dos le parecieron horribles y se volvió al feed original. Si pide que algo "cambie un poco", proponer cambios pequeños y mostrarlos antes de rehacer la pantalla.
- Contenido angosto en el centro de una pantalla ancha: en escritorio, la barra lateral y la columna derecha ocupan el espacio.
- Etiquetas en MAYÚSCULAS espaciadas sobre cada título; numeración 01/02/03 si el contenido no es una secuencia real.
- Uniones con punto medio ("A · B · C") como adorno: úsalas solo si separan datos de verdad, y con moderación.
- Fondo crema con acento terracota (#D97757); fondo casi negro con un único verde ácido.
- Flechas "→" pegadas a todos los botones.
- Fotos de banco genéricas. Mejor fotos reales del lugar (o un marcador neutro mientras tanto). Las caras de los datos demo son **personas que no existen** (retratos generados con IA, `backend/datos-demo/fotos/personas/`), con estilo de foto de perfil de celular, no de revista.


## Textos de interfaz (español, trato de "tú")
- **Tono coloquial y social**, como le hablarías a un amigo: "¿Quién va este finde?", "Súmate solo o con tu grupo", "Arma tu primera salida". Nada de folleto turístico ("vive una experiencia única", "descubre la magia").
- **Vocabulario**: *salida* (no "experiencia" ni "oferta"), *sumarse* / *unirse*, *ir en grupo*, *no ir solo*, *gente*, *quien arma la salida*. "Viajero" y "turista" no se usan en la interfaz (en el admin, el rol se muestra como "Miembro"). En el código siguen `oferta`, `VIAJERO` y las claves `experiencias`: son nombres internos.
- **Evitar el doble sentido**: nada de "compañía", "acompañante", "salir acompañado", "salir con…" ni "en pareja": se leen como citas o algo peor.
- Frases en minúscula inicial (sentence case), verbos concretos y sin relleno. El botón dice lo que pasa: "Publicar", y luego el aviso "Salida publicada".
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
