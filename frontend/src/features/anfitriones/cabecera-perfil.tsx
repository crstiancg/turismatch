"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { useNombresIdiomas } from "@/components/app/elegir-idiomas";
import { Avatar } from "@/components/ui/avatar";
import { Boton, botonVariantes } from "@/components/ui/boton";
import { Esqueleto } from "@/components/ui/estados";
import { FilaDesplazable } from "@/components/ui/fila-desplazable";
import { FotoSuave } from "@/components/ui/foto-suave";
import { ChipsCategorias } from "@/features/categorias/chips-categorias";
import { BotonReportar } from "@/features/moderacion/boton-reportar";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { compartirEnlace } from "@/lib/compartir";
import { fecha, interpolar, locale } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { BotonSeguir } from "./boton-seguir";
import { MarcaVerificado } from "./insignia-verificado";

export type PestanaPerfil = "publicaciones" | "experiencias" | "resenas";
type Textos = Diccionario["anfitriones"];
type Cifras = { publicaciones?: number; experiencias?: number; resenas?: Esquemas["ResumenResenas"] };

/**
 * La cabecera de un perfil de anfitrión, como la de Instagram: la foto, el nombre con su marca de verificado, las
 * cifras (que llevan a su pestaña), la presentación y las acciones. En el celular, como en la app de Instagram, las
 * cifras van junto a la foto y el nombre debajo; desde sm, la foto ocupa su propia columna y el resto se apila al lado.
 * El orden del HTML (nombre, cifras, presentación) es el de lectura en ambos casos.
 */
export function CabeceraPerfil({
  anfitrion: a,
  esPropio,
  cifras,
  alElegir,
  textos,
  textosReportes,
}: {
  anfitrion: Esquemas["AnfitrionPublico"];
  esPropio: boolean;
  cifras: Cifras;
  alElegir: (p: PestanaPerfil) => void;
  textos: Textos;
  textosReportes: Diccionario["reportes"];
}) {
  const idioma = useIdioma();
  const nombresIdiomas = useNombresIdiomas();
  const t = textos.publico;

  return (
    <header className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 sm:gap-x-12 sm:gap-y-4 md:gap-x-20">
      <Avatar
        nombre={a.nombre}
        fotoUrl={a.fotoUrl}
        tamano="perfil"
        className="col-start-1 row-start-1 self-center ring-1 ring-linea ring-offset-4 ring-offset-fondo sm:row-span-4 sm:ml-4 sm:self-start"
      />

      <h1 className="col-span-2 row-start-2 flex min-w-0 items-center gap-2 pt-1 text-lg font-semibold tracking-tight sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:self-end sm:pt-0 sm:text-[1.65rem]">
        <span className="truncate">{a.nombre}</span>
        <MarcaVerificado etiqueta={textos.verificado} className="size-5 sm:size-6" />
      </h1>

      <Cifras cifras={cifras} seguidores={a.seguidores} alElegir={alElegir} textos={t} />

      <div className="col-span-2 row-start-3 flex flex-col gap-3 sm:col-span-1 sm:col-start-2">
        <Presentacion texto={a.presentacion} textoMas={t.mas} />
        <p className="text-sm">
          <span className="text-tinta-suave">{t.idiomas} </span>
          {nombresIdiomas(a.idiomas)}
        </p>
        <ChipsCategorias codigos={a.categorias} etiqueta={t.especialidades} />
        <p className="text-xs text-tinta-suave">{interpolar(t.verificadoDesde, { fecha: fecha(a.verificadoEn, idioma) })}</p>
      </div>

      <div className="col-span-2 row-start-4 flex gap-2 pt-1 sm:col-span-1 sm:col-start-2 sm:pt-0">
        {esPropio ? <AccionesPropias textos={t} /> : <AccionesVisita anfitrion={a} textos={textos} textosReportes={textosReportes} />}
      </div>
    </header>
  );
}

