"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import { useComun, useRuta } from "@/components/app/contexto";
import { Protegido } from "@/components/app/protegido";
import { botonVariantes } from "@/components/ui/boton";
import { Cargando, ErrorCarga } from "@/components/ui/estados";
import { Pestanas } from "@/components/ui/pestanas";
import { Icono } from "@/components/ui/iconos";
import { useMisResenas } from "@/features/resenas/use-resenas";
import { useMisSolicitudes } from "@/features/solicitudes/use-solicitudes";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { cn } from "@/lib/utils";
import { useMiPerfil } from "../use-perfil";
import { CabeceraMiPerfil } from "./cabecera-mi-perfil";
import { RejillaSalidas } from "./rejilla-salidas";
import { repartirSalidas } from "./repartir-salidas";

type Textos = Diccionario["perfil"];
type Pestana = "proximas" | "fuiste";
const ID_PANEL = "panel-mis-salidas";

/** `/perfil`: el perfil propio como el de una red social. Editar y la configuración van en sus propias páginas. */
export function MiPerfil(props: { textos: Textos; textoVerificado: string }) {
  return (
    <Protegido>
      <Contenido {...props} />
    </Protegido>
  );
}

function Contenido({ textos: t, textoVerificado }: { textos: Textos; textoVerificado: string }) {
  const comun = useComun();
  const perfil = useMiPerfil();
  const solicitudes = useMisSolicitudes(["ACEPTADA", "PENDIENTE", "COMPLETADA"], 0);
  const resenas = useMisResenas();
  const [ahora] = useState(() => Date.now());
  const [elegida, setElegida] = useState<Pestana | null>(null);
  const pestanas = useRef<HTMLDivElement>(null);

  if (perfil.isPending) return <Cargando texto={comun.cargando} />;
  if (perfil.isError) return <ErrorCarga mensaje={mensajeDeError(perfil.error, comun.errorGenerico)} reintentar={() => perfil.refetch()} textoReintentar={comun.reintentar} />;

  const { proximas, fuiste } = repartirSalidas(solicitudes.data?.content ?? [], ahora);
  // Sin elección, la pestaña con algo que mostrar: las próximas, o a las que fue si no hay próximas.
  const pestana: Pestana = elegida ?? (proximas.length === 0 && fuiste.length > 0 ? "fuiste" : "proximas");
  const irA = (p: Pestana) => {
    setElegida(p);
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pestanas.current?.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" });
  };

  return (
    <article className="mx-auto max-w-4xl">
      <CabeceraMiPerfil
        perfil={perfil.data}
        cifras={{ salidas: solicitudes.data && fuiste.length, proximas: solicitudes.data && proximas.length, resenas: resenas.data?.length }}
        alElegir={irA}
        textos={t}
        textoVerificado={textoVerificado}
      />
      {!perfil.data.esAnfitrion && <InvitacionAnfitrion textos={t.serAnfitrion} />}

      <div ref={pestanas} className="mt-8 scroll-mt-16 sm:mt-12 lg:scroll-mt-4">
        <Pestanas
          variante="perfil"
          etiqueta={t.pestanas.etiqueta}
          idPanel={ID_PANEL}
          valor={pestana}
          alCambiar={setElegida}
          opciones={[
            { valor: "proximas", texto: t.pestanas.proximas, icono: <Icono nombre="fecha" aria-hidden className="size-4" /> },
            { valor: "fuiste", texto: t.pestanas.fuiste, icono: <Clock aria-hidden className="size-4" /> },
          ]}
        />
      </div>
      <div id={ID_PANEL} role="tabpanel" aria-label={t.pestanas[pestana]} className="pt-0.5 sm:pt-1">
        {solicitudes.isError ? (
          <ErrorCarga mensaje={mensajeDeError(solicitudes.error, comun.errorGenerico)} reintentar={() => solicitudes.refetch()} textoReintentar={comun.reintentar} />
        ) : (
          <RejillaSalidas salidas={pestana === "proximas" ? proximas : fuiste} cargando={solicitudes.isPending} tipo={pestana} textos={t} />
        )}
      </div>
    </article>
  );
}

/** Para quien aún no arma salidas: una línea amarilla con la puerta a ser anfitrión. */
function InvitacionAnfitrion({ textos }: { textos: Textos["serAnfitrion"] }) {
  const ruta = useRuta();
  return (
    <aside className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-3xl bg-inti-500 px-5 py-4 text-chicha-950 sm:mt-10 sm:px-6">
      <p className="min-w-0 flex-1">
        <span className="block text-lg leading-tight font-extrabold tracking-tight">{textos.titulo}</span>
        <span className="text-chicha-950/75">{textos.texto}</span>
      </p>
      <Link href={ruta("/anfitrion")} className={cn(botonVariantes(), "bg-chicha-950 text-white hover:bg-chicha-950/85")}>
        {textos.boton}
      </Link>
    </aside>
  );
}
