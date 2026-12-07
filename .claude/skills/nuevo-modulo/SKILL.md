---
name: nuevo-modulo
description: Lista de pasos para construir o ampliar un módulo de turismomach de punta a punta (migración Flyway, capas del backend, API pública, eventos, permisos, tests, cliente TypeScript, pantallas y vault). Úsala al empezar cualquier paso de la hoja de ruta o una funcionalidad que toque backend y frontend (identidad, lugares, anfitriones, ofertas, solicitudes, chat, reseñas, moderación…).
---

# Construir un módulo de punta a punta

Aplica junto con `buenas-practicas-backend`, `buenas-practicas-frontend` y `diseno-turismomach`. Para funcionalidades grandes con dudas de diseño, puedes apoyarte en `/feature-dev`.

## 0. Entender antes de escribir
1. Lee `vault/00-Inicio.md`, la nota del módulo (`vault/03-Modulos/<modulo>.md`) y el paso correspondiente en `vault/01-Producto/Hoja de ruta.md`.
2. Lee las notas de los módulos de los que depende (campo `depende_de`).
3. Si hay decisiones de producto abiertas (qué campos, qué reglas, quién puede qué), pregúntalas **antes** de programar, con una recomendación para cada una.

## 1. Base de datos
- Nueva migración `backend/src/main/resources/db/migration/V<n>__<modulo>_<descripcion>.sql` (siguiente número libre).
- Tablas en snake_case singular, `id` (`bigint generated always as identity` o `uuid`), `created_at`/`updated_at timestamptz not null`, `version bigint` si la entidad se edita.
- Claves foráneas, `check` para estados, e índices para cada filtro u orden (GiST para geografía, GIN trigram para texto).
- Permisos nuevos: inserta en `permiso` y asígnalos en `rol_permiso` en la misma migración.

## 2. Backend (`backend/src/main/java/pe/turismomach/<modulo>/`)
```
<modulo>/
├── package-info.java       @ApplicationModule(displayName = "…")
├── <Modulo>Api.java         API pública (solo lo que otros módulos necesitan)
├── <Evento>.java            eventos publicados (records)
├── api/                     controllers (@Tag, @Operation, @PreAuthorize)
├── application/             servicios (@Transactional), listeners de eventos (@ApplicationModuleListener)
├── domain/                  entidades (extienden BaseEntity) y reglas
├── dto/                     records de request/response (@Nullable solo si de verdad puede faltar)
└── infrastructure/          repositorios y consultas
```
- Rutas: `/api/<recurso>` (públicas o con sesión) y `/api/admin/<recurso>` (panel). Las públicas se agregan **una por una** en `SecurityConfig`.
- Comunicación con otros módulos: llama a su `*Api` o escucha sus eventos. Nunca importes sus subpaquetes.

## 3. Tests del backend
- Unitarios para las reglas del dominio.
- Integración (`@SpringBootTest` + `TestcontainersConfiguration`) para cada endpoint: caso feliz, validación (400), sin sesión (401), sin permiso (403) y recurso de otro usuario (403/404).
- `./mvnw test`. Si Docker no está disponible, `-Dtest=ModularityTests` y avisa qué no se pudo correr.

## 4. Contrato
Con el backend corriendo: `cd frontend && npm run api:generar`. Revisa el diff de `esquema.d.ts`: los campos opcionales deben ser solo los `@Nullable`.

## 5. Frontend
- `features/<modulo>/`: hooks (`use-*.ts`) con TanStack Query sobre `api`, y los componentes del módulo.
- Páginas en `app/[lang]/…` (públicas) o en el área con sesión, y `app/[lang]/admin/…` para el panel.
- Textos nuevos en `es.json` **y** `en.json`.
- Estados de carga, error, vacío y éxito. Diseño según `diseno-turismomach`.
- `npm run lint && npm run typecheck && npm test` (y `npm run build` si cambiaste rutas).

## 6. Probar de punta a punta
Backend (`.\mvnw.cmd spring-boot:run`) + frontend (`npm run dev`) y recorrer el flujo real en http://localhost:3000. Comprueba los permisos con cada rol.

## 7. Memoria
- Nota del módulo: `estado`, rutas reales del código, tablas, endpoints, eventos, permisos, **Notas no obvias** e Historial.
- `vault/00-Inicio.md`: estado en la tabla de módulos.
- `vault/01-Producto/Hoja de ruta.md`: marca el paso.
- Bitácora del día (`vault/04-Bitacora/AAAA-MM-DD.md`): hecho, decisiones, lo que quedó sin verificar.
- Decisión de arquitectura nueva → ADR en `vault/02-Arquitectura/Decisiones/`.

## 8. Cierre
Resumen para el usuario: qué funciona (verificado), qué no se pudo verificar, y qué decisiones tomaste. Commit solo si el usuario lo pide; Git lo gestiona él.
