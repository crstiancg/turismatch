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
# Desde dónde se sirven las fotos públicas (p. ej. https://midominio/fotos).
ARG ARCHIVOS_URL_REMOTA
ENV BACKEND_URL=$BACKEND_URL \
    NEXT_PUBLIC_WS_URL=$NEXT_PUBLIC_WS_URL \
    ARCHIVOS_URL_REMOTA=$ARCHIVOS_URL_REMOTA \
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
USER node
EXPOSE 3000
CMD ["node", "server.js"]
