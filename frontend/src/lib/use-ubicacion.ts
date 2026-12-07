"use client";

import { useState } from "react";

export type Ubicacion = { lat: number; lng: number };

/** Pide la ubicación solo cuando la persona lo decide (botón "Cerca de mí"), nunca al cargar. */
export function useUbicacion() {
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(null);
  const [estado, setEstado] = useState<"inactivo" | "buscando" | "denegada">("inactivo");

  const pedir = () => {
    if (!("geolocation" in navigator)) return setEstado("denegada");
    setEstado("buscando");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setUbicacion({ lat: p.coords.latitude, lng: p.coords.longitude });
        setEstado("inactivo");
      },
      () => setEstado("denegada"),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 5 * 60_000 },
    );
  };

  return { ubicacion, estado, pedir, olvidar: () => setUbicacion(null) };
}
