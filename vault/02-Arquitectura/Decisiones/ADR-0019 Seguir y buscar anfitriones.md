---
tags: [adr]
estado: aceptada
fecha: 2026-12-09
---
# ADR-0019 Seguir y buscar anfitriones

**Contexto.**
- No había manera de encontrar anfitriones: solo aparecían en la página de un lugar o en la columna lateral del inicio.
- El usuario pidió una vista con todos, primero los de tu zona, y poder **seguir** anfitriones para que su contenido salga primero en el inicio, "algo así como TikTok".
- Decidido con el usuario: la búsqueda vive en la lupa (pestañas «Salidas · Anfitriones») y en la barra lateral; "tu zona" = viven en tu región o salen por ella; el inicio tiene «Para ti · Siguiendo»; del perfil solo se ve la cifra de seguidores (sin avisos ni lista de seguidos por ahora).

**Decisión.**
- **Región del anfitrión** (`anfitrion.region`, V19): se copia de su solicitud aprobada (`VerificacionService.aprobar` → `Anfitrion.ubicarEn`). Las ya aprobadas se rellenaron en la migración desde la solicitud o, si no había, desde `perfil.region`.
- **Seguir** (`anfitrion_seguidor`, V19): pk (anfitrión, seguidor), no a uno mismo. `POST|DELETE /api/anfitriones/{id}/seguir` son idempotentes y devuelven `{sigues, seguidores}`. Vive en [[anfitriones]]; los demás módulos leen `AnfitrionesApi.seguidosPor(cuentaId)`.
- **Búsqueda** `GET /api/anfitriones?q&lugar` (pública, con sesión opcional): por nombre sin acentos (`IdentidadApi.buscarPorNombre`, hasta 500 ids) y orden por grupos: 0 vive en tu región, 1 tiene un lugar de tu región (`LugaresApi.idsEnRegion`), 2 el resto; dentro, los más seguidos y luego los más antiguos. Cada tarjeta dice su `cercania` (`VIVE_EN_TU_REGION|CONOCE_TU_REGION|null`), `seguidores` y si la sigues. SQL dinámico en `ConsultaAnfitriones` (`NamedParameterJdbcTemplate`).
- **El algoritmo del inicio**:
  - Salidas «Para ti» (`/api/ofertas/para-ti`): primero **todas** las de quienes sigues y después el resto; dentro de cada grupo, el puntaje de gustos 3/región 2/pronto 1. (Al principio era +10 puntos, pero una salida ajena con 3 categorías de tus gustos y pronto también sumaba 10 y se colaba entre las de quienes sigues: se pasó a un criterio de orden aparte.)
  - Publicaciones «Para ti» (`/api/publicaciones/para-ti`): las de quien sigues cuentan como si fueran 3 días más nuevas; sin seguidos es igual a `/recientes`.
  - «Siguiendo» (`/api/ofertas/siguiendo`, `/api/publicaciones/siguiendo`): solo lo de quienes sigues; vacío si no sigues a nadie. **Actualización 2026-12-09**: las pestañas «Para ti · Siguiendo» se quitaron del inicio a pedido del usuario ("arruina la vibra de esa parte", tras probar subrayado, píldora y rayita). El inicio es solo «Para ti», que ya pone primero lo de quienes sigues. Los dos endpoints `/siguiendo` quedan en el backend (con test) sin uso en el frontend, por si vuelve como otra vista.
  - Las cuatro rutas son personales: van en `RUTAS_PERSONALES_BAJO_COMODIN`.

- **La vista** (`/anfitriones`), rediseñada el mismo día porque la primera (una lista tipo "a quién seguir") "está todo raro": como la búsqueda de diseñadores de Dribbble, cada anfitrión va **con su trabajo**: sus 4 fotos más nuevas (`GET /api/publicaciones/portadas?anfitriones=…`, una foto por publicación, en lote), la región en su color de tejido, sus categorías en íconos de color y Seguir. Arriba, píldoras de categorías para filtrar (`GET /api/anfitriones?categoria=`). Sin tarjetas ni degradados; en el celular las fotos van de borde a borde y rectas.

**Consecuencias.**
- Es un orden por reglas simples, no un modelo de recomendación: fácil de explicar y de ajustar (los pesos están en las consultas, con comentario).
- La búsqueda por nombre cruza módulos con una lista de ids; con muchos miles de anfitriones convendría un índice de búsqueda propio (o una vista) en lugar de 500 ids.
- La búsqueda y el perfil ahora dependen de quién mira: en el frontend sus claves llevan el id de la cuenta (`["anfitriones", …, quien, …]`) y ya no empiezan por `"publico"`.
- Pendiente si se pide: aviso "X empezó a seguirte", lista de seguidos en el perfil, sugerencias de a quién seguir en la bienvenida.
