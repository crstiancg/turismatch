---
tags: [arquitectura, frontend]
estado: aceptada
---
# Convenciones frontend

> [!important] Next.js 16.5 cambió mucho
> Antes de escribir código de Next, consultar la documentación incluida en `frontend/node_modules/next/dist/docs/`. Por ejemplo, `middleware.ts` ahora se llama `proxy.ts`, y con Cache Components los datos dinámicos van dentro de `<Suspense>`.

## Estructura
```
frontend/src/
├── proxy.ts                 redirige / → /es o /en según el navegador; quien ya conoce el sitio, de /es a /es/inicio (ADR-0011)
├── app/
│   ├── globals.css          tokens de diseño (@theme)
│   └── [lang]/              TODA página vive aquí. layout.tsx: html, body, providers, tiempo real
│       ├── page.tsx         la portada (presentación para quien llega por primera vez), sin el marco de la app
│       ├── (acceso)/        ingresar, registro, recuperar, restablecer y bienvenida: en oscuro, con fotos (marco-acceso)
│       ├── (app)/           la app de viajeros y anfitriones, con su marco (barra lateral / pestañas) y la puerta (PuertaApp); el feed está en inicio/
│       └── admin/           el panel admin: otra aplicación, con su propio marco (ADR-0009)
├── i18n/
│   ├── config.ts            IDIOMAS, elegirIdioma()
│   ├── diccionarios.ts      obtenerDiccionario(), idiomaActual() (solo servidor)
│   └── diccionarios/        es.json (referencia) · en.json (mismas claves)
├── lib/
│   ├── api/cliente.ts       `api` (openapi-fetch) con sesión y renovación ante 401
│   ├── api/errores.ts       datos(), confirmar(), ErrorApi, mensajeDeError()
│   ├── api/multipart.ts     formulario(): cuerpo multipart para openapi-fetch
│   ├── api/esquema.d.ts     GENERADO (npm run api:generar), no se edita
│   ├── sesion/almacen.ts    sesión en memoria (zustand)
│   ├── formato.ts           fechas en la zona del lugar, precios en PEN, interpolar()
│   ├── formularios.ts       errores del backend por campo, destinoSeguro()
│   ├── portada.ts           cookie tm_conoce, caminoInicial() (lo usa el proxy) y recordarQueConoce()
│   ├── imagen.ts            reducirImagen() antes de subir (máx. 2000 px, sin EXIF)
│   ├── use-*.ts             hooks genéricos (filtros en la URL, ubicación, retardo, parámetro de ruta)
│   └── utils.ts             cn()
├── components/
│   ├── providers.tsx        TanStack Query, sonner, ciclo de sesión
│   ├── app/                 piezas de la app: contexto (idioma, textos comunes, rutas), Protegido, navegación
│   ├── mapa/                MapLibre (carga dinámica)
│   └── ui/                  primitivas sin dominio: Boton, Campo, Dialogo, Estados, Pestanas…
└── features/<modulo>/       componentes y hooks por módulo del backend
```

## Patrón de página
Cada `page.tsx` es un Server Component que obtiene el diccionario, define la metadata y renderiza el componente de su feature **dentro de `<Suspense>`**:

```tsx
export default async function Pagina() {
  const t = await obtenerDiccionario();
  return (
    <Suspense fallback={<Cargando texto={t.comun.cargando} />}>
      <MisPlanes textos={t.solicitudes.planes} />
    </Suspense>
  );
}
```

- Con Cache Components, un Client Component que lee la URL (`useParams`, `useSearchParams`, `usePathname`) o la hora (`new Date()`) **tiene que estar dentro de `<Suspense>`**, o el build falla.
- Los parámetros de ruta dinámicos se leen en el cliente con `useParametro("id")` (`lib/use-parametro.ts`).
- El idioma sale de `next/root-params` (`idiomaActual()`), no de props.
- **Dónde va una página nueva**: en `app/[lang]/(app)/` si es para viajeros o anfitriones (queda detrás de la puerta); en `app/[lang]/(acceso)/` si es parte de entrar o registrarse; en `app/[lang]/admin/` si es del equipo. El grupo `(app)` no cambia las URL.
- **"Inicio" es `/inicio`, no la raíz**: la raíz de cada idioma es la portada (ADR-0011). Los enlaces al feed usan `ruta("/inicio")`; nada en la app enlaza a `ruta("")` salvo la portada (sin prefetch) y "¿Qué es turismomach?" (`?portada`).
- **Un layout siempre renderiza `{children}`.** Next 16 valida la navegación instantánea de cada segmento, y un layout que oculta sus hijos lo impide. Por eso las páginas de `/admin` se protegen una por una con `SoloAdmin` (`features/admin/solo-admin.tsx`), no desde el layout.

