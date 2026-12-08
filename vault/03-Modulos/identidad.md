---
modulo: identidad
estado: por probar
depende_de: [compartido]
tags: [modulo]
---
# identidad

## Propósito
Quién eres y qué puedes hacer: cuentas, contraseñas, sesión (JWT + refresh rotado), roles, permisos y **perfil público**. Desde el paso 1 incluye lo que antes era [[usuarios]] ([[ADR-0005 Identidad y perfil en un solo módulo]]). Ver [[Roles y permisos]].

## Dónde está el código
- Backend: `backend/src/main/java/pe/turismomach/identidad/`
  - Raíz (API pública): `IdentidadApi`, `PersonaResumen`, eventos `CuentaRegistrada`, `CuentaSuspendida`
  - `api/`: `AuthController`, `YoController`, `UsuariosController`, `AdminUsuariosController`, `CookieRefresco`
  - `application/`: `AuthService` (registro, login, contraseñas), `SesionService` (refresh), `PerfilService`, `AdminUsuariosService`, `IdentidadApiImpl`, `TokensJwt`, `CuentasEnCache`, `AdminInicial`, `IdentidadProperties`, `IdentidadConfig` (BCrypt 12), `Hashes`
  - `domain/`: `Cuenta`, `Perfil`, `TokenRefresco`, `TokenRestablecer`, `EstadoCuenta`
  - `infrastructure/`: repositorios, `PermisosDeRoles` (rol → permisos desde la base), `ConsultaUsuariosAdmin` (SQL del buscador admin)
- Seguridad HTTP (fuera del módulo): `config/security/FiltroJwt`, `LimiteDeIntentos`, `SecurityConfig`
- Migración: `V3__identidad.sql`
- Tests: `backend/src/test/java/pe/turismomach/identidad/IdentidadTest.java` y la ayuda `soporte/ClienteDePrueba`
- Frontend: ver la sección Frontend

## Modelo (tablas)
- `cuenta`: id uuid, email (único, minúsculas), password_hash, estado `ACTIVA|SUSPENDIDA`, motivo_suspension, intentos_fallidos, bloqueada_hasta, credenciales_cambiadas_en, ultimo_acceso_en
- `perfil`: cuenta_id (pk), nombre, bio, foto_clave, idiomas (texto separado por comas), ciudad
- `rol`, `permiso`, `rol_permiso`, `cuenta_rol` (semilla de 3 roles y 11 permisos en V3)
- `token_refresco`: hash SHA-256, familia, expira_en, revocado_en
- `token_restablecer`: hash SHA-256, expira a los 30 min, usado_en

## API (endpoints)
Públicos:
- `POST /api/auth/registro` (201): crea una cuenta VIAJERO **sin código de verificación** (pospuesto) y abre sesión
- `POST /api/auth/login` · `POST /api/auth/refresh` · `POST /api/auth/logout`
- `POST /api/auth/password/olvido` (siempre responde lo mismo) · `POST /api/auth/password/restablecer`
- `GET /api/usuarios/{id}`: perfil público (sin email)

Con sesión:
- `GET /api/yo`: `CuentaActual` (datos, roles y permisos)
- `GET|PUT /api/yo/perfil` · `POST|DELETE /api/yo/foto` (multipart `foto`)
- `POST /api/auth/password/cambiar`: cierra todas las sesiones y abre una nueva

Admin (`usuario:gestionar`):
- `GET /api/admin/usuarios?texto&rol&estado&pagina&tamano`
- `POST /api/admin/usuarios/{id}/suspender` (`{motivo}`) · `POST /api/admin/usuarios/{id}/reactivar`
- `PUT /api/admin/usuarios/{id}/roles` (`{roles}`) · `GET /api/admin/roles`

## Eventos
- Publica: `CuentaRegistrada(cuentaId, nombre)`, `CuentaSuspendida(cuentaId, motivo)`
- Escucha: —

## API pública para otros módulos (`IdentidadApi`)
`autenticarToken` (la usan `FiltroJwt` y el WebSocket del [[chat]]), `resumenes`/`resumen` (nombre y foto sin N+1), `email`, `tieneRol`, `asignarRol` (la usa [[anfitriones]]), `suspender` (la usa [[moderacion]]), `contarCuentas`, `contarConRol`.

## Configuración
- `app.identidad.jwt-secret` (base64, ≥ 32 bytes), `access-ttl` 15m, `refresh-ttl` 30d, `cookie-segura`, `frontend-url`
- `app.identidad.admin-inicial.{email,password,nombre}`: en local, en `backend/config/application-dev.yml`; en producción, `ADMIN_INICIAL_*`

