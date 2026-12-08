"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/**
 * `next/image` que entra con un fundido y un leve acercamiento al terminar de cargar, en vez de aparecer de golpe.
 * La animación vive en globals.css (`img[data-foto]`) y respeta prefers-reduced-motion.
 */
export function FotoSuave(props: ImageProps) {
  const [cargada, setCargada] = useState(false);
  return (
    <Image
      {...props}
      alt={props.alt}
      data-foto=""
      data-cargada={cargada ? "" : undefined}
      // Si la imagen ya estaba en caché, onLoad llega igual (React lo dispara al hidratar).
      onLoad={(e) => {
        setCargada(true);
        props.onLoad?.(e);
      }}
    />
  );
}