## Reglas
- **Llamadas a la API**: siempre con `api` y rutas relativas `/api/...`. `next.config.ts` las reescribe al backend (`BACKEND_URL`): el navegador no necesita CORS y la cookie del refresh es de primera parte. La única excepción es el WebSocket, que va directo al backend (`NEXT_PUBLIC_WS_URL`).
- Respuestas: `datos(r)` desempaca el `ApiResponse` o lanza `ErrorApi` (con los errores por campo); `confirmar(r)` para las que no traen datos. En la interfaz, `mensajeDeError(e, generico)` muestra el mensaje del backend solo si es un 4xx.
- **Tipos de la API**: nunca a mano; se regeneran tras cambiar el backend.
- **Textos**: nada escrito directo en los componentes; todo en `diccionarios/*.json`. El Server Component pasa a cada componente solo la sección que usa (`t.solicitudes.planes`). Los textos comunes y las rutas con idioma salen del contexto: `useComun()`, `useRuta()`, `useIdioma()`. El tono y el vocabulario (*salida*, *sumarse*, nada de "viajero", "experiencia" ni "compañía") están en [[Vision]] y en la skill `diseno-turismomach`; las claves internas (`experiencias`, `ofertas`, `VIAJERO`) no se renombran.
- **Datos en el cliente**: TanStack Query con claves por módulo. Las claves de datos **públicos** empiezan con `"publico"` (`["publico", "lugares", …]`): al cerrar sesión se conservan y todo lo demás se borra de la caché.
- **Sesión**: el access token vive en memoria (zustand); el refresh, en la cookie httpOnly `tm_refresh`. `Protegido` (con `rol` opcional) envía a `/ingresar?volver=…`.
- **Puerta de la app** ([[ADR-0016 Acceso solo con cuenta, bienvenida y categorías]]): `PuertaApp` envuelve el marco `(app)`; la decisión está en `lib/puerta.ts` (con tests). Sin sesión no se ve nada de la app salvo la vista previa de una salida. Los enlaces de la portada a la app usan `useEnlaceApp(camino)` (o `EnlaceApp` en componentes de servidor): sin cuenta llevan a `/registro?volver=…`. La puerta lee la ruta con `useSyncExternalStore` sobre `window.location` y no con `usePathname`, que la obligaría a ir dentro de `<Suspense>` y rompería la validación de navegación instantánea del layout.
- **Tiempo real**: una sola conexión STOMP por pestaña (`features/tiempo-real/`). Los mensajes que llegan se validan con zod antes de tocar la caché.
- **Formularios**: react-hook-form + zod con los mismos límites que el backend; `mostrarErrorDeEnvio` pone los errores del backend en cada campo. **Avisos**: sonner. **Estado global**: zustand, solo lo que no viene de la API.
- **Fechas**: se muestran en la zona horaria del lugar (la de su ciudad), no en la del navegador.
- **Imágenes**: `next/image`; las subidas se reducen antes en el navegador (`reducirImagen`).
- **Estilos**: Tailwind con los tokens (`bg-lago-500`, `text-tinta-suave`, `border-linea`…). Nunca colores hex sueltos. `cn()` para combinar clases; variantes con `cva` (`botonVariantes`).
- **Tests**: Vitest (`*.test.ts(x)` junto al archivo). Playwright para los flujos completos en el paso 8.

## Diseño
- **Portada** (`features/portada/`, `/es`): es de **todo el Perú** y tiene identidad propia, más viva que la app (ver [[ADR-0012 Paleta de identidad de la portada]]). En orden:
  - Cabecera morada fija.
  - Presentación: morado `chicha-900`, titular "¿Quién va [a la región] este finde?" donde la región gira con el color de su región (`PalabraGiratoria`), las dos puertas, las caras de los anfitriones y un collage de fotos en columnas inclinadas que se mueven (en el celular, una tira horizontal). En escritorio, el collage llega al borde derecho, las fichas se ven enteras (3 columnas, 4 en `2xl`) y el final del titular pasa por encima de las fotos.
  - Dos cintas cruzadas con lugares y vivencias.
  - Regiones: el fondo de toda la sección cambia al color de cada región. Avanza sola cada 7 s, con pausa y pausa al pasar el mouse o con el foco. Muestra el mapa del Perú con su punto, imperdibles, sabores y un collage. Si la región ya tiene lugares (`useRegiones()`), "Ver lugares"; si no, "Muy pronto" e invitación a ser anfitrión.
  - Cómo funciona, con el celular dibujado y stickers que flotan.
  - Anfitriones en afiches de color (foto o iniciales) y una casilla "¿Y tú?".
  - Próximas salidas.
  - Parte para anfitriones en amarillo.
  - Preguntas.
  - Cierre "¿Vamos?" en cochinilla.
  - Pie con todos los créditos.

  Datos de las regiones en `regiones.ts` (clave, slug del backend, colores y fotos) y textos en `portada.regiones.lista`. Fotos fijas en `features/portada/fotos/`, con su crédito en `fotos.ts` (Wikimedia: la licencia pide mostrarlo).
