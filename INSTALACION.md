# Manual de instalación para desarrolladores

Cómo levantar turismomach en tu máquina para programar: la base de datos, el backend (Spring Boot) y el frontend (Next.js). Al terminar tendrás la app en http://localhost:3000 con datos de prueba (lugares, gente, salidas, chats) y podrás entrar como admin o como cualquier persona demo.

Hay dos formas de tener la base de datos. Elige una:

| | Opción A: sin Docker | Opción B: con Docker |
|---|---|---|
| Base de datos | PostgreSQL + PostGIS instalados en tu máquina | PostgreSQL + PostGIS en un contenedor |
| Backend y frontend | En tu máquina | En tu máquina (igual que en A) |
| Conviene si… | No tienes o no quieres Docker | Ya usas Docker o te cuesta instalar PostGIS (p. ej. en Windows) |

En las dos opciones, el backend y el frontend corren fuera de Docker. Así tienes recarga en caliente y depuras con tu editor.

**Puertos en desarrollo**: app en 3000, API en 8080 y PostgreSQL en 5432. Si tienes otro proyecto que usa los mismos, mira «Cambiar los puertos» (paso 9). PostgreSQL sí se comparte: cada proyecto usa su propia base dentro del mismo servidor.

---

## 1. Lo que necesitas

