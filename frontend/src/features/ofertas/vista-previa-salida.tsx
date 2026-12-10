"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useIdioma, useRuta } from "@/components/app/contexto";
import { Marca } from "@/components/app/marca";
import { Avatar } from "@/components/ui/avatar";
import { botonVariantes } from "@/components/ui/boton";
import { FotoSuave } from "@/components/ui/foto-suave";
import { Icono } from "@/components/ui/iconos";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { fechaHora } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { enCelular } from "@/lib/tamano-foto";

type Textos = Diccionario["ofertas"]["detalle"];

/**
 * Una salida vista sin cuenta (p. ej. desde un enlace de WhatsApp): la foto, el título, quién la arma y cuándo; los
 * detalles quedan tapados y encima va la invitación a unirse, que vuelve aquí al terminar. Como Instagram.
 * En oscuro, igual que la portada (`data-portada`).
 */
export function VistaPreviaSalida({ oferta: o, textos }: { oferta: Esquemas["OfertaDetalle"]; textos: Textos }) {
  const ruta = useRuta();
  const idioma = useIdioma();
  const volver = encodeURIComponent(usePathname());
  const foto = o.fotos[0]?.url ?? o.lugar.fotoUrl;
  const t = textos.previa;

  return (
    <div data-portada className="fixed inset-0 z-[60] overflow-y-auto bg-fondo text-tinta">
      <header className="flex h-16 items-center px-5 sm:px-8">
        <Link href={`${ruta("")}?portada`} aria-label="turismomach" className="rounded-xl">
          <Marca sobreColor />
        </Link>
      </header>

      <div className="mx-auto max-w-xl px-5 pb-80 sm:px-8 lg:grid lg:max-w-6xl lg:grid-cols-2 lg:items-center lg:gap-16 lg:pb-16">
        <div aria-hidden className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <Avatar nombre={o.anfitrion.nombre} fotoUrl={o.anfitrion.fotoUrl} tamano="md" />
            <div className="min-w-0">
              <p className="truncate font-semibold">{o.anfitrion.nombre}</p>
              <p className="flex items-center gap-1 text-sm text-tinta-suave">
                <Icono nombre="lugares" className="size-3.5" />
                {o.lugar.nombre}, {o.lugar.ciudad}
              </p>
            </div>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-superficie lg:max-h-[calc(100dvh-10rem)]">
            {foto ? (
              <FotoSuave src={foto} alt="" fill sizes={`(min-width: 1024px) 34rem, (min-width: 640px) 36rem, ${enCelular(100)}`} className="object-cover" />
            ) : (
              <Icono nombre="altitud" className="absolute inset-0 m-auto size-12 text-tinta-suave" strokeWidth={1.25} />
            )}
            <span className="absolute top-4 left-4 -rotate-3 rounded-xl bg-inti-500 px-3 py-1.5 text-sm font-extrabold text-chicha-950 shadow-[0_4px_0_rgb(22_9_38/0.3)]">
              {fechaHora(o.inicio, o.lugar.zonaHoraria, idioma)}
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-5 lg:mt-0">
          <h1 className="text-3xl leading-tight font-black tracking-[-0.03em] text-balance sm:text-4xl lg:text-5xl">{o.titulo}</h1>
          {/* Los detalles (punto de encuentro, quién va, la descripción) son para quien tiene cuenta: aquí solo su silueta. */}
          <div aria-hidden className="flex flex-col gap-3 opacity-60 blur-[3px]">
            {["w-full", "w-11/12", "w-4/5", "w-2/3"].map((ancho) => (
              <div key={ancho} className={cn("h-4 rounded-full bg-superficie", ancho)} />
            ))}
          </div>

          {/* En el celular, una hoja fija abajo (como Instagram); en escritorio, junto al título. */}
          <section
            aria-labelledby="previa-titulo"
            className="fixed inset-x-0 bottom-0 z-[61] animate-subir rounded-t-[2rem] bg-chicha-500 px-6 pt-7 pb-[max(1.75rem,env(safe-area-inset-bottom))] text-white sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-[min(30rem,calc(100%-3rem))] sm:-translate-x-1/2 sm:rounded-[2rem] lg:static lg:mt-3 lg:w-full lg:translate-x-0 lg:p-8"
          >
            <h2 id="previa-titulo" className="text-2xl leading-tight font-black tracking-[-0.03em] text-balance">
              {t.titulo}
            </h2>
            <p className="mt-2 text-pretty text-white/85">{t.texto}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href={`${ruta("/registro")}?volver=${volver}`} className={botonVariantes({ variante: "marca", tamano: "xl", ancho: "completo" })}>
                {t.crear}
              </Link>
              <Link
                href={`${ruta("/ingresar")}?volver=${volver}`}
                className="inline-flex min-h-14 w-full items-center justify-center rounded-full px-8 font-semibold text-white ring-2 ring-white/35 ring-inset transition-colors hover:bg-white/10"
              >
                {t.ingresar}
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
