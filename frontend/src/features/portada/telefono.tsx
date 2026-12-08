"use client";

import type { ReactNode } from "react";
import { ChevronLeft, SendHorizontal } from "lucide-react";
import { useIdioma } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { Icono, type NombreIcono } from "@/components/ui/iconos";
import { MarcaVerificado } from "@/features/anfitriones/insignia-verificado";
import { FotoLugar } from "@/features/lugares/tarjeta-lugar";
import { useBuscarLugares } from "@/features/lugares/use-lugares";
import { useBuscarOfertas } from "@/features/ofertas/use-ofertas";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { fechaHora, interpolar } from "@/lib/formato";
import { cn } from "@/lib/utils";

type Textos = Diccionario["portada"]["comoFunciona"]["telefono"];
type Oferta = Esquemas["OfertaTarjeta"];
type Lugar = Esquemas["LugarTarjeta"];

/** Los lugares que muestra el celular: los primeros del catálogo que tienen foto. */
function conFoto(lista: Lugar[] = []): Lugar[] {
  return lista.filter((l) => l.fotoUrl).slice(0, 8);
}

/**
 * Un celular dibujado con HTML que muestra la app con datos reales: lugares, la próxima experiencia y un chat.
 * Es una ilustración (aria-hidden): lo que dice ya está en el texto de cada paso.
 */
export function Telefono({ id, paso, textos }: { id: string; paso: number; textos: Textos }) {
  const lugares = conFoto(useBuscarLugares({ pagina: 0 }).data?.content);
  const oferta = useBuscarOfertas({ pagina: 0, tamano: 3 }).data?.content[0];
  const pantallas = [
    <PantallaLugares key="lugares" lugares={lugares} textos={textos} />,
    <PantallaExperiencia key="experiencia" oferta={oferta} textos={textos} />,
    // La clave cambia al abrirse: así los mensajes vuelven a llegar uno por uno cada vez que se elige el paso.
    <PantallaChat key={paso === 2 ? "chat-visible" : "chat"} oferta={oferta} textos={textos} />,
  ];

  return (
    <div id={id} aria-hidden className="relative mx-auto w-[16.5rem] shrink-0 select-none sm:w-[18.5rem]">
      <div className="relative aspect-[9/19.3] overflow-hidden rounded-[2.75rem] border-[9px] border-chicha-950 bg-fondo shadow-[0_50px_90px_-40px_rgb(22_9_38/0.6)] ring-1 ring-black/5 dark:border-chicha-800 dark:ring-white/10">
        <span className="absolute top-2 left-1/2 z-20 h-[1.35rem] w-20 -translate-x-1/2 rounded-full bg-chicha-950 dark:bg-black" />
        <div className="absolute inset-x-0 top-0 z-10 flex h-10 items-center justify-between px-6 text-[0.6875rem] font-semibold">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <span className="flex items-end gap-px">
              {[4, 6, 8, 10].map((h) => (
                <span key={h} className="w-[3px] rounded-[1px] bg-tinta" style={{ height: h }} />
              ))}
            </span>
            <span className="ml-1 h-[10px] w-5 rounded-[3px] border border-tinta/60 p-px">
              <span className="block h-full w-3/4 rounded-[1px] bg-tinta" />
            </span>
          </span>
        </div>
        {pantallas.map((pantalla, i) => (
          <div
            key={i}
            className={cn(
              "absolute inset-0 pt-10 transition-[opacity,translate] duration-500 ease-salida",
              i === paso ? "opacity-100" : "opacity-0",
              i < paso && "-translate-x-8",
              i > paso && "translate-x-8",
            )}
          >
            {pantalla}
          </div>
        ))}
        <span className="absolute bottom-1.5 left-1/2 z-10 h-1 w-24 -translate-x-1/2 rounded-full bg-tinta/80" />
      </div>
    </div>
  );
}

function PantallaLugares({ lugares, textos }: { lugares: Lugar[]; textos: Textos }) {
  return (
    <ConPestanas activa="lugares">
      <div className="flex flex-col gap-3 px-4 pt-1">
        <p className="text-[1.0625rem] font-bold tracking-tight">{textos.lugares}</p>
        <div className="flex gap-2.5">
          {Array.from({ length: 4 }, (_, i) => lugares[i]).map((l, i) => (
            <div key={l?.id ?? i} className="flex w-12 flex-col items-center gap-1">
              <span className="relative size-12 overflow-hidden rounded-full bg-superficie ring-2 ring-lago-500 ring-offset-2 ring-offset-fondo">
                {l && <FotoLugar url={l.fotoUrl} alt="" sizes="48px" />}
              </span>
              <span className="w-full truncate text-center text-[0.5625rem] font-medium">{l?.nombre}</span>
            </div>
          ))}
        </div>
        <p className="pt-1 text-[0.6875rem] font-semibold text-tinta-suave">{textos.cerca}</p>
        <div className="grid grid-cols-2 gap-x-2 gap-y-2.5">
          {Array.from({ length: 4 }, (_, i) => lugares[i + 4] ?? lugares[i]).map((l, i) => (
            <div key={i} className="flex min-w-0 flex-col gap-1">
              <span className="relative aspect-[4/5] overflow-hidden rounded-xl bg-superficie">{l && <FotoLugar url={l.fotoUrl} alt="" sizes="120px" />}</span>
              <span className="truncate text-[0.625rem] font-semibold">{l?.nombre}</span>
            </div>
          ))}
        </div>
      </div>
    </ConPestanas>
  );
}