| Herramienta | Versión | Para qué | Cómo comprobarlo |
|---|---|---|---|
| Git | cualquiera reciente | Clonar el repositorio | `git --version` |
| Java (JDK) | **21** (recomendado: [Eclipse Temurin](https://adoptium.net/)) | Backend | `java -version` |
| Node.js | **24 o más** (con npm) | Frontend | `node -v` |
| PostgreSQL + PostGIS | **PostgreSQL 17 y PostGIS 3.5** | Base de datos (opción A) | `psql --version` |
| Docker | Docker Desktop o Docker Engine con Compose | Base de datos (opción B) y tests de integración | `docker compose version` |

No hace falta instalar Maven: el repositorio trae su propio *wrapper* (`mvnw` / `mvnw.cmd`).

Recomendado:
- **Editor**: IntelliJ IDEA o VS Code (con las extensiones de Java y de ESLint).
- **[Obsidian](https://obsidian.md/)**, para leer la documentación de `vault/`.

## 2. Clonar el repositorio

```bash
git clone https://github.com/crstiancg/turismatch.git turismomach
cd turismomach
```

| Carpeta | Qué hay |
|---|---|
| `backend/` | API Spring Boot 4 + Spring Modulith (Java 21, Maven) |
| `frontend/` | Next.js 16 (App Router, TypeScript, Tailwind 4) |
| `vault/` | Documentación y memoria del proyecto |
| `deploy/` | Docker Compose: base de datos local (`local/`) y entorno demo del servidor (`demo/`) |

## 3. La base de datos

### Opción A: PostgreSQL instalado (sin Docker)

**1. Instala PostgreSQL 17 con PostGIS** según tu sistema:

- **Windows**:
  1. Instala PostgreSQL 17 con el instalador de [EDB](https://www.postgresql.org/download/windows/). Anota la contraseña que le pongas al usuario `postgres`.
  2. Al final, el instalador abre el **Application Stack Builder**. Ahí elige *Spatial Extensions* → **PostGIS Bundle for PostgreSQL 17**.
  3. Si el Stack Builder falla, descarga `postgis-bundle-pg17-*.zip` de https://download.osgeo.org/postgis/windows/pg17/. Copia sus carpetas `bin`, `lib`, `share` y `gdal-data` sobre `C:\Program Files\PostgreSQL\17` **sin reemplazar los archivos que ya existen**.
- **macOS**: lo más simple es [Postgres.app](https://postgresapp.com/), que ya trae PostGIS. Elige la versión 17.
- **Ubuntu / Debian**: agrega el repositorio oficial de PostgreSQL ([instrucciones](https://www.postgresql.org/download/linux/ubuntu/)) e instala:
  ```bash
  sudo apt install postgresql-17 postgresql-17-postgis-3
  sudo -u postgres psql -c "alter user postgres password 'tu-contraseña';"
  ```

**2. Crea las dos bases**: la de la app y la de los tests. Conéctate como `postgres` (con `psql -U postgres` o pgAdmin) y ejecuta:

```sql
create database turismomach;
create database turismomach_test;
```

Las extensiones (PostGIS, citext, pg_trgm, unaccent) **no se crean a mano**: las crea la primera migración de Flyway cuando arranca el backend.

### Opción B: PostgreSQL en Docker

Desde la raíz del repositorio:

```bash
docker compose -f deploy/local/docker-compose.yml up -d
```

- Así queda la base:
  - PostgreSQL 17 + PostGIS en `localhost:5432`;
  - base `turismomach`, usuario `postgres` y contraseña `postgres`.
- El contenedor solo escucha en tu máquina (127.0.0.1).
- **Si ya tienes otro PostgreSQL en el puerto 5432**:
  1. Levanta este en otro puerto con `DB_PORT=5433 docker compose -f deploy/local/docker-compose.yml up -d`.
  2. Arranca el backend con la misma variable: `DB_PORT=5433` (ver el paso 5).
- **Para detenerlo**: `docker compose -f deploy/local/docker-compose.yml down`. Los datos se quedan.
- **Para borrar la base y empezar de cero**: agrega `-v` al comando anterior.
- No necesitas `turismomach_test`: con Docker disponible, los tests de integración levantan su propia base desechable.

## 4. Configura el backend

El backend lee tus valores locales de **`backend/config/application-dev.yml`**. Ese archivo está en `.gitignore` y **nunca se sube a Git**. Créalo así:

```yaml
spring:
  datasource:
    password: "tu-contraseña-de-postgres"   # en la opción B: postgres

app:
  identidad:
    # Base64 de al menos 32 bytes. Genera uno con el comando de abajo.
    jwt-secret: "pega-aquí-el-secreto"
    # Primera cuenta ADMIN: se crea al arrancar si no hay ninguna.
    admin-inicial:
      email: "admin@turismomach.local"
      password: "una-contraseña-para-tu-máquina"
      nombre: "Administración"
```

Para generar el `jwt-secret`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

- Las **cuentas demo** (`sofia@demo.turismomach.local`, `rosa@demo.turismomach.local`…) usan la **misma contraseña** que pongas en `admin-inicial.password`.
- Si tu PostgreSQL no está en `localhost:5432`, o si el usuario no es `postgres`, usa las variables `DB_HOST`, `DB_PORT`, `DB_NAME` y `DB_USERNAME`.
- El frontend no necesita configuración en desarrollo: ya apunta a `http://localhost:8080`. Solo si cambias eso, copia `frontend/.env.example` a `frontend/.env.local`.

## 5. Arranca la app

Usa dos terminales.

**Backend.** Arráncalo siempre **desde la carpeta `backend/`**: las rutas `./datos-demo` y `./almacenamiento-local` son relativas a ella.

```bash
cd backend
./mvnw spring-boot:run          # macOS / Linux / Git Bash
.\mvnw.cmd spring-boot:run      # Windows (PowerShell o CMD)
```

Si usas la base de Docker en otro puerto, antes de arrancar ejecuta `export DB_PORT=5433` (bash) o `$env:DB_PORT = "5433"` (PowerShell).

La primera vez tarda más: descarga Maven y las dependencias, aplica las migraciones y carga los datos demo. Está listo cuando el log dice `Started TurismomachApplication` y luego `Datos demo listos: …`.

**Frontend:**

```bash
cd frontend
npm install       # la primera vez y cuando cambie package-lock.json
npm run dev
```

## 6. Comprueba que funciona

| Qué | Dónde |
|---|---|
| La app | http://localhost:3000 |
| La API | http://localhost:8080/api/lugares |
| Documentación de la API (Swagger) | http://localhost:8080/swagger-ui.html |
| Estado del backend | http://localhost:8080/actuator/health |

Entra con:
- **Admin**: el correo y la contraseña de `admin-inicial`. Ve al panel en http://localhost:3000/es/admin.
- **Personas demo**, con la misma contraseña:
  - `sofia@demo.turismomach.local`: se suma a salidas;
  - `rosa@demo.turismomach.local`: arma salidas;
  - el resto de cuentas, en `vault/03-Modulos/demo.md`.

Los correos (bienvenida, recuperar contraseña) **no se envían** en desarrollo: salen en la consola del backend. Las fotos que subas se guardan en `backend/almacenamiento-local/`.

## 7. Tests

**Backend** (desde `backend/`):

```bash
./mvnw test                          # todos
./mvnw test -Dtest=ModularityTests   # solo los límites entre módulos (rápido, sin base de datos)
```

Los tests de integración usan una base real y nunca la de desarrollo:
- **con Docker encendido**: Testcontainers levanta un PostGIS desechable;
- **sin Docker**: usan la base local `turismomach_test` (paso 3, opción A).

**Frontend** (desde `frontend/`):

```bash
npm run lint && npm run typecheck && npm test
```

La CI de GitHub (`.github/workflows/ci.yml`) corre lo mismo en cada push.

## 8. Comandos del día a día

```bash
# frontend: regenerar los tipos de la API (con el backend corriendo) después de cambiar un endpoint o un DTO
npm run api:generar

# frontend: build de producción (salida standalone, igual que en el servidor)
npm run build
```

- **Cambios en la base**: van siempre en una migración nueva de Flyway (`backend/src/main/resources/db/migration/V<n>__descripcion.sql`). Nunca se edita una migración ya aplicada.
- **Volver a cargar los datos demo desde cero**:
  1. Detén el backend.
  2. Borra y vuelve a crear la base `turismomach` (en la opción B: `down -v` y `up -d`).
  3. Opcional: borra `backend/almacenamiento-local/`.
  4. Arranca de nuevo.

## 9. Problemas comunes

| Síntoma | Causa | Solución |
|---|---|---|
| `Falta app.identidad.jwt-secret` al arrancar | No existe `backend/config/application-dev.yml` o le falta la clave | Paso 4 |
| `password authentication failed for user "postgres"` | La contraseña del archivo de configuración no es la de tu PostgreSQL | Corrige `spring.datasource.password` |
| `extension "postgis" is not available` | PostGIS no está instalado para PostgreSQL 17 | Opción A, paso 1 (o usa la opción B) |
| `Connection refused` a `localhost:5432` | PostgreSQL apagado, o el contenedor no está arriba | Enciende el servicio, o ejecuta `docker compose -f deploy/local/docker-compose.yml ps` |
| `Port 8080 was already in use` (o el 3000) | Otro programa (u otro proyecto) usa el puerto | Ver «Cambiar los puertos», abajo |
| No aparecen fotos ni personas demo | El backend no arrancó desde `backend/`, o la cuenta `rosa@demo…` ya existía | Arranca desde `backend/`; para recargar todo, sigue el paso 8 |
| `./mvnw: Permission denied` | Falta el permiso de ejecución (macOS / Linux) | `chmod +x mvnw` |
| La app dice que no hay conexión, o `/api` da 500 | El backend no está corriendo | Arranca el backend (paso 5) |
| `npm install` se queja de la versión de Node | Node menor que 24 | Actualiza Node |
| Inicias sesión y te saca enseguida, o el chat no conecta | Cambiaste el puerto de la app o de la API sin avisarle al otro lado | Ver «Cambiar los puertos», abajo |
| Tildes rotas al ejecutar SQL con `psql` en Windows | Codificación de la consola | Antes de `psql`: `$env:PGCLIENTENCODING = "UTF8"` (PowerShell) o `set PGCLIENTENCODING=UTF8` (CMD). Ejecuta el SQL desde un archivo con `-f` |

### Cambiar los puertos

Sirve, por ejemplo, para trabajar en paralelo con otro proyecto que usa el 3000 y el 8080. Se hace con archivos locales que no se suben a Git, así que el repositorio no cambia. Hay que cambiar los dos lados, porque la app y la API tienen que saber una de la otra. Ejemplo con la API en 8100 y la app en 3100:

1. **API**, en `backend/config/application-dev.yml`:
   ```yaml
   ---
   # Puertos alternos. Para volver a 8080/3000, borra desde la línea "---".
   server:
     port: 8100
   app:
     identidad:
       frontend-url: http://localhost:3100
     cors:
       allowed-origins: http://localhost:3100
   ```
   El `---` abre un segundo bloque dentro del mismo archivo. Así no hay que tocar lo que ya tenías.
2. **App**, en `frontend/.env.local`:
   ```bash
   BACKEND_URL=http://localhost:8100
   NEXT_PUBLIC_WS_URL=ws://localhost:8100/ws
   ```
3. **Arranca la app** con `npm run dev -- -p 3100`.

**Para volver a la normalidad**:
1. Borra el bloque del paso 1.
2. Borra `frontend/.env.local`.
3. Arranca la app con `npm run dev` de siempre.

## 10. Para seguir

- **Documentación**: abre `vault/` en Obsidian y empieza por `vault/00-Inicio.md`. Ahí están la visión del producto, la arquitectura, las decisiones (ADR) y una nota por módulo con su código, tablas y endpoints.
- **Reglas del código**:
  - `vault/02-Arquitectura/Convenciones backend.md` y `Convenciones frontend.md`;
  - `CLAUDE.md`, que también lee el asistente de IA del proyecto.
- **Next.js 16** cambió mucho respecto a versiones anteriores. Antes de usar una API de Next, revisa `frontend/node_modules/next/dist/docs/`.
- **Despliegue en un servidor** (Docker + Dokploy): `vault/02-Arquitectura/Despliegue demo.md`.
