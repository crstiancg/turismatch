"use client";

import { useParams } from "next/navigation";

/** Un segmento dinámico de la ruta (`[slug]`, `[id]`) como texto. */
export function useParametro(nombre: string): string {
  const valor = useParams()[nombre];
  return Array.isArray(valor) ? (valor[0] ?? "") : (valor ?? "");
}
