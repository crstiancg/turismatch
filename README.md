# turismomach

Red social para no ir solo: alguien arma una salida a un lugar del Perú y otros se suman, solos, con amigos o en grupo.

| Carpeta | Qué es |
|---|---|
| `backend/` | API Spring Boot 4 + Spring Modulith (Java 21, Maven) |
| `frontend/` | Next.js 16 (App Router, TypeScript, Tailwind 4) |
| `vault/` | Documentación y memoria del proyecto (abrir como vault en Obsidian) |
| `deploy/` | Docker Compose: base de datos local (`local/`) y entorno demo del servidor (`demo/`) |

## Instalación

**[INSTALACION.md](INSTALACION.md)**: requisitos, base de datos con o sin Docker, configuración, arranque, tests y problemas comunes.

Resumen, si ya tienes Java 21, Node 24+ y PostgreSQL 17 con PostGIS (o Docker):

```bash
docker compose -f deploy/local/docker-compose.yml up -d   # solo si usas la base en Docker
# crea backend/config/application-dev.yml (ver INSTALACION.md, paso 4)
cd backend && ./mvnw spring-boot:run                       # API en http://localhost:8080 (Windows: .\mvnw.cmd)
cd frontend && npm install && npm run dev                  # App en http://localhost:3000
```

## Comandos frecuentes

```bash
# backend
./mvnw test                          # todos los tests (con Docker: Testcontainers; sin Docker: base local turismomach_test)
./mvnw test -Dtest=ModularityTests   # solo verificar límites entre módulos

# frontend
npm run api:generar   # regenera los tipos de la API desde el backend corriendo
npm run lint && npm run typecheck && npm test
```

## Despliegue
Imágenes Docker en `backend/Dockerfile` y `frontend/Dockerfile`. Hay un entorno demo en Dokploy (compose en `deploy/demo/`), descrito en [`vault/02-Arquitectura/Despliegue demo.md`](vault/02-Arquitectura/Despliegue%20demo.md). Producción usa almacenamiento S3: las variables están en `backend/.env.example`.

Más detalle en [`vault/00-Inicio.md`](vault/00-Inicio.md).
