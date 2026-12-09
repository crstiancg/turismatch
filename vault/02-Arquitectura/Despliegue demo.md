---
tags: [arquitectura, despliegue]
---
# Despliegue demo

El entorno para mostrarle la app al cliente. La decisión y sus límites están en [[ADR-0013 Entorno demo para el cliente]].

## Dónde está
- **URL**: https://turismomach.209-145-61-241.sslip.io (desplegado el 2026-12-08; redesplegado el 2026-12-09 con el commit `bad849e`).
- Dokploy del usuario, proyecto **`turismomach-demo`**, servicio de tipo Compose. Es un proyecto aparte: los demás proyectos del servidor no se tocan.
- Código:
  - `deploy/demo/docker-compose.yml`;
  - `deploy/demo/.env.example`: las variables que van en Dokploy;
  - `backend/Dockerfile`;
  - `frontend/Dockerfile` (Next con `output: "standalone"`).
- Dokploy construye desde la rama `main` del repositorio de GitHub. Lo que no está subido no se despliega.
- En Dokploy, el campo *Command* del compose va **sin** la palabra `docker` al inicio: Dokploy la agrega.

## Servicios del compose
| Servicio | Imagen | Para qué |
|---|---|---|
| `turismomach-db` | `postgis/postgis:17-3.5` | Base de datos (volumen `datos-postgres`) |
| `turismomach-minio` | `pgsty/minio` | Fotos (volumen `datos-minio`) |
| `turismomach-minio-init` | `amazon/aws-cli` | Crea los buckets `fotos` y `privado` y termina |
| `turismomach-api` | `backend/Dockerfile` | Spring Boot con perfiles `prod,demo` |
| `turismomach-web` | `frontend/Dockerfile` | Next standalone en el puerto 3000 |

## Dominio
Un solo host con HTTPS (Let's Encrypt), repartido por ruta:
- `/` → `turismomach-web:3000`;
- `/ws` → `turismomach-api:8080`;
- `/fotos` → `turismomach-minio:9000`.

Si se cambia el host:
1. Cambia `DOMINIO` en Dokploy y los tres dominios.
2. Vuelve a desplegar: el frontend necesita **reconstruirse** para tomar el host nuevo.

## Variables
Las de `deploy/demo/.env.example`. Viven solo en Dokploy. Las contraseñas generadas se guardaron fuera del repositorio, en la carpeta de credenciales del usuario.

## Cuentas para la demo
- El ADMIN inicial: `ADMIN_INICIAL_EMAIL`.
- Las personas demo (`rosa@demo.turismomach.local`, `sofia@…`, ver [[demo]]), con la misma contraseña del admin.

## Notas no obvias
- MinIO dejó de publicar imágenes oficiales en octubre de 2025: `minio/minio` y `minio/mc` ya no están en Docker Hub, y quay.io pide cuenta. Por eso se usa `pgsty/minio`, la compilación comunitaria de Pigsty (mismo código, con versión fija), y los buckets se crean con la CLI oficial de AWS.
- Los servicios declaran su red `interna`. Al poner un dominio, Dokploy les suma `dokploy-network` (la red que comparten todos los proyectos del servidor). Si un servicio no declarara red, quedaría solo en esa red compartida y perdería la base y MinIO. Por eso, además, todos los nombres llevan el prefijo `turismomach-`.
- Las fotos públicas se sirven directo desde MinIO: `https://<host>/fotos/<clave>`. El bucket permite leer objetos sin sesión, pero no listarlos. Los archivos privados (DNI y selfie de verificación) los entrega el backend.
- La primera vez, el backend tarda en arrancar porque `DatosDemo` sube unas 160 fotos a MinIO.
- Los correos no se envían: quedan en el log del backend (`CorreoEnLog`).
- Para empezar de cero, borra los dos volúmenes del compose desde Dokploy y vuelve a desplegar.
- La primera vez se construyó en dos pasos para no saturar el servidor (8 GB, compartido): primero el backend (campo *Command* con `... up -d --build turismomach-api`) y luego todo con el comando por defecto. Ahora el *Command* está vacío (por defecto). Un redespliegue normal reusa la caché del backend.
- Swagger queda abierto con `prod` (`/v3/api-docs`, `/swagger-ui.html`): hay que cerrarlo antes del entorno público.
- Redesplegar sin entrar al panel: `POST http://<servidor>:3000/api/compose.deploy` con `{"composeId": …}` y la cabecera `x-api-key` (el token está en la carpeta de credenciales del usuario). El estado se lee con `GET /api/compose.one?composeId=…` (el último de `deployments`). Mientras arranca el backend, `/api/*` responde 500 un momento.

## Fotos (2026-12-09, [[ADR-0020 Fotos rápidas]])
- El backend da las fotos como `/fotos/...` (`S3_URL_PUBLICA: /fotos`). El navegador las pide a `/_next/image`; Next las lee del bucket por la red interna (`ARCHIVOS_URL_INTERNA=http://turismomach-minio:9000/fotos`, build arg del servicio web).
- El caché de fotos optimizadas está en el volumen `cache-imagenes` (`/app/.next/cache`).
- Red (medido el 2026-12-09): el servidor está a ~143 ms del Perú y la ruta se traba con tráfico. La misma foto de 362 KB baja en ~1,3 s o en 8–33 s según el momento, aunque el servidor responda en ~0,3 s. Ningún ajuste del código lo arregla: hace falta un CDN con nodo cercano (Cloudflare, con dominio propio) o un servidor en Sudamérica. Detalle en la bitácora del 2026-12-09.
- Salud del servidor y contenedores (solo lectura): `GET /api/docker.getServerHealth` y `GET /api/docker.getContainersByAppNameMatch?appName=turismomach-demo-axwvnn`.
