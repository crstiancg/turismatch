import type { NextConfig } from "next";

/**
 * URL del backend Spring Boot. El navegador NUNCA la llama directo: pide `/api/...` al
 * mismo dominio del frontend y Next la reescribe aquí. Así no hace falta CORS y la cookie
 * httpOnly del refresh token (paso 1) es de primera parte.
 */
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8080";

/**
 * Fotos en otro dominio (una CDN, p. ej. https://cdn.turismomach.pe/fotos): se permiten en next/image.
 * Sin ella, solo se optimizan las de este mismo dominio (/archivos en desarrollo, /fotos en la demo).
 */
const ARCHIVOS_URL_REMOTA = process.env.ARCHIVOS_URL_REMOTA;

/**
 * Bucket de fotos por la red interna (p. ej. http://turismomach-minio:9000/fotos). Con ella, el backend da las fotos
 * como `/fotos/...` y el optimizador de imágenes las lee directo del bucket, sin salir a internet y volver a entrar
 * por el dominio público (eso costaba segundos por foto en la demo).
 */
const ARCHIVOS_URL_INTERNA = process.env.ARCHIVOS_URL_INTERNA?.replace(/\/$/, "");

/** Un año: cada foto subida tiene una clave nueva (UUID), así que una misma URL nunca cambia de contenido. */
const UN_ANIO = 60 * 60 * 24 * 365;

const nextConfig: NextConfig = {
  // Servidor mínimo (.next/standalone) para la imagen Docker; `npm run dev` no cambia.
  output: "standalone",
  cacheComponents: true,
  images: {
    // AVIF pesa ~20-50 % menos que WebP (vital con mala señal); WebP queda para navegadores sin AVIF.
    formats: ["image/avif", "image/webp"],
    // El navegador las guarda un año: al volver, ninguna foto se pide otra vez ni se revalida.
    minimumCacheTTL: UN_ANIO,
    localPatterns: [
      { pathname: "/archivos/**", search: "" },
      { pathname: "/fotos/**", search: "" },
    ],
    remotePatterns: ARCHIVOS_URL_REMOTA ? [new URL(`${ARCHIVOS_URL_REMOTA.replace(/\/$/, "")}/**`)] : [],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` },
      // Archivos subidos en desarrollo (almacenamiento local del backend). En producción las
      // URLs apuntan directo a la CDN y esta regla no se usa.
      { source: "/archivos/:path*", destination: `${BACKEND_URL}/archivos/:path*` },
      ...(ARCHIVOS_URL_INTERNA ? [{ source: "/fotos/:path*", destination: `${ARCHIVOS_URL_INTERNA}/:path*` }] : []),
    ];
  },
};

export default nextConfig;