/** Publicaciones, salidas, seguidores y reseñas. Cada cifra (menos seguidores) lleva a su pestaña. */
function Cifras({ cifras, seguidores, alElegir, textos: t }: { cifras: Cifras; seguidores: number; alElegir: (p: PestanaPerfil) => void; textos: Textos["publico"] }) {
  const idioma = useIdioma();
  const resenas = cifras.resenas;
  const promedio = resenas && resenas.total > 0 ? new Intl.NumberFormat(locale(idioma), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(resenas.promedio) : undefined;
  return (
    <ul aria-label={t.cifras} className="col-start-2 row-start-1 grid grid-cols-4 gap-x-1 self-center sm:row-start-2 sm:flex sm:gap-8 sm:self-start md:gap-10">
      <Cifra valor={cifras.publicaciones} etiqueta={cifras.publicaciones === 1 ? t.publicacion : t.publicaciones} alPulsar={() => alElegir("publicaciones")} />
      <Cifra valor={cifras.experiencias} etiqueta={cifras.experiencias === 1 ? t.experiencia : t.experiencias} alPulsar={() => alElegir("experiencias")} />
      <Cifra valor={new Intl.NumberFormat(locale(idioma), { notation: "compact" }).format(seguidores)} etiqueta={seguidores === 1 ? t.seguidor : t.seguidores} />
      <Cifra
        valor={resenas && (promedio ?? 0)}
        icono={promedio && <Star aria-hidden className="size-4 fill-current text-acento-500" />}
        etiqueta={resenas ? `${promedio ? `${resenas.total} ` : ""}${resenas.total === 1 ? t.resena : t.resenas}` : t.resenas}
        alPulsar={() => alElegir("resenas")}
      />
    </ul>
  );
}

const claseCifra = "flex w-full flex-col items-center rounded-lg text-center sm:w-auto sm:flex-row sm:items-baseline sm:gap-1.5 sm:text-left";

/** Una cifra; con `alPulsar` es un botón que lleva a su pestaña, sin él es solo texto. */
function Cifra({ valor, icono, etiqueta, alPulsar }: { valor: number | string | undefined; icono?: ReactNode; etiqueta: string; alPulsar?: () => void }) {
  const contenido = (
    <>
      {valor === undefined ? (
        <Esqueleto className="h-6 w-8 rounded-md" />
      ) : (
        <span className="inline-flex items-center gap-1 text-lg leading-tight font-semibold tabular-nums">
          {valor}
          {icono}
        </span>
      )}
      <span className="text-xs text-tinta-suave sm:text-base">{etiqueta}</span>
    </>
  );
  return (
    <li>
      {alPulsar ? (
        <button
          type="button"
          onClick={alPulsar}
          className={cn(claseCifra, "hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lago-500")}
        >
          {contenido}
        </button>
      ) : (
        <p className={claseCifra}>{contenido}</p>
      )}
    </li>
  );
}

/** La presentación en tres líneas, con "más" si no cabe (se mide: depende del ancho y de la letra). */
export function Presentacion({ texto, textoMas }: { texto: string; textoMas: string }) {
  const parrafo = useRef<HTMLParagraphElement>(null);
  const [completa, setCompleta] = useState(false);
  const [desborda, setDesborda] = useState(false);

  useEffect(() => {
    const el = parrafo.current;
    if (!el || completa) return;
    const medir = new ResizeObserver(() => setDesborda(el.scrollHeight > el.clientHeight + 1));
    medir.observe(el);
    return () => medir.disconnect();
  }, [completa, texto]);

  return (
    <div>
      <p ref={parrafo} className={cn("leading-relaxed whitespace-pre-line text-pretty", !completa && "line-clamp-3")}>
        {texto}
      </p>
      {desborda && !completa && (
        <button type="button" onClick={() => setCompleta(true)} className="font-medium text-tinta-suave hover:text-tinta">
          {textoMas}
        </button>
      )}
    </div>
  );
}

// En el celular se reparten el ancho (la principal, un poco más); desde sm, cada uno mide lo que su texto.
const anchoBoton = "flex-1 px-4 whitespace-nowrap sm:flex-none sm:px-5";
const anchoPrincipal = "flex-[1.35_1_0%] px-4 whitespace-nowrap sm:flex-none sm:px-5";

function AccionesPropias({ textos: t }: { textos: Textos["publico"] }) {
  const ruta = useRuta();
  return (
    <>
      <Link href={ruta("/anfitrion/perfil")} className={cn(botonVariantes({ variante: "suave" }), anchoBoton)}>
        {t.editarPerfil}
      </Link>
      <Link href={ruta("/anfitrion/publicaciones/nueva")} className={cn(botonVariantes(), anchoBoton)}>
        {t.nuevaPublicacion}
      </Link>
    </>
  );
}

function AccionesVisita({ anfitrion, textos, textosReportes }: { anfitrion: Esquemas["AnfitrionPublico"]; textos: Textos; textosReportes: Diccionario["reportes"] }) {
  const ruta = useRuta();
  const t = textos.publico;
  const compartir = () =>
    compartirEnlace({
      url: `${window.location.origin}${ruta(`/anfitriones/${anfitrion.id}`)}`,
      titulo: anfitrion.nombre,
      alCopiar: () => toast.success(t.enlaceCopiado),
    });
  return (
    <>
      <BotonSeguir anfitrionId={anfitrion.id} nombre={anfitrion.nombre} sigues={anfitrion.sigues} className={anchoPrincipal} textos={textos.seguir} />
      <Boton variante="suave" className={anchoBoton} onClick={() => void compartir()}>
        {t.compartir}
      </Boton>
      <BotonReportar
        tipo="USUARIO"
        objetivoId={anfitrion.id}
        textos={textosReportes}
        compacto
        className="min-h-11 rounded-full bg-black/[0.06] px-3.5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15"
      />
    </>
  );
}

/** Los lugares que conoce, en círculos con su foto (como los destacados de Instagram). Cada uno lleva al lugar. */
export function LugaresQueConoce({ lugares, titulo }: { lugares: Esquemas["LugarResumen"][]; titulo: string }) {
  const ruta = useRuta();
  const comun = useComun();
  if (lugares.length === 0) return null;
  return (
    <section aria-labelledby="lugares-que-conoce" className="mt-8 sm:mt-10">
      <h2 id="lugares-que-conoce" className="mb-3 text-sm font-semibold">
        {titulo}
      </h2>
      <FilaDesplazable textos={{ anterior: comun.verAnteriores, siguiente: comun.verMas }} className="-mx-4 gap-1 px-3 pb-1 sm:mx-0 sm:gap-4 sm:px-0" posicionFlechas="top-6">
        {lugares.map((l) => (
          <li key={l.id} className="shrink-0">
            <Link href={ruta(`/lugares/${l.slug}`)} className="group flex w-[5.5rem] flex-col items-center gap-1.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500 sm:w-24">
              <span className="relative size-[4.25rem] rounded-full p-[3px] ring-1 ring-linea transition-transform duration-300 ease-resorte group-hover:scale-105 sm:size-20">
                <span className="relative block size-full overflow-hidden rounded-full bg-superficie">
                  {l.fotoUrl && <FotoSuave src={l.fotoUrl} alt="" fill sizes="80px" className="object-cover" />}
                </span>
              </span>
              <span className="w-full truncate text-center text-xs font-medium">{l.nombre}</span>
            </Link>
          </li>
        ))}
      </FilaDesplazable>
    </section>
  );
}
