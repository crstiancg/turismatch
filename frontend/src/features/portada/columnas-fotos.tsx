import Image from "next/image";
import { Chakana } from "@/components/app/marca";
import { Icono } from "@/components/ui/iconos";
import { cn } from "@/lib/utils";
import { FOTOS, type ClaveFoto } from "./fotos";
import type { ClaveRegion } from "./regiones";

type Ficha =
  | { tipo: "foto"; foto: ClaveFoto; region: ClaveRegion; forma: string }
  | { tipo: "color"; texto: number; clase: string };

/**
 * Columnas que suben y bajan sin parar: fotos de todo el Perú con su región, y fichas de color con lo esencial.
 * La cuarta solo aparece en pantallas anchas (`2xl`), para que las fichas no crezcan de más.
 */
const COLUMNAS: { fichas: Ficha[]; animacion: string; soloAncho?: boolean }[] = [
  {
    animacion: "animate-columna",
    fichas: [
      { tipo: "foto", foto: "cuscoMachuPicchu", region: "cusco", forma: "aspect-[4/5]" },
      { tipo: "color", texto: 0, clase: "bg-inti-500 text-chicha-950" },
      { tipo: "foto", foto: "punoTaquile", region: "puno", forma: "aspect-square" },
      { tipo: "foto", foto: "icaHuacachina", region: "ica", forma: "aspect-[3/4]" },
    ],
  },
  {
    animacion: "animate-columna-inversa",
    fichas: [
      { tipo: "foto", foto: "arequipaSantaCatalina", region: "arequipa", forma: "aspect-[3/4]" },
      { tipo: "foto", foto: "selvaGuacamayos", region: "selva", forma: "aspect-square" },
      { tipo: "color", texto: 1, clase: "bg-acento-500 text-white" },
      { tipo: "foto", foto: "ancashLaguna69", region: "ancash", forma: "aspect-[4/5]" },
    ],
  },
  {
    animacion: "animate-columna",
    fichas: [
      { tipo: "foto", foto: "limaCeviche", region: "lima", forma: "aspect-square" },
      { tipo: "color", texto: 2, clase: "bg-lago-500 text-white" },
      { tipo: "foto", foto: "amazonasGocta", region: "amazonas", forma: "aspect-[3/4]" },
      { tipo: "foto", foto: "cuscoVinicunca", region: "cusco", forma: "aspect-[4/5]" },
    ],
  },
  {
    animacion: "animate-columna-inversa",
    soloAncho: true,
    fichas: [
      { tipo: "foto", foto: "punoUros", region: "puno", forma: "aspect-[4/5]" },
      { tipo: "foto", foto: "amazonasKuelap", region: "amazonas", forma: "aspect-square" },
      { tipo: "foto", foto: "arequipaCondor", region: "arequipa", forma: "aspect-[3/4]" },
      { tipo: "foto", foto: "icaParacas", region: "ica", forma: "aspect-square" },
    ],
  },
];

type Props = { fichas: readonly string[]; regiones: Record<ClaveRegion, string> };

/**
 * Escritorio: el collage inclinado a la derecha del titular. Decorativo (lo que dice ya está en el texto).
 * Sin recorte propio: las fichas se ven enteras y el final del titular pasa por encima (el texto va en z-10).
 * Llega al borde derecho (sin pasarse: las fichas son chicas) y solo lo recorta la sección, arriba y abajo.
 */
export function ColumnasFotos({ fichas, regiones }: Props) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden lg:block lg:w-[54vw] xl:w-[58vw]">
      <div className="absolute -inset-y-24 right-0 left-0 grid rotate-[-6deg] grid-cols-3 gap-4 2xl:grid-cols-4">
        {COLUMNAS.map((c, i) => (
          <div key={i} className={cn("flex flex-col", c.animacion, c.soloAncho && "hidden 2xl:flex")}>
            {/* Dos veces la misma lista: la animación sube media altura y vuelve a empezar sin que se note el corte. */}
            {[...c.fichas, ...c.fichas].map((f, j) => (
              <FichaCollage key={j} ficha={f} fichas={fichas} regiones={regiones} className="mb-4" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Celular y tablet: la misma idea en una fila que corre de lado, debajo del titular. */
export function FilaFotos({ fichas, regiones }: Props) {
  const todas = COLUMNAS.flatMap((c) => c.fichas);
  return (
    <div aria-hidden className="-mx-5 self-stretch overflow-hidden sm:-mx-8 lg:hidden">
      <div className="flex w-max animate-cinta">
        {[...todas, ...todas].map((f, j) => (
          <FichaCollage key={j} ficha={f} fichas={fichas} regiones={regiones} className="mr-3 h-56 w-44 shrink-0 sm:h-64 sm:w-52" fija />
        ))}
      </div>
    </div>
  );
}

function FichaCollage({ ficha, fichas, regiones, fija = false, className }: { ficha: Ficha; fija?: boolean; className?: string } & Props) {
  if (ficha.tipo === "color") {
    return (
      <div className={cn("flex flex-col justify-between rounded-[1.75rem] p-5", !fija && "aspect-square", ficha.clase, className)}>
        <Chakana className="size-8 animate-girar text-current dark:text-current" />
        <p className="text-[1.65rem] leading-[0.95] font-extrabold tracking-[-0.03em] text-balance font-stretch-[118%]">{fichas[ficha.texto]}</p>
      </div>
    );
  }
  const foto = FOTOS[ficha.foto];
  return (
    <div className={cn("relative overflow-hidden rounded-[1.75rem] bg-chicha-800", !fija && ficha.forma, className)}>
      <Image src={foto.imagen} alt="" placeholder="blur" sizes="(min-width: 1536px) 14vw, (min-width: 1024px) 18vw, 13rem" className="size-full object-cover" />
      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-chicha-950">
        <Icono nombre="lugares" className="size-3" strokeWidth={2.5} />
        {regiones[ficha.region]}
      </span>
    </div>
  );
}
