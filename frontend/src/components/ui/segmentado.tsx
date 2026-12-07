import { cn } from "@/lib/utils";

/** Control segmentado (Lista | Mapa). Es un grupo de radios: se usa con teclado y lector de pantalla. */
export function Segmentado<T extends string>({ opciones, valor, alCambiar, etiqueta }: { opciones: { valor: T; texto: string }[]; valor: T; alCambiar: (v: T) => void; etiqueta: string }) {
  return (
    <fieldset className="inline-flex rounded-full bg-black/5 p-1 dark:bg-white/10">
      <legend className="sr-only">{etiqueta}</legend>
      {opciones.map((o) => (
        <label
          key={o.valor}
          className={cn(
            "cursor-pointer rounded-full px-4 py-1.5 text-sm has-focus-visible:outline-2 has-focus-visible:outline-lago-500",
            valor === o.valor ? "bg-fondo font-medium text-tinta shadow-sm" : "text-tinta-suave",
          )}
        >
          <input type="radio" className="sr-only" checked={valor === o.valor} onChange={() => alCambiar(o.valor)} />
          {o.texto}
        </label>
      ))}
    </fieldset>
  );
}
