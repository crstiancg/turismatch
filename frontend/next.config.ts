import type { NextConfig } from "next";

/**
 * URL del backend Spring Boot. El navegador NUNCA la llama directo: pide `/api/...` al
 * mismo dominio del frontend y Next la reescribe aquí. Así no hace falta CORS y la cookie
 * httpOnly del refresh token (paso 1) es de primera parte.
 */
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8080";

/**
 * En producción las fotos vienen del bucket o la CDN (p. ej. https://cdn.turismomach.pe/fotos).
 * Si no está definida, solo se optimizan las de /archivos (desarrollo).
 */
const ARCHIVOS_URL_REMOTA = process.env.ARCHIVOS_URL_REMOTA;

const nextConfig: NextConfig = {
  // Servidor mínimo (.next/standalone) para la imagen Docker; `npm run dev` no cambia.
  output: "standalone",
  cacheComponents: true,
  images: {
    localPatterns: [{ pathname: "/archivos/**", search: "" }],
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
    ];
  },
};

export default nextConfig;
