"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Entrada } from "./campo";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  /** Lo que lee un lector de pantalla en el botón del ojo, según el estado. */
  etiquetas: { mostrar: string; ocultar: string };
};

/**
 * Campo de contraseña con un ojo para ver lo que se escribe (en el celular es fácil equivocarse).
 * Se esconde el ojo propio de Edge (`::-ms-reveal`) para que no salgan dos.
 */
export function EntradaContrasena({ etiquetas, className, ...props }: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Entrada {...props} type={visible ? "text" : "password"} className={cn("pr-12 [&::-ms-reveal]:hidden", className)} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? etiquetas.ocultar : etiquetas.mostrar}
        aria-pressed={visible}
        aria-controls={props.id}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-tinta-suave transition-colors hover:text-tinta focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lago-500"
      >
        {visible ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
      </button>
    </div>
  );
}
