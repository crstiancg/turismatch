---
name: buenas-practicas-backend
description: Principios SOLID, código limpio y reglas del backend de turismomach (Java 21, Spring Boot 4, Spring Modulith, JPA, PostgreSQL). Úsala SIEMPRE antes de escribir, modificar o revisar código Java en backend/ (controllers, servicios, entidades, repositorios, migraciones Flyway, seguridad o tests).
---

# Buenas prácticas del backend

Complementa `vault/02-Arquitectura/Convenciones backend.md` (estructura, capas y configuración). Aquí está el **cómo escribir** el código. Si algo de aquí choca con el código existente, se sigue el patrón del código y se avisa.

## SOLID aplicado a este proyecto

### S: Responsabilidad única
Cada clase tiene **una razón para cambiar**:

| Capa | Hace | No hace |
|---|---|---|
| `api/` controller | HTTP: ruta, validar el DTO con `@Valid`, llamar a un servicio, envolver en `ApiResponse` | lógica de negocio, acceso a repositorios |
| `application/` servicio | un caso de uso: orquesta, transacciones, reglas de permisos de propiedad | SQL, detalles HTTP |
| `domain/` entidad | estado y **reglas propias** (`oferta.reservarCupos(n)`) | llamar a otros servicios |
| `infrastructure/` | repositorios, consultas SQL, adaptadores externos | reglas de negocio |

Señal de alarma: un servicio que además manda correos, sube archivos y calcula promedios. Divídelo, o publica un **evento** y deja que otro módulo reaccione (`CuentaRegistrada` → `notificaciones` envía la bienvenida).

### O: Abierto/cerrado
Para agregar un comportamiento nuevo se **añade una clase**, no se edita un `switch`. Ejemplo real: `AlmacenamientoArchivos` tiene `LocalAlmacenamientoArchivos` y `S3AlmacenamientoArchivos`, elegidos por configuración, y ningún módulo cambió al agregar el segundo. Si te ves escribiendo `if (tipo == X) … else if (tipo == Y)` sobre un tipo que crecerá, usa estrategias (una implementación por caso, inyectadas como `List<Estrategia>` o `Map<String, Estrategia>`).

### L: Sustitución de Liskov
Toda implementación cumple el contrato documentado en la interfaz. Si `disponible()` dice "true si responde", ninguna implementación lanza excepción ahí. No sobrescribas métodos para lanzar `UnsupportedOperationException`: eso significa que la interfaz está mal partida (ver I).

### I: Segregación de interfaces
- La API pública de un módulo (`LugaresApi` en el paquete raíz) expone **solo** lo que otros módulos usan hoy, no todo el servicio.
- **Un DTO por caso de uso**: `CrearOfertaRequest` y `ActualizarOfertaRequest`, no un `OfertaDto` gigante con campos que a veces se ignoran. Las respuestas igual: `OfertaResumen` para listados y `OfertaDetalle` para la página.

### D: Inversión de dependencias
- Depende de interfaces de `compartido` o de la API pública de otro módulo, nunca de sus clases internas (`ModularityTests` lo verifica).
- **Inyección por constructor** siempre: campos `private final` + `@RequiredArgsConstructor`. Nunca `@Autowired` en campos.
- Lo externo (correo, almacenamiento, pagos, mapas) va detrás de una interfaz nuestra, para poder cambiar de proveedor y probar sin red.

## Código limpio
- **Nombres del dominio en español**, claros y completos: `reservarCupos`, `cuentaId`, `OfertaNoDisponible`. Sin abreviaturas (`usr`, `tmp`, `data2`).
- **Métodos cortos** que hacen una cosa. Retornos tempranos en vez de `if` anidados.
- **Inmutabilidad**: DTOs y eventos como `record`. Las entidades exponen métodos de negocio, no setters sueltos.
- **Nada de `null` como resultado de búsqueda**: los repositorios devuelven `Optional`, y el servicio decide `orElseThrow(() -> AppException.notFound("…"))`.
- **Comentarios que explican el porqué**, no el qué. Las decisiones no obvias se documentan donde se toman (ver los comentarios de `application-dev.yml`).
- **KISS / YAGNI**: no construyas para requisitos imaginarios. **DRY** con la regla de tres: a la tercera repetición, se extrae.
- Sin código muerto ni `System.out`. Logs con `@Slf4j`; nunca registres contraseñas, tokens, documentos ni datos personales completos.

## Errores y validación
- Validación de entrada en el borde: Bean Validation en los records de request (`@NotBlank`, `@Size`, `@Email`, `@StrongPassword`) + `@Valid` en el controller.
- Reglas de negocio en el servicio o la entidad → `AppException.badRequest/notFound/conflict/forbidden`. Los mensajes están en español y son útiles para el usuario final.
- No captures excepciones para ignorarlas. Si capturas, registra el problema y responde algo concreto.

## Persistencia (JPA + PostgreSQL)
- **Flyway es dueño del esquema**: una migración nueva por cambio (`V<n>__descripcion.sql`); nunca edites una ya aplicada.
- Fechas en `Instant` / `timestamptz` (UTC). Ubicaciones con PostGIS `geography(Point, 4326)`.
- **Sin N+1**: en los listados usa `join fetch`, `@EntityGraph` o proyecciones DTO. Toda lista es **paginada** (`Pageable` → `PageResponse`).
- Índices en la misma migración que crea la columna por la que se filtra u ordena (GiST para geografía, GIN trigram para búsqueda de texto).
- `@Transactional` en los métodos públicos del servicio que escriben; `@Transactional(readOnly = true)` en las consultas. Nunca en controllers.
- Concurrencia: `@Version` (bloqueo optimista) en entidades editables, y actualizaciones condicionales atómicas para cupos o contadores.

## Seguridad
- Rutas públicas **una por una** en `SecurityConfig`; todo lo demás requiere autenticación.
- Permisos con `@PreAuthorize("hasAuthority('oferta:publicar')")`. La **propiedad** ("solo sus ofertas") se valida en el servicio con el id del usuario autenticado, nunca con un id que mande el cliente.
- Nunca devuelvas entidades ni campos sensibles (hash de contraseña, documentos): siempre DTOs.
- Archivos: claves generadas por el servidor (`ClavesDeArchivo`); valida el tipo y el tamaño en el borde.

## Contrato con el frontend
- Todo campo de un record DTO es **obligatorio** en OpenAPI salvo `@Nullable` (JSpecify). Pon `@Nullable` solo si de verdad puede faltar.
- `@Operation(summary = "…")` en cada endpoint y `@Tag` por controller.
- Después de cambiar un endpoint o un DTO: `npm run api:generar` en `frontend/`.

## Tests
- Lógica de dominio y reglas → tests unitarios sin Spring (rápidos).
- Endpoints, repositorios y seguridad → `@SpringBootTest` + `@Import(TestcontainersConfiguration.class)` (PostGIS real).
- Nombres que describen el comportamiento en español: `noSePuedeReservarMasCuposDeLosDisponibles()`.
- Cada bug corregido deja un test que lo reproduce.
- `ModularityTests` debe pasar siempre: si falla, expón lo necesario en la API pública del módulo o usa un evento. No abras paquetes.

## Antes de dar algo por terminado
1. `./mvnw test` (o al menos `-Dtest=ModularityTests` más los tests del módulo, si Docker no está disponible), y dilo con honestidad.
2. Regenera el cliente si cambió el contrato.
3. Actualiza la nota del módulo en `vault/03-Modulos/` (rutas, endpoints, tablas, eventos, "Notas no obvias") y la bitácora.
