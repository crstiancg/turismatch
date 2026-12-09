# Imagen del frontend (salida "standalone" de Next). Contexto: la carpeta frontend/.
# Las rewrites, los dominios de next/image y las variables NEXT_PUBLIC_ quedan fijos al construir:
# por eso llegan como argumentos de build y no como variables de entorno al arrancar.

FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS build
WORKDIR /app
# URL interna del backend (p. ej. http://turismomach-api:8080): el navegador nunca la ve.
ARG BACKEND_URL
# WebSocket público (p. ej. wss://midominio/ws).
ARG NEXT_PUBLIC_WS_URL
# Fotos en otro dominio (una CDN), si las hay.
ARG ARCHIVOS_URL_REMOTA
# El bucket de fotos por la red interna (p. ej. http://turismomach-minio:9000/fotos): ver next.config.ts.
ARG ARCHIVOS_URL_INTERNA
ENV BACKEND_URL=$BACKEND_URL \
    NEXT_PUBLIC_WS_URL=$NEXT_PUBLIC_WS_URL \
    ARCHIVOS_URL_REMOTA=$ARCHIVOS_URL_REMOTA \
    ARCHIVOS_URL_INTERNA=$ARCHIVOS_URL_INTERNA \
    NEXT_TELEMETRY_DISABLED=1 \
    NODE_OPTIONS=--max-old-space-size=2048
# Tope de memoria del build (NODE_OPTIONS): el servidor es compartido.
COPY --from=deps /app/node_modules node_modules
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/public public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static .next/static
# Caché de las fotos ya optimizadas: va en un volumen (ver docker-compose) para no rehacerlas en cada despliegue.
RUN mkdir -p .next/cache/images && chown -R node:node .next/cache
USER node
EXPOSE 3000
CMD ["node", "server.js"]
