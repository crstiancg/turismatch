"use client";

import Image from "next/image";
import Link from "next/link";
import { useRuta } from "@/components/app/contexto";
import { botonVariantes } from "@/components/ui/boton";
import { FOTOS } from "@/features/portada/fotos";
import { NumeroPaso } from "@/features/portada/partes";
import type { Diccionario } from "@/i18n/diccionarios";
import { cn } from "@/lib/utils";
import { useMiSolicitudVerificacion } from "./use-anfitriones";
import { enCelular } from "@/lib/tamano-foto";

type Textos = Diccionario["anfitriones"]["serAnfitrion"];

/**
 * Para quien aún no es anfitrión: la invitación sobre el amarillo del inti, como en la portada, con la foto en el marco
 * de las puertas incas. Si ya envió su solicitud, dice en qué va y el botón lleva a verla.
 */
export function InvitacionAnfitrion({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const estado = useMiSolicitudVerificacion().data?.estado;
  const aviso = estado === "PENDIENTE" ? textos.enRevision : estado === "RECHAZADA" ? textos.noAprobada : null;
  const boton = estado === "PENDIENTE" ? textos.verSolicitud : estado === "RECHAZADA" ? textos.volverAEnviar : textos.empezar;

  return (
    <section aria-labelledby="ser-anfitrion-titulo" className="overflow-hidden rounded-[2rem] bg-inti-500 text-chicha-950">
      <div className="grid items-center gap-8 p-5 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-14 lg:p-14">
        <figure className="relative mx-auto aspect-[4/3] w-full max-w-md overflow-hidden bg-chicha-950/10 [clip-path:polygon(12%_0,88%_0,100%_100%,0_100%)] lg:order-last lg:aspect-[4/5] lg:max-w-none">
          <Image src={FOTOS.punoAmantani.imagen} alt={textos.foto} fill placeholder="blur" sizes={`(min-width: 1024px) 480px, ${enCelular(90)}`} className="object-cover" />
        </figure>
        <div className="flex flex-col items-start gap-6">
          {aviso && <span className="-rotate-2 rounded-full bg-chicha-950 px-4 py-1.5 text-sm font-bold text-inti-400">{aviso}</span>}
          <h1 id="ser-anfitrion-titulo" className="text-[clamp(2.25rem,6vw,4rem)] leading-[0.95] font-black tracking-[-0.045em] text-balance">
            {textos.titulo}
          </h1>
          <p className="max-w-xl text-lg text-pretty text-chicha-950/80">{textos.subtitulo}</p>
          <ol className="flex w-full flex-col border-t border-chicha-950/15">
            {textos.pasos.map((p, i) => (
              <li key={p.titulo} className="flex gap-4 border-b border-chicha-950/15 py-4">
                <NumeroPaso n={i + 1} className="bg-chicha-950 text-inti-400" />
                <span className="flex flex-col gap-0.5 pt-1">
                  <span className="text-lg font-bold tracking-tight">{p.titulo}</span>
                  <span className="text-pretty text-chicha-950/75">{p.texto}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link href={ruta("/anfitrion/verificacion")} className={cn(botonVariantes({ tamano: "xl" }), "bg-chicha-950 text-white hover:bg-chicha-950/85")}>
            {boton}
          </Link>
        </div>
      </div>
    </section>
  );
}
