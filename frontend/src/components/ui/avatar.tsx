import Image from "next/image";
import { iniciales } from "@/lib/formato";
import { cn } from "@/lib/utils";

const TAMANOS = { xs: 24, sm: 32, md: 44, ml: 64, lg: 96 } as const;

// Sin foto, cada persona tiene un tono propio (siempre el mismo para el mismo nombre) dentro de la paleta.
const TONOS = [
  "bg-lago-100 text-lago-700",
  "bg-lago-500 text-white",
  "bg-tinta text-fondo",
  // Transparente sobre la tinta: se distingue sobre la página y sobre un panel elevado.
  "bg-tinta/10 text-tinta",
  "bg-acento-100 text-acento-600",
  "bg-lago-50 text-lago-600",
] as const;

function tono(nombre: string) {
  let h = 0;
  for (const c of nombre) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TONOS[h % TONOS.length];
}

// La cabecera de un perfil: 80 px en el celular y 152 px desde sm. Se resuelve con clases, no con un tamaño fijo.
const PERFIL = { px: 152, clases: "size-20 text-[1.9rem] sm:size-38 sm:text-[3.6rem]" };

export function Avatar({ nombre, fotoUrl, tamano = "md", className }: { nombre: string; fotoUrl?: string | null; tamano?: keyof typeof TAMANOS | "perfil"; className?: string }) {
  const px = tamano === "perfil" ? PERFIL.px : TAMANOS[tamano];
  const estilo = tamano === "perfil" ? undefined : { width: px, height: px, fontSize: px / 2.6 };
  const base = cn("shrink-0 rounded-full object-cover", tamano === "perfil" && PERFIL.clases, className);
  // Mientras la foto llega, un círculo del color de los paneles (no un hueco).
  if (fotoUrl) return <Image src={fotoUrl} alt={nombre} width={px} height={px} className={cn(base, "bg-superficie")} style={estilo && { width: px, height: px }} />;
  return (
    <span role="img" aria-label={nombre} className={cn(base, "inline-flex items-center justify-center font-semibold", tono(nombre))} style={estilo}>
      {iniciales(nombre)}
    </span>
  );
}
