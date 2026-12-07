import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Tarjeta({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-linea bg-fondo p-6",
        className,
      )}
      {...props}
    />
  );
}