function PantallaExperiencia({ oferta, textos }: { oferta?: Oferta; textos: Textos }) {
  const idioma = useIdioma();
  return (
    <ConPestanas activa="inicio">
      <div className="flex flex-col gap-2.5 px-3.5 pt-1">
        <div className="flex items-center gap-2">
          {oferta ? <Avatar nombre={oferta.anfitrion.nombre} fotoUrl={oferta.anfitrion.fotoUrl} tamano="xs" className="size-7!" /> : <span className="size-7 rounded-full bg-superficie" />}
          <div className="flex min-w-0 flex-col">
            <span className="flex items-center gap-1 text-[0.6875rem] font-semibold">
              <span className="truncate">{oferta?.anfitrion.nombre}</span>
              {oferta && <MarcaVerificado etiqueta="" className="size-3" />}
            </span>
            <span className="truncate text-[0.5625rem] text-tinta-suave">{oferta?.lugar.nombre}</span>
          </div>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-superficie">
          {oferta && <FotoLugar url={oferta.fotoUrl ?? oferta.lugar.fotoUrl} alt="" sizes="260px" />}
          {oferta && (
            <span className="absolute top-2 left-2 rounded-full bg-black/35 px-2 py-0.5 text-[0.5625rem] font-semibold text-white ring-1 ring-white/20 backdrop-blur-xl">
              {fechaHora(oferta.inicio, oferta.lugar.zonaHoraria, idioma)}
            </span>
          )}
        </div>
        <p className="line-clamp-2 text-[0.8125rem] leading-tight font-bold tracking-tight">{oferta?.titulo}</p>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[0.625rem] text-tinta-suave">{oferta && interpolar(textos.cupos, { n: oferta.cuposDisponibles })}</span>
          <span className="flex h-7 items-center rounded-full bg-lago-500 px-3 text-[0.625rem] font-semibold text-white ring-4 ring-lago-500/20">{textos.quieroIr}</span>
        </div>
      </div>
    </ConPestanas>
  );
}

function PantallaChat({ oferta, textos }: { oferta?: Oferta; textos: Textos }) {
  const nombre = oferta?.anfitrion.nombre ?? "";
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-linea px-3 pt-1 pb-2.5">
        <ChevronLeft className="size-4" strokeWidth={2.25} />
        {oferta ? <Avatar nombre={nombre} fotoUrl={oferta.anfitrion.fotoUrl} tamano="xs" className="size-7!" /> : <span className="size-7 rounded-full bg-superficie" />}
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[0.6875rem] font-semibold">{nombre}</span>
          <span className="text-[0.5625rem] text-exito">{textos.enLinea}</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col justify-end gap-1.5 px-3 pb-3">
        {oferta && <p className="mb-auto max-w-full self-center truncate pt-3 text-center text-[0.5625rem] font-medium text-tinta-suave">{oferta.titulo}</p>}
        {textos.mensajes.map((m, i) => (
          <p
            key={m}
            className={cn(
              "max-w-[82%] animate-aparecer rounded-2xl px-3 py-1.5 text-[0.6875rem] leading-snug",
              i % 2 === 0 ? "self-start rounded-bl-md bg-superficie" : "self-end rounded-br-md bg-lago-500 text-white",
            )}
            style={{ animationDelay: `${150 + i * 450}ms` }}
          >
            {m}
          </p>
        ))}
      </div>
      <div className="mx-3 mb-6 flex h-9 items-center justify-between rounded-full border border-linea pr-1 pl-3.5 text-[0.625rem] text-tinta-suave">
        {textos.escribe}
        <span className="flex size-7 items-center justify-center rounded-full bg-lago-500 text-white">
          <SendHorizontal className="size-3.5" strokeWidth={2.25} />
        </span>
      </div>
    </div>
  );
}

/** La barra de pestañas de la app (la misma del celular), con la sección de la pantalla marcada. */
function ConPestanas({ activa, children }: { activa: NombreIcono; children: ReactNode }) {
  const pestanas: NombreIcono[] = ["inicio", "lugares", "crear", "planes", "perfil"];
  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
      <div className="flex items-center justify-around border-t border-linea px-2 pt-2 pb-6">
        {pestanas.map((p) =>
          p === "crear" ? (
            <span key={p} className="flex h-6 w-9 items-center justify-center rounded-lg bg-lago-500 text-white">
              <Icono nombre="crear" className="size-3.5" />
            </span>
          ) : (
            <Icono key={p} nombre={p} activo={p === activa} className={cn("size-[1.1rem]", p === activa ? "text-tinta" : "text-tinta-suave")} />
          ),
        )}
      </div>
    </div>
  );
}
