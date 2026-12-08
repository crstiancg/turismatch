---
tags: [adr]
estado: aceptada
fecha: 2026-12-08
---
# ADR-0013 Entorno demo para el cliente

**Contexto.** El usuario quiere mostrarle la app a un cliente en un servidor propio con Dokploy, donde ya corren otros proyectos suyos. No es todavía para el público: es una demostración con datos de prueba y fotos en MinIO. [[ADR-0008 Datos demo solo en desarrollo]] dejaba los datos demo solo en el perfil `dev`, que usa disco local y valores de desarrollo.

**Decisión.**
- Un perfil `demo` que se suma a `prod` (`SPRING_PROFILES_ACTIVE=prod,demo`):
  - la configuración es la de producción (S3, cookie segura, sin valores por defecto para lo sensible);
  - además, `DatosDemo` (`@Profile({"dev", "demo"})`) carga los datos de prueba desde `/app/datos-demo`, que el `Dockerfile` copia en la imagen.
- Todo en un solo compose (`deploy/demo/docker-compose.yml`), en un **proyecto aparte** de Dokploy (`turismomach-demo`), sin tocar los demás proyectos del servidor:
  - PostGIS;
  - MinIO, con un contenedor que crea los buckets `fotos` (lectura anónima de objetos) y `privado`;
  - el backend y el frontend, que se construyen en el servidor desde el repositorio.
- Un solo host público con HTTPS de Let's Encrypt, repartido por ruta en Traefik: `/` va a Next, `/ws` al backend (WebSocket) y `/fotos` a MinIO. `/api` llega al backend por las rewrites de Next, como en local.
- Sin dominio propio por ahora: un host de sslip.io con la IP del servidor.
- Correo: el proveedor por defecto (`log`); los correos quedan en el log del backend.

**Consecuencias.**
- Las cuentas demo usan la contraseña del ADMIN inicial, como en `dev`. Por eso `demo` nunca se activa en el entorno público: allí va solo `prod`.
- La imagen del backend pesa unos 41 MB más por `datos-demo/`. Cuando exista el entorno de producción (paso 9), esa carpeta puede salir de la imagen.
- El frontend fija el host al construirse (rewrites, `next/image` y `NEXT_PUBLIC_WS_URL`). Si cambia el dominio, hay que volver a construir, no basta con reiniciar.
- MinIO en el mismo servidor no tiene respaldos ni CDN. Sirve para la demo, no para el lanzamiento.
- Complementa [[ADR-0008 Datos demo solo en desarrollo]] sin reemplazarlo: en un entorno real, los datos demo siguen fuera.
