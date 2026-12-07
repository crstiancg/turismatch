# turismomach

Red social de turismo: viajeros encuentran anfitriones locales en lugares curados por los administradores.

| Carpeta | Qué es |
|---|---|
| `backend/` | API Spring Boot 4 + Spring Modulith (Java 21, Maven) |
| `frontend/` | Next.js 16 (App Router, TypeScript, Tailwind 4) |
| `vault/` | Documentación y memoria del proyecto (abrir como vault en Obsidian) |

## Desarrollo local (sin Docker)

Requisitos: **Java 21 · Node 24+ · PostgreSQL 17 con PostGIS**.

### Una sola vez
1. Instalar PostGIS para PostgreSQL 17. Opción A: *Application Stack Builder* → *Spatial Extensions* → **PostGIS Bundle for PostgreSQL 17**. Opción B: descomprimir el paquete oficial `postgis-bundle-pg17-*.zip` de https://download.osgeo.org/postgis/windows/pg17/ y copiar `bin`, `lib`, `share` y `gdal-data` sobre `C:/Program Files/PostgreSQL/17` **sin reemplazar archivos existentes** (las DLL de PostgreSQL son más nuevas).
2. Crear la base: `create database turismomach;` (con el usuario `postgres`).
3. Crear `backend/config/application-dev.yml` (está en `.gitignore`) con la contraseña de tu Postgres:
   ```yaml
   spring:
     datasource:
       password: "tu-contraseña"
   ```

### Cada día
```bash
cd backend && ./mvnw spring-boot:run     # API en http://localhost:8080   (Windows: .\mvnw.cmd spring-boot:run)
cd frontend && npm install && npm run dev # App en http://localhost:3000
```

- Las migraciones de Flyway se aplican solas al arrancar el backend.
- Los archivos subidos se guardan en `backend/almacenamiento-local/` y se sirven en `/archivos/...`.
- Swagger: http://localhost:8080/swagger-ui.html

## Comandos frecuentes

```bash
# backend
./mvnw test                          # todos los tests (los de integración usan Testcontainers: necesitan Docker)
./mvnw test -Dtest=ModularityTests   # solo verificar límites entre módulos (sin Docker)

# frontend
npm run api:generar   # regenera los tipos de la API desde el backend corriendo
npm run lint && npm run typecheck && npm test
```

## Producción
Producción usa Docker y almacenamiento S3 (AWS S3 o Cloudflare R2). Variables en `backend/.env.example`. Los Dockerfile se agregan antes del primer despliegue.

Más detalle en [`vault/00-Inicio.md`](vault/00-Inicio.md).
