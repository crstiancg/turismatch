import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Marca } from "@/components/app/marca";
import { FOTOS, type ClaveFoto } from "@/features/portada/fotos";
import { Creditos } from "@/features/portada/partes";
import { idiomaActual, obtenerDiccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";
import { enCelular } from "@/lib/tamano-foto";

/** Las fotos del panel: lugares reales de todo el Perú (las mismas de la portada, con su crédito abajo). */
const COLUMNAS: { fotos: ClaveFoto[]; animacion: string }[] = [
  { fotos: ["cuscoMachuPicchu", "punoTaquile", "icaHuacachina", "limaCeviche"], animacion: "animate-columna" },
  { fotos: ["ancashLaguna69", "selvaGuacamayos", "arequipaSantaCatalina", "amazonasGocta"], animacion: "animate-columna-inversa" },
  { fotos: ["cuscoVinicunca", "punoUros", "arequipaCondor", "icaParacas"], animacion: "animate-columna" },
];
const FORMAS = ["aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[4/5]"];
const TODAS = COLUMNAS.flatMap((c) => c.fotos);

/**
 * Pantallas de acceso (ingresar, crear cuenta, recuperar): siguen a la portada, siempre en oscuro.
 * En escritorio, a la izquierda un panel morado con fotos del Perú que suben y bajan y el lema en una etiqueta amarilla;
 * en el celular, una fila de fotos que corre de lado. El formulario queda solo, grande y sin tarjeta.
 */
export async function MarcoAcceso({ titulo, subtitulo, children }: { titulo: string; subtitulo?: string; children: ReactNode }) {
  const t = await obtenerDiccionario();
  const idioma = await idiomaActual();
  const panel = t.acceso.panel;
  return (
    <div className="flex min-h-dvh flex-1 lg:p-3">
      <aside aria-hidden className="relative hidden overflow-hidden rounded-[2.5rem] bg-chicha-500 lg:block lg:w-[46%] xl:w-1/2">
        <div className="absolute -inset-y-24 inset-x-6 grid rotate-[-6deg] grid-cols-2 gap-4 xl:grid-cols-3">
          {COLUMNAS.map((c, i) => (
            <div key={i} className={cn("flex flex-col", c.animacion, i === 2 && "hidden xl:flex")}>
              {/* La lista dos veces: la animación sube media altura y vuelve a empezar sin que se note el corte. */}
              {[...c.fotos, ...c.fotos].map((f, j) => (
                <div key={j} className={cn("relative mb-4 overflow-hidden rounded-[1.75rem] bg-chicha-700", FORMAS[j % FORMAS.length])}>
                  <Image src={FOTOS[f].imagen} alt="" placeholder="blur" sizes={`(min-width: 1280px) 15vw, ${enCelular(22)}`} className="size-full object-cover" />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="absolute inset-x-8 bottom-10 z-10 flex flex-col items-start gap-3">
          <p className="-rotate-2 rounded-2xl bg-inti-500 px-6 py-3 text-[clamp(2.5rem,4.2vw,4.25rem)] leading-[0.95] font-black tracking-[-0.045em] text-chicha-950 shadow-[0_6px_0_rgb(22_9_38/0.35)]">
            {panel.lema}
          </p>
          <p className="max-w-sm rotate-1 rounded-xl bg-chicha-950 px-4 py-2.5 text-base font-semibold text-pretty text-white">{panel.sublema}</p>
        </div>
      </aside>

      <main id="contenido" className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center px-5 sm:px-8">
          <Link href={`/${idioma}?portada`} aria-label={panel.volver} className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-inti-400">
            <Marca sobreColor />
          </Link>
        </header>

        <div aria-hidden className="overflow-hidden py-2 lg:hidden">
          <div className="flex w-max animate-cinta">
            {[...TODAS, ...TODAS].map((f, j) => (
              <div key={j} className={cn("relative mr-3 h-36 w-28 shrink-0 overflow-hidden rounded-[1.5rem] bg-chicha-800 sm:h-44 sm:w-36", j % 2 === 1 && "mt-5")}>
                <Image src={FOTOS[f].imagen} alt="" placeholder="blur" sizes="9rem" className="size-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 pt-8 pb-12 sm:px-8">
          <h1 className="animate-subir text-[clamp(2.75rem,9vw,4rem)] leading-[0.95] font-black tracking-[-0.045em] text-balance">{titulo}</h1>
          {subtitulo && <p className="mt-4 animate-subir text-lg text-pretty text-tinta-suave [animation-delay:80ms]">{subtitulo}</p>}
          <div className="mt-10 animate-subir [animation-delay:160ms]">{children}</div>
        </div>

        <footer className="px-5 pb-6 sm:px-8">
          <Creditos fotos={TODAS.map((f) => FOTOS[f])} etiqueta={panel.creditos} className="opacity-50" />
        </footer>
      </main>
    </div>
  );
}
