"use client";

import Link from "next/link";
import { useIdioma } from "@/components/app/contexto";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { FotoLugar } from "@/features/lugares/tarjeta-lugar";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { duracion, fechaHora, interpolar } from "@/lib/formato";
import { enCelular } from "@/lib/tamano-foto";

type Textos = Diccionario["ofertas"]["tarjeta"];

export function TarjetaOferta({ oferta, href, textos }: { oferta: Esquemas["OfertaTarjeta"]; href: string; textos: Textos }) {
  const idioma = useIdioma();
  const agotada = oferta.cuposDisponibles === 0;
  return (
    <Link href={href} className="group flex flex-col gap-3 rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lago-500">
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-superficie [&_img]:group-hover:scale-[1.04]">
        <FotoLugar url={oferta.fotoUrl ?? oferta.lugar.fotoUrl} alt={oferta.titulo} sizes={`(min-width: 1024px) 33vw, (min-width: 640px) 50vw, ${enCelular(100)}`} />
        <span className="absolute top-3 left-3 rounded-full bg-black/35 px-3 py-1 text-sm font-semibold text-white ring-1 ring-white/20 backdrop-blur-xl">
          {fechaHora(oferta.inicio, oferta.lugar.zonaHoraria, idioma)}
        </span>
      </div>
      <div className="flex flex-col gap-1 px-1">
        <p className="text-sm text-tinta-suave">
          {oferta.lugar.nombre} · {duracion(oferta.duracionMin)}
        </p>
        <h3 className="text-lg leading-snug font-semibold tracking-tight group-hover:underline">{oferta.titulo}</h3>
        <span className="mt-1 flex min-w-0 items-center gap-2 text-sm text-tinta-suave">
          <Avatar nombre={oferta.anfitrion.nombre} fotoUrl={oferta.anfitrion.fotoUrl} tamano="sm" />
          <span className="truncate">{oferta.anfitrion.nombre}</span>
        </span>
        <div className="mt-1">
          {oferta.estado === "CANCELADA" ? (
            <Chip tono="error">{textos.cancelada}</Chip>
          ) : oferta.estado === "BORRADOR" ? (
            <Chip>{textos.borrador}</Chip>
          ) : agotada ? (
            <Chip tono="acento">{textos.agotada}</Chip>
          ) : (
            <Chip tono="lago">{interpolar(oferta.cuposDisponibles === 1 ? textos.unCupo : textos.cupos, { n: oferta.cuposDisponibles })}</Chip>
          )}
        </div>
      </div>
    </Link>
  );
}