- **Movimiento de la portada**, siempre como mejora y respetando `prefers-reduced-motion`:
  - Al hacer scroll, con CSS: `data-revelar` (aparece) y `data-paralaje` (foto que se desplaza), con `animation-timeline: view()` dentro de `@supports`.
  - Cintas y columnas que se repiten: la lista va dos veces y se anima a `-50%`.
  - En JavaScript, `useMovimientoReducido()` (`lib/movimiento.ts`, con `useSyncExternalStore`: no usar `setState` en un efecto para esto, lo marca el lint).
  - Todo lo que avanza solo tiene botón de pausa (WCAG 2.2.2).
- **Clases de Tailwind siempre literales**: no se arman con `replace("bg-", "ring-")`, porque Tailwind no las detecta. Si un color se usa como fondo y como anillo, se guardan las dos clases (`fondo` y `anillo` en `regiones.ts`).
- **Feed de red social**: el inicio muestra los lugares como historias (`HistoriasLugares`, `features/feed/historias-lugares.tsx`) y las experiencias como publicaciones (`Publicacion`: anfitrión arriba, foto vertical 4:5 con "cuándo" encima, título, fecha, duración y cupos, "Quiero ir"); a la derecha, el perfil propio y los anfitriones para conocer. `/lugares` es un mosaico de fotos y los detalles abren con la foto a todo lo ancho. `Publicacion` también se usa en el detalle del lugar. Se probaron y descartaron una versión editorial (serif, bloque de fecha) y una agenda por días.
- Navegación (`components/app/navegacion.tsx`): en escritorio, **barra lateral izquierda** (`BarraLateral`) como Instagram o Threads en la web; en el celular, `CabeceraMovil` arriba (buscar, avisos, mensajes) y `PestanasMovil` abajo (Inicio · Lugares · Crear · Planes · Perfil). Al admin se le muestra un enlace "Panel admin".
- Mensajes en escritorio, como en LinkedIn (`features/chat/mensajes-acoplados.tsx`): desde 1600 px, columna fija a la derecha (espejo de la barra izquierda, sin tapar nada); más angosto, una ventana abajo a la derecha. En el celular, los mensajes son una pantalla.
- Utilidades del navegador: `lib/use-media.ts` (consultas de medios) y `lib/use-preferencia.ts` (sí/no recordado en `localStorage`, solo preferencias de interfaz).
- **Estado de interfaz en la URL sin ir al servidor**: `lib/url.ts` (`cambiarParametro`) usa `history.pushState`/`replaceState`, que Next 16 sincroniza con `useSearchParams`. Con `pushState` cuando "atrás" debe deshacerlo (abrir el visor de una publicación, `?p=`); con `replaceState` para lo que solo se recuerda (pestaña del perfil, `?ver=`). `useFiltrosUrl` (con `router.replace`) queda para los filtros que cambian datos del servidor.
- **Capas por encima de todo sin librerías**: `<dialog>` nativo con `showModal` para diálogos y visores (atrapa el foco; Esc cierra) y la Popover API para menús (`components/ui/menu-emergente.tsx`: junto al botón o como hoja desde abajo en el celular; se cierra al tocar fuera). Ojo: React propaga `onClose` de un `<dialog>` a los de afuera; comprobar `e.target === e.currentTarget`.
- Compartir: `lib/compartir.ts` (hoja del sistema en el celular, copiar el enlace en escritorio).
- **Filas que se deslizan de costado** (historias de lugares, lugares de un anfitrión): `components/ui/fila-desplazable.tsx`. Con el dedo o el trackpad se deslizan solas; con mouse muestra flechas (solo con `pointer: fine`) cuando queda más en esa dirección. Una fila con la barra oculta y sin flechas no se puede mover con el mouse.
- El precio de una experiencia solo aparece en su detalle, no en los listados ni en el feed.
- Admin (`features/admin/navegacion-admin.tsx`): `BarraAdmin` (escritorio) y `CabeceraAdmin` (celular), con la marca y la etiqueta "Admin", explicación corta por sección, contadores de pendientes y salida a la app.
- **Pocas tarjetas y ningún degradado**: separar con espacio y líneas; el texto va debajo de las fotos, no encima.
- **Fotos en el celular**: las del inicio y las del visor de publicaciones van de borde a borde y con esquinas rectas, como en Instagram; solo en escritorio se redondean. Se probó redondearlas en el celular (con margen y sin margen) y al usuario no le gustó ninguna de las dos: no volver a proponerlo.
- Sin foto de perfil, `Avatar` da a cada persona un tono propio de la paleta según su nombre. `tamano="perfil"` es responsivo (80 px en el celular, 152 px desde sm).
- **Perfil de anfitrión como Instagram** (pedido del usuario): cabecera con foto, cifras y acciones; lugares en círculos; pestañas con ícono (`Pestanas variante="perfil"`) y rejilla de fotos de 3 columnas que en el celular va de borde a borde. Botón gris `variante="suave"` para las acciones que acompañan a la principal y `VacioConIcono` para los vacíos de las pestañas.
- Antes de entregar una pantalla, revisarla con capturas reales y datos demo ([[demo]]), en el celular y en escritorio.
- Ver la skill `diseno-turismomach`: mucho espacio, tipografía grande, el lugar como protagonista, modo oscuro automático.
- Identidad de la app ([[ADR-0015 La app con los colores de la portada]]): neutros con alma morada (tinta `chicha-950` sobre blanco y lavanda; en oscuro, morado casi negro `#0d0619`), azul ultramar eléctrico `lago-*` (`#3348ff`) para la acción principal, cochinilla `acento-*` muy escasa para contadores, y ámbar `inti-*` para estrellas, «Crear», los stickers de fecha y lo activo en oscuro. Los colores de región van como anillos (`lib/colores-marca.ts`). La portada usa además el morado `chicha-*` como fondo de marca (`fondo-marca`), los tintes `violeta`, `selva`, `naranja`, `turquesa`, `musgo` y `nube`, y va **siempre en oscuro**, sin modo claro ni botón de tema: mientras `[data-portada]` está en pantalla, `:root:has([data-portada]:not([style*="display: none"]))` fija los neutros en morado (el `:not` excluye la portada que Next deja escondida con `<Activity>` al navegar) y la variante `dark:` se activa (en `globals.css`). Al entrar a la app vuelve el tema del usuario. Tipografía: Mona Sans en toda la app (titulares gruesos y algo más anchos con `font-stretch`); Geist Mono solo en datos técnicos del admin; sin serif. Íconos propios en `components/ui/iconos.tsx` (chullo para el anfitrión, cordillera en el pin) y, para lo que cuenta algo de la salida, los de viaje: `fecha` (calendario con el sol saliendo), `nuevaSalida`, `altitud` (apu nevado), `duracion` (sol con reloj), `nuevaFoto`, `grupo`; el pin `lugares` sirve de ubicación. Cada categoría tiene su dibujo en `features/categorias/icono-categoria.tsx` (`IconoCategoria`, por código; destello de respaldo para las nuevas). lucide queda solo para los íconos universales (flechas, ✕, ✓, +, papelera, ojo…) y el panel admin. Regla: si el ícono dice algo del viaje, se dibuja aquí con el mismo trazo (24, 1,75, puntas redondas); **no correr prettier**: el proyecto no lo usa y reformatea todo. Movimiento con `ease-resorte` / `ease-salida`, `FotoSuave` para las fotos y `ViewTransition` entre páginas. Logotipo: la chakana (`components/app/marca.tsx`).
- Tema: `lib/tema.ts` (`useTema`, `cambiarTema`, guarda en localStorage `turismomach.tema`) y `lib/tema-script.ts` (script en línea del layout raíz que pone `data-tema` antes de pintar; va aparte porque el layout es Server Component y no puede importar un módulo con hooks). El cambio se anima con la View Transitions API: el tema nuevo se revela en un círculo desde el botón. Control en `components/app/selector-tema.tsx`: `ElegirTema`, tres tarjetas con una vista previa de la app (Automático partido en diagonal). Vive solo en Configuración (`/perfil/ajustes` → Apariencia); ya no hay botón de tema en la barra lateral ni en la cabecera del celular.
- Fotos: en el feed, proporción real de cada foto medida al cargar (`useProporcion`, acotada a 4:5…1.91:1, 4:3 mientras carga y recordada en la visita para que no salte); en rejillas y portadas, 4:3 / 3:2 / 16:9. El backend no guarda ancho y alto: si algún día los da la API, el marco puede nacer con su forma.
- **Volver**: toda página interna de la app tiene cómo regresar. La regla vive en `lib/vuelta.ts` (`destinoDeVuelta`): al agregar una ruta interna nueva, se suma ahí su sección. La flecha la ponen la cabecera del celular y `VolverEscritorio`; los flujos a pantalla completa usan `salida` de `MarcoPasos`.
