import { useCallback, useState, type SyntheticEvent } from "react";

/** Más vertical que 4:5 o más ancha que 1.91:1 se recorta (los mismos límites que Instagram). */
export const PROPORCION_MIN = 4 / 5;
export const PROPORCION_MAX = 1.91;
/** Mientras no se conoce la foto: 4:3, lo más común en las fotos de lugares. */
export const PROPORCION_DEFECTO = 4 / 3;

/** Ancho ÷ alto de una foto, acotado a lo que se puede mostrar bien en el feed. */
export function proporcionAcotada(ancho: number, alto: number, min = PROPORCION_MIN, max = PROPORCION_MAX): number {
  if (ancho <= 0 || alto <= 0) return PROPORCION_DEFECTO;
  return Math.min(max, Math.max(min, ancho / alto));
}

// Lo ya medido en esta visita: al volver a una foto, el marco nace con su forma y no salta.
const medidas = new Map<string, number>();

/**
 * La proporción de una foto según su tamaño real, para que una horizontal se vea horizontal.
 * Devuelve la proporción (4:3 hasta que carga) y el manejador `onLoad` que la mide.
 */
export function useProporcion(url: string | null | undefined): [number, (e: SyntheticEvent<HTMLImageElement>) => void] {
  // Se guarda con su URL: si el componente pasa a mostrar otra foto, no hereda la forma de la anterior.
  const [medida, setMedida] = useState<{ url: string | null | undefined; proporcion: number }>();
  const alCargar = useCallback(
    (e: SyntheticEvent<HTMLImageElement>) => {
      const { naturalWidth, naturalHeight } = e.currentTarget;
      if (!naturalWidth || !naturalHeight) return;
      const proporcion = proporcionAcotada(naturalWidth, naturalHeight);
      if (url) medidas.set(url, proporcion);
      setMedida({ url, proporcion });
    },
    [url],
  );
  const propia = medida && medida.url === url ? medida.proporcion : undefined;
  return [propia ?? (url ? medidas.get(url) : undefined) ?? PROPORCION_DEFECTO, alCargar];
}

/** Anota la forma de una foto ya cargada en otro lugar (p. ej. la rejilla), para que el visor nazca con ella. */
export function recordarProporcion(url: string, e: SyntheticEvent<HTMLImageElement>) {
  const { naturalWidth, naturalHeight } = e.currentTarget;
  if (naturalWidth && naturalHeight) medidas.set(url, proporcionAcotada(naturalWidth, naturalHeight));
}
