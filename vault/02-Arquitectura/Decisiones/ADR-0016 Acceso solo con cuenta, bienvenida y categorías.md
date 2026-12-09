---
tags: [adr]
estado: aceptada
fecha: 2026-12-09
---
# ADR-0016 Acceso solo con cuenta, bienvenida y categorías

**Contexto.**
- Hasta ahora cualquiera podía ver el inicio, los lugares, las salidas y los perfiles sin cuenta. La portada era una invitación, pero no una puerta.
- Los gustos eran texto libre: «especialidades» del anfitrión separadas por comas, y nada en las personas ni en las salidas. Con texto libre no se puede cruzar a nadie con nadie.
- El usuario pidió:
  - que todos lleguen a la portada y que, para ver lo demás, tengan que entrar o registrarse;
  - al registrarse, preguntar de dónde es y qué le gusta hacer, con categorías **predefinidas**;
  - categorías también para los anfitriones, y con eso armar el algoritmo de qué mostrar;
  - un registro «lo más chévere y hermoso», con fotos, como la portada.
- Respuestas del usuario a las preguntas abiertas:
  - sin cuenta solo se ve la portada;
  - un enlace compartido de una salida muestra una vista previa y la invitación a unirse;
  - el admin mantiene la lista desde el panel;
  - la lista inicial es la de 14 categorías que se le propuso.

**Decisión.**
- **Puerta en el frontend** (`components/app/puerta-app.tsx`, con la lógica pura en `lib/puerta.ts`) sobre todo el marco `(app)`:
  - sin sesión, a la portada si es la primera vez (sin la cookie `tm_conoce`) y si no, a `/ingresar?volver=…`;
  - con sesión pero sin bienvenida, a `/bienvenida?volver=…`;
  - el detalle de una salida (`/ofertas/{id}`) es la única excepción: sin cuenta muestra la vista previa (`vista-previa-salida.tsx`).
- La app siempre se renderiza debajo (`inert`) y la puerta la tapa con un «Cargando»; así se cumple la regla de que un layout siempre muestra `{children}` (navegación instantánea de Next 16).
- **El backend no cambia sus lecturas públicas.** La puerta es de experiencia, no de seguridad: los datos públicos (lugares, salidas, perfiles) siguen siendo públicos en la API, porque la vista previa, la portada y los enlaces compartidos los necesitan.
- **Acceso con su propio diseño**: ingresar, registro, recuperar, restablecer y bienvenida viven en el grupo `(acceso)`, en oscuro como la portada (`data-portada`), con columnas de fotos en movimiento y botones amarillos.
- **Bienvenida en 3 pasos** (`features/identidad/bienvenida/`):
  - de dónde eres: una región del Perú o un país;
  - qué te gusta: mínimo 3 categorías, en mosaico de fotos;
  - listo: tus gustos y tres salidas para ti.
  - Se guarda al pasar al tercer paso (`PUT /api/yo/gustos`); desde ahí `bienvenidaPendiente` es `false`. El admin nunca la ve.
- **Categorías en un módulo propio** ([[categorias]]): una tabla con código fijo y las tablas de unión en cada módulo dueño de su dato (`perfil_interes`, `anfitrion_categoria`, `oferta_categoria`). Anfitrión: hasta 6. Salida: de 1 a 3.
- **«Para ti», versión 1** (`GET /api/ofertas/para-ti`, el feed del inicio). Por cada salida publicada que no empezó:
  - 3 puntos por cada categoría que coincide con tus gustos;
  - 2 si el lugar está en tu región;
  - 1 si empieza en los próximos 14 días;
  - se ordena por puntos, luego por fecha e id, para que la paginación sea estable.
- Los enlaces de la portada a la app llevan a `/registro?volver=…` (`useEnlaceApp`), para no rebotar en la puerta.

**Consecuencias.**
- Se pierde el «mirar sin cuenta» y, con él, algo de tráfico curioso. A cambio, cada persona entra con gustos y la app puede conectar mejor desde el primer día.
- La puntuación es simple y se calcula en SQL en cada página: sirve para el MVP. Si crece, se puede guardar una puntuación o pasar a algo con aprendizaje.
- `anfitrion.especialidades` desaparece (V16): los anfitriones demo se pasaron a categorías; en el entorno demo, al desplegar V16, los anfitriones reales tendrán que elegir sus categorías.
- La API sigue respondiendo a un cliente sin sesión. Si algún día los datos tienen que ser privados de verdad, habrá que cerrar las rutas en `SecurityConfig`.