## Frontend
- `lib/sesion/almacen.ts`: sesión en memoria (zustand) con `estado` (`iniciando | anonimo | autenticado`), `token` y `cuenta`; ayudas `tieneRol` y `tienePermiso`.
- `lib/api/cliente.ts`: `api` (openapi-fetch) con `fetchConSesion`. Espera a que la sesión deje de estar "iniciando", agrega el Bearer y, ante un 401, renueva **una sola vez para todas las peticiones a la vez** (`renovarSesion`) y reintenta.
- `components/providers.tsx` (`CicloDeSesion`): renueva la sesión al cargar la app; al quedar anónimo borra de la caché todo lo que no empieza con `"publico"`. Con sesión guarda la cookie `tm_conoce` (`lib/portada.ts`): ese navegador ya no ve la portada y entra directo al inicio ([[ADR-0011 Portada en la raíz y el inicio en su propia ruta]]).
- `components/app/protegido.tsx`: sin sesión lleva a `/ingresar?volver=…`; con `rol`, sin ese rol muestra "sin acceso".
- `features/identidad/`: `esquemas.ts` (zod con las reglas del backend: contraseña de 10 a 72 caracteres, con letra y número), `use-acceso.ts`, `formularios-acceso.tsx`, `use-perfil.ts`, `mi-perfil.tsx`.
- `lib/formularios.ts`: `destinoSeguro(volver)` solo acepta rutas internas (evita redirecciones abiertas); `mostrarErrorDeEnvio` pone los errores por campo del backend en el formulario.
- Páginas: `/ingresar`, `/registro`, `/recuperar`, `/restablecer?token=`, `/perfil`; admin `/admin/usuarios` (`features/admin/usuarios-admin.tsx`). Ingresar y registrarse respetan `?volver=` (registro: por defecto `/lugares`; ingreso: `/inicio`).

## Notas no obvias
- `CuentasEnCache.olvidar()` invalida al instante **y otra vez al terminar la transacción**: si una petición concurrente recarga la cuenta antes del commit, se quedaría un minuto con roles o estado viejos (pasaba en los tests: un admin recién nombrado recibía 403).
- **El JWT solo lleva el id** (`sub`) y `iat`. Roles, permisos y estado se leen en cada petición de `CuentasEnCache` (Caffeine, 1 min, se invalida en cada cambio). Así suspender o cambiar roles surte efecto al instante, sin esperar a que venza el token.
- Un token con `iat` anterior a `credenciales_cambiadas_en` (truncado a segundos) no vale: cambiar la contraseña o suspender invalida los access tokens ya emitidos.
- **Refresh rotado por familia**: cada uso revoca el actual y emite otro. Reusar uno revocado dentro de 30 s **y con la sesión aún abierta** devuelve solo un access token (dos pestañas a la vez); en cualquier otro caso se revoca la familia (posible robo). La condición "sesión abierta" se agregó después de encontrar que, sin ella, un refresh viejo seguía sirviendo 30 s tras un logout o un cambio de contraseña.
- Cookie `tm_refresh`: httpOnly, SameSite=Lax, `Path=/api/auth`, Secure en producción. El access token vive en memoria en el frontend.
- Login con `@Transactional(noRollbackFor = AppException)` para que el contador de fallos se guarde aunque responda 401. 5 fallos → bloqueo de 15 min.
- `LimiteDeIntentos` (por IP, en memoria): 30/5 min para login, registro y restablecer; 5/15 min para olvido; 120/5 min para refresh. `server.forward-headers-strategy: native` para contar la IP real detrás del rewrite de Next. Con varias réplicas habrá que pasarlo a Redis.
- En desarrollo los correos salen en la consola (`app.correo.proveedor=log`): el enlace de restablecer aparece en el log del backend.
- En los tests, cada petición de `ClienteDePrueba` sale de una IP aleatoria para no chocar con el límite.

## Pendientes
- Verificación del correo con código (pospuesta por decisión del usuario)
- Login con Google (pospuesto)

## Historial
- 2026-12-07: nota creada con el diseño inicial
- 2026-12-07: backend del paso 1 hecho y probado (registro, login, refresh rotado, contraseñas, perfil, admin de usuarios); se fusiona [[usuarios]]
- 2026-12-07: `CuentaReactivada` (la escucha [[anfitriones]]); la caché de cuentas también se invalida después del commit
- 2026-12-07: el registro respeta `?volver`; al abrir sesión se guarda `tm_conoce` (portada, ADR-0011)
- 2026-12-07: frontend hecho (typecheck, lint, Vitest y build pasan); falta recorrerlo en el navegador
