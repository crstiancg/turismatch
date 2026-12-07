import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const chipVariantes = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", {
  variants: {
    tono: {
      neutro: "bg-black/5 text-tinta-suave dark:bg-white/10",
      lago: "bg-lago-50 text-lago-700 dark:bg-lago-500/20 dark:text-lago-100",
      acento: "bg-acento-100 text-acento-600 dark:bg-acento-500/20 dark:text-acento-100",
      exito: "bg-exito/10 text-exito",
      error: "bg-error/10 text-error",
    },
  },
  defaultVariants: { tono: "neutro" },
});

export function Chip({ className, tono, ...props }: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof chipVariantes>) {
  return <span className={cn(chipVariantes({ tono }), className)} {...props} />;
}
