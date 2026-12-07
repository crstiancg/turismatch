// MapLibre 6 busca su worker junto a su propio archivo, pero el bundler lo mueve y la ruta se rompe.
// Se sirve desde public/ (misma versión que la instalada) y mapa.tsx llama a setWorkerUrl.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const dist = dirname(require.resolve("maplibre-gl/package.json"));
mkdirSync("public/vendor", { recursive: true });
copyFileSync(join(dist, "dist", "maplibre-gl-worker.mjs"), "public/vendor/maplibre-gl-worker.mjs");
