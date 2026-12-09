"use client";

import { ViewTransition, type ReactNode } from "react";
import { useMedia } from "@/lib/use-media";

/** La página donde terminó la última transición (para saber si la siguiente cambia de página o no). */
let caminoAnterior: string | null = null;

/**
 * El fundido entre páginas (clase "pagina" en globals.css), solo cuando cambia la página. Si cambia nada más la
 * búsqueda de la URL (abrir una publicación con `?p=`, tocar un filtro), el cambio es instantáneo: si no, la página
 * de antes y la de ahora se mezclaban en pleno fundido, cada una con su propio scroll (en el celular se veía todo
 * encimado al abrir una publicación desde un perfil).
 *
 * En el celular no hay fundido: el teléfono se traba armando la página nueva y sus fotos, y el fundido quedaba
 * congelado a medias casi un segundo, con las dos páginas encimadas. Ahí, como en las apps sociales, el cambio es
 * directo. Se usa `default="none"` (y no se quita el componente) para no volver a montar la página al cruzar el ancho.
 */
export function TransicionPagina({ children }: { children: ReactNode }) {
  const conFundido = useMedia("(min-width: 1024px)");
  return (
    <ViewTransition
      default={conFundido ? "pagina" : "none"}
      onUpdate={() => {
        const camino = window.location.pathname;
        const mismaPagina = caminoAnterior === camino;
        caminoAnterior = camino;
        if (!mismaPagina) return;
        // Se terminan al instante las animaciones de esta transición: se ve directo el estado nuevo.
        for (const animacion of document.getAnimations()) {
          const efecto = animacion.effect;
          if (efecto instanceof KeyframeEffect && efecto.pseudoElement?.startsWith("::view-transition")) animacion.finish();
        }
      }}
    >
      {children}
    </ViewTransition>
  );
}

/** Al cargar, la página de partida (si no, la primera transición no sabría de dónde viene). */
if (typeof window !== "undefined") caminoAnterior = window.location.pathname;
