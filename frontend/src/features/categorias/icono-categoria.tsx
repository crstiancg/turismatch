import type { ReactNode, SVGProps } from "react";
import { cn } from "@/lib/utils";

const circulo = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/**
 * Un dibujo por categoría, con el mismo trazo que los íconos de la app (cuadrícula de 24, trazo de 1.75, puntas
 * redondas) y cosas del Perú donde se puede: la chakana, la olla de barro, la manta de Taquile, los banderines de la fiesta.
 * Los códigos son fijos (los crea la migración); una categoría nueva del admin lleva el destello de respaldo.
 */
const DIBUJOS: Record<string, ReactNode> = {
  // Nevado con su nieve y el camino que sube.
  montana: (
    <>
      <path d="M2.75 19.25 9 8.5l3.2 5.2 2.3-3.7 6.75 9.25Z" />
      <path d="m7.2 11.6.9.7.9-.8.9.8 1-.7" />
      <path strokeDasharray="0.01 2.2" d="M11.5 19.25c.5-1.5 1.75-2.25 2.25-3.75" />
    </>
  ),
  // El sol que se mete en el mar, con sus olas.
  playa: (
    <>
      <path d="M7 13.25a5 5 0 0 1 10 0M3 13.25h18M12 5.5V7M6.5 7.6l1 1M17.5 7.6l-1 1" />
      <path d="M4 16.75c1.3 0 1.3-.9 2.6-.9s1.3.9 2.6.9 1.3-.9 2.6-.9 1.3.9 2.6.9 1.3-.9 2.6-.9 1.3.9 2.6.9" />
      <path d="M7.25 20c1.2 0 1.2-.8 2.4-.8s1.2.8 2.4.8 1.2-.8 2.4-.8 1.2.8 2.4.8" />
    </>
  ),
  // Olla de barro humeando.
  gastronomia: (
    <>
      <path d="M5 11.25h14c0 4.4-3.1 8-7 8s-7-3.6-7-8ZM3.75 11.25h16.5M5.2 13.4H3.5M18.8 13.4h1.7" />
      <path d="M9 4.5c-.8.9.8 1.8 0 2.8M12 3.75c-.8.9.8 1.8 0 2.8M15 4.5c-.8.9.8 1.8 0 2.8" />
    </>
  ),
  // La chakana, la cruz andina escalonada.
  cultura: <path d={"M9.5 3.75h5v2.75h3v3h2.75v5H17.5v3h-3v2.75h-5V17.5h-3v-3H3.75v-5H6.5v-3h3Z" + circulo(12, 12, 1.75)} />,
  // Banderines de fiesta patronal y una nota de música.
  fiestas: (
    <>
      <path d="M3 4.75c6 3.2 12 3.2 18 0" />
      <path d="M5.1 6.2 6.9 10.4l1.65-3.35ZM10.25 7.15 12 11.4l1.75-4.25ZM15.45 7.05l1.65 3.35 1.8-4.2Z" />
      <path d="M10.6 18.75v-4.6l4.25-1.15v4.1" />
      <path fill="currentColor" d={circulo(9.05, 18.75, 1.55) + circulo(13.3, 17.1, 1.55)} />
    </>
  ),
  // Una hoja con su nervio.
  naturaleza: (
    <>
      <path d="M5 19.25c0-8 5-13.5 14.25-14.5C18.75 13.75 13 19.25 5 19.25Z" />
      <path d="M5 19.25 14 10.25M9.75 14.5H13M9.75 14.5v-3" />
    </>
  ),
  // Parapente: la vela, las líneas y quien vuela.
  aventura: (
    <>
      <path d="M3.5 8.5C6 5.5 9 4.25 12 4.25s6 1.25 8.5 4.25c-2.5-.75-5.4-1.1-8.5-1.1s-6 .35-8.5 1.1Z" />
      <path d="m4.25 8.4 7.75 8.85 7.75-8.85M9.25 7.6 12 17.25l2.75-9.65" />
      <path fill="currentColor" d={circulo(12, 19.1, 1.4)} />
    </>
  ),
  // Cámara de fotos.
  fotografia: (
    <>
      <path d="M3.75 9a2 2 0 0 1 2-2h2.5l1.5-2.25h4.5l1.5 2.25h2.5a2 2 0 0 1 2 2v8.75a2 2 0 0 1-2 2H5.75a2 2 0 0 1-2-2Z" />
      <path d={circulo(12, 13.25, 3.5)} />
      <path d="M17 9.75h.01" />
    </>
  ),
  // Una manta tejida de Taquile: el rombo al centro y los flecos.
  arte: (
    <>
      <path d="M5 3.75h14v14.5H5Z" />
      <path d="M12 6.75 15.25 11 12 15.25 8.75 11ZM7 18.25v2.5M10.35 18.25v2.5M13.65 18.25v2.5M17 18.25v2.5" />
      <path fill="currentColor" d={circulo(12, 11, 0.9)} />
    </>
  ),
  // Aguas termales: el vapor sobre el agua.
  relax: (
    <>
      <path d="M8 13c-1-1.2 1-2.4 0-3.6s1-2.4 0-3.6M12 12c-1-1.2 1-2.4 0-3.6s1-2.4 0-3.6M16 13c-1-1.2 1-2.4 0-3.6s1-2.4 0-3.6" />
      <path d="M3.5 17c1.4 0 1.4-1 2.8-1s1.4 1 2.8 1 1.4-1 2.8-1 1.4 1 2.8 1 1.4-1 2.8-1 1.4 1 2.8 1M6.25 20.25h11.5" />
    </>
  ),
  // La pelota del fulbito.
  deporte: (
    <>
      <path d={circulo(12, 12, 8.25)} />
      <path d="m12 8.75 3.1 2.25-1.2 3.6h-3.8L8.9 11Z" />
      <path d="M12 8.75v-5M15.1 11l4.6-1.5M13.9 14.6l2.85 4.1M10.1 14.6l-2.85 4.1M8.9 11 4.3 9.5" />
    </>
  ),
  // Una copa y una estrella: la noche.
  noche: (
    <>
      <path d="M5.75 4.25h9.5c0 4.5-2.1 7.25-4.75 7.25S5.75 8.75 5.75 4.25ZM10.5 11.5v7.25M7 19.75h7M6.2 7h8.6" />
      <path d="M18.5 11.25c.2 1.5 1.1 2.4 2.5 2.6-1.4.2-2.3 1.1-2.5 2.6-.2-1.5-1.1-2.4-2.5-2.6 1.4-.2 2.3-1.1 2.5-2.6Z" />
    </>
  ),
  // Dos casitas del pueblo.
  comunidades: (
    <>
      <path d="M3.75 20.25V12l5-4.25 5 4.25v8.25M7.5 20.25v-3.5H10v3.5" />
      <path d="M13.75 13.5 17 10.75l3.25 2.75v6.75M2.75 20.25h18.5" />
    </>
  ),
  // Palmera a la orilla del río.
  selva: (
    <>
      <path d="M12.6 18.5c.6-3.75.3-7-1-9.5" />
      <path d="M11.6 9C9.6 6.25 6.6 5.5 3.85 6.75M11.6 9c.5-2.75 2.75-4.75 6-4.75M11.6 9c3-.5 6 .75 7.5 3.25M11.6 9c-3 0-5.5 1.75-6.25 4.5" />
      <path d="M3.25 21c1.4 0 1.4-.9 2.8-.9s1.4.9 2.8.9 1.4-.9 2.8-.9 1.4.9 2.8.9 1.4-.9 2.8-.9 1.4.9 2.8.9" />
    </>
  ),
};

const RESPALDO = <path d="M12 3.5c.6 4.5 3.9 7.9 8.5 8.5-4.6.6-7.9 4-8.5 8.5-.6-4.5-3.9-7.9-8.5-8.5 4.6-.6 7.9-4 8.5-8.5Z" />;

export const CODIGOS_CON_ICONO = Object.keys(DIBUJOS);

export function IconoCategoria({ codigo, className, ...props }: { codigo: string } & Omit<SVGProps<SVGSVGElement>, "children">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("size-6 shrink-0", className)}
      {...props}
    >
      {DIBUJOS[codigo] ?? RESPALDO}
    </svg>
  );
}
