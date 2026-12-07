"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { Map as MapaLibre, Marker, StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { cn } from "@/lib/utils";

export type PuntoMapa = { id: string; latitud: number; longitud: number; titulo: string; href?: string };
export type Coordenadas = { latitud: number; longitud: number };

/** Puno y el lago, para cuando no hay puntos. */
export const CENTRO_PUNO: Coordenadas = { latitud: -15.84, longitud: -69.95 };

// Teselas de OpenStreetMap: sirven para desarrollo y poco tráfico. En producción, un proveedor con SLA.
const ESTILO: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    },
  },
  layers: [{ id: "osm", type: "raster", source: "osm" }],
};

type Props = {
  puntos?: PuntoMapa[];
  /** Punto destacado (p. ej. el que marca el admin). */
  seleccionado?: Coordenadas | null;
  /** Si se pasa, un clic en el mapa elige un punto. */
  alElegir?: (c: Coordenadas) => void;
  centro?: Coordenadas;
  zoom?: number;
  etiqueta: string;
  className?: string;
};

export function Mapa({ puntos = [], seleccionado, alElegir, centro, zoom = 8, etiqueta, className }: Props) {
  const router = useRouter();
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapaLibre | null>(null);
  const libreria = useRef<typeof import("maplibre-gl") | null>(null);
  const marcadores = useRef<Marker[]>([]);
  const marcadorElegido = useRef<Marker | null>(null);
  const alElegirRef = useRef(alElegir);
  const listo = useRef<Promise<void> | null>(null);

  useEffect(() => {
    alElegirRef.current = alElegir;
  }, [alElegir]);

  // Crear el mapa una sola vez (maplibre usa window: se importa en el navegador).
  useEffect(() => {
    let cancelado = false;
    const inicio = centro ?? seleccionado ?? CENTRO_PUNO;
    listo.current = import("maplibre-gl").then((lib) => {
      if (cancelado || !contenedor.current) return;
      // El worker se sirve desde public/ (ver scripts/copiar-worker-mapa.mjs).
      lib.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
      libreria.current = lib;
      const m = new lib.Map({
        container: contenedor.current,
        style: ESTILO,
        center: [inicio.longitud, inicio.latitud],
        zoom,
        attributionControl: { compact: true },
      });
      m.addControl(new lib.NavigationControl({ showCompass: false }), "top-right");
      m.on("click", (e) => alElegirRef.current?.({ latitud: e.lngLat.lat, longitud: e.lngLat.lng }));
      mapa.current = m;
    });
    return () => {
      cancelado = true;
      mapa.current?.remove();
      mapa.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- el centro inicial solo se usa al crear el mapa
  }, []);

  // Marcadores de los puntos; el mapa se encuadra para mostrarlos todos.
  useEffect(() => {
    void listo.current?.then(() => {
      const lib = libreria.current;
      const m = mapa.current;
      if (!lib || !m) return;
      marcadores.current.forEach((mk) => mk.remove());
      marcadores.current = puntos.map((p) => {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = p.titulo;
        boton.className = "maplibre-etiqueta";
        const destino = p.href;
        if (destino) boton.addEventListener("click", () => router.push(destino));
        return new lib.Marker({ color: "#1b6ab5" })
          .setLngLat([p.longitud, p.latitud])
          .setPopup(new lib.Popup({ offset: 24, closeButton: false }).setDOMContent(boton))
          .addTo(m);
      });
      if (puntos.length > 1 && !centro) {
        const limites = new lib.LngLatBounds();
        puntos.forEach((p) => limites.extend([p.longitud, p.latitud]));
        m.fitBounds(limites, { padding: 48, maxZoom: 12, duration: 0 });
      }
    });
  }, [puntos, centro, router]);

  useEffect(() => {
    void listo.current?.then(() => {
      const lib = libreria.current;
      const m = mapa.current;
      if (!lib || !m) return;
      marcadorElegido.current?.remove();
      marcadorElegido.current = seleccionado
        ? new lib.Marker({ color: "#b8642a" }).setLngLat([seleccionado.longitud, seleccionado.latitud]).addTo(m)
        : null;
    });
  }, [seleccionado]);

  return <div ref={contenedor} role="region" aria-label={etiqueta} className={cn("h-80 w-full overflow-hidden rounded-3xl border border-linea bg-superficie", className)} />;
}
