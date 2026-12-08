"use client";

import Link from "next/link";
import { ChevronRight, CalendarPlus, Grid3x3, ImagePlus, Inbox, LayoutList, UserRoundPen } from "lucide-react";
import type { ReactNode } from "react";
import { useRuta } from "@/components/app/contexto";
import { Protegido } from "@/components/app/protegido";
import { botonVariantes } from "@/components/ui/boton";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { useSolicitudesRecibidas } from "@/features/solicitudes/use-solicitudes";
import type { Diccionario } from "@/i18n/diccionarios";
import { interpolar } from "@/lib/formato";
import { tieneRol, useSesion } from "@/lib/sesion/almacen";
import { Verificacion } from "./verificacion";

type Textos = Diccionario["anfitriones"];

function Acceso({ href, icono, titulo, texto, destacado }: { href: string; icono: ReactNode; titulo: string; texto: string; destacado?: string }) {
  return (
    <Link href={href} className="group flex items-center gap-5 py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500">
      <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-superficie text-tinta">
        {icono}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2 text-lg font-semibold group-hover:underline">
          {titulo}
          {destacado && <span className="rounded-full bg-acento-500 px-2.5 py-0.5 text-xs font-semibold text-white no-underline">{destacado}</span>}
        </span>
        <span className="block text-pretty text-tinta-suave">{texto}</span>
      </span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-tinta-suave" />
    </Link>
  );
}

function PanelVerificado({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const cuentaId = useSesion((s) => s.cuenta?.id);
  const pendientes = useSolicitudesRecibidas(["PENDIENTE"], 0);
  const n = pendientes.data?.totalElements ?? 0;
  return (
    <>
      <TituloPagina
        titulo={textos.panel.titulo}
        subtitulo={textos.panel.subtitulo}
        accion={
          <div className="flex flex-wrap gap-2">
            <Link href={ruta("/anfitrion/publicaciones/nueva")} className={botonVariantes({ variante: "suave" })}>
              <ImagePlus aria-hidden className="size-4" />
              {textos.panel.nuevaPublicacion}
            </Link>
            <Link href={ruta("/anfitrion/ofertas/nueva")} className={botonVariantes()}>
              <CalendarPlus aria-hidden className="size-4" />
              {textos.panel.nuevaOferta}
            </Link>
          </div>
        }
      />
      <div className="flex max-w-3xl flex-col divide-y divide-linea border-y border-linea">
        <Acceso
          href={ruta("/anfitrion/solicitudes")}
          icono={<Inbox className="size-5" />}
          titulo={textos.panel.solicitudes}
          texto={textos.panel.solicitudesAyuda}
          destacado={n > 0 ? interpolar(n === 1 ? textos.panel.unaPendiente : textos.panel.pendientes, { n }) : undefined}
        />
        <Acceso href={ruta("/anfitrion/ofertas")} icono={<LayoutList className="size-5" />} titulo={textos.panel.ofertas} texto={textos.panel.ofertasAyuda} />
        {cuentaId && (
          <Acceso href={ruta(`/anfitriones/${cuentaId}`)} icono={<Grid3x3 className="size-5" />} titulo={textos.panel.publicaciones} texto={textos.panel.publicacionesAyuda} />
        )}
        <Acceso href={ruta("/anfitrion/perfil")} icono={<UserRoundPen className="size-5" />} titulo={textos.panel.perfil} texto={textos.panel.perfilAyuda} />
      </div>
      {cuentaId && (
        <p className="mt-8 text-sm">
          <Link href={ruta(`/anfitriones/${cuentaId}`)} className="font-medium text-lago-600 hover:underline dark:text-lago-100">
            {textos.panel.verPublico}
          </Link>
        </p>
      )}
    </>
  );
}

function Contenido({ textos }: { textos: Textos }) {
  const cuenta = useSesion((s) => s.cuenta);
  if (tieneRol(cuenta, "ANFITRION")) return <PanelVerificado textos={textos} />;
  return (
    <div className="mx-auto max-w-3xl">
      <TituloPagina titulo={textos.serAnfitrion.titulo} subtitulo={textos.serAnfitrion.subtitulo} />
      <ol className="mb-10 grid gap-4 sm:grid-cols-3">
        {textos.serAnfitrion.pasos.map((p, i) => (
          <li key={p} className="rounded-2xl bg-black/[0.03] p-4 text-sm text-pretty dark:bg-white/5">
            <span className="mb-1 block font-semibold text-lago-600 dark:text-lago-100">{i + 1}</span>
            {p}
          </li>
        ))}
      </ol>
      <Verificacion textos={textos.verificacion} />
    </div>
  );
}

export function PanelAnfitrion({ textos }: { textos: Textos }) {
  return (
    <Protegido>
      <Contenido textos={textos} />
    </Protegido>
  );
}
