import type { ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export const botonVariantes = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,color,opacity,scale,box-shadow] duration-200 ease-resorte active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variante: {
        primario: "bg-lago-500 text-white hover:bg-lago-600",
        secundario: "border border-linea bg-fondo text-tinta hover:bg-superficie",
        fantasma: "text-lago-600 hover:bg-lago-50 dark:text-lago-100 dark:hover:bg-white/5",
        tinta: "bg-tinta text-fondo hover:opacity-85",
        // Gris y sin borde: acciones que acompañan a la principal (Compartir, Editar perfil).
        suave: "bg-black/[0.06] text-tinta hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15",
        peligro: "bg-peligro text-white hover:opacity-90",
        // El amarillo de la portada: la acción principal en las pantallas de acceso y bienvenida (sobre el morado).
        marca: "bg-inti-500 text-chicha-950 hover:bg-inti-400 hover:shadow-[0_0_0_6px_rgb(255_178_36/0.25)] focus-visible:outline-inti-400",
      },
      tamano: {
        sm: "min-h-9 px-4 text-sm",
        md: "px-5 text-sm",
        lg: "px-6 text-base",
        xl: "min-h-14 px-8 text-base",
      },
      ancho: { auto: "", completo: "w-full" },
    },
    defaultVariants: { variante: "primario", tamano: "md", ancho: "auto" },
  },
);

type Props = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof botonVariantes> & { cargando?: boolean };

export function Boton({ className, variante, tamano, ancho, cargando = false, disabled, children, type = "button", ...props }: Props) {
  return (
    <button
      type={type}
      className={cn(botonVariantes({ variante, tamano, ancho }), className)}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      {...props}
    >
      {cargando && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
      {children}
    </button>
  );
}
