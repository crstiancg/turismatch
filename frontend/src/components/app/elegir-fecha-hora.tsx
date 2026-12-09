"use client";

import { useMemo, useRef, useState, type MouseEvent } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useIdioma } from "@/components/app/contexto";
import { Icono } from "@/components/ui/iconos";
import { MenuEmergente } from "@/components/ui/menu-emergente";
import { claveDia, desdeClave } from "@/lib/dias";
import { locale } from "@/lib/formato";
import { useMedia } from "@/lib/use-media";
import { cn } from "@/lib/utils";

type Textos = { placeholder: string; hora: string; mesAnterior: string; mesSiguiente: string };

type Props = {
  id: string;
  /** "AAAA-MM-DDTHH:mm" (como un `datetime-local`), o "" si aún no hay. */
  valor: string;
  alCambiar: (valor: string) => void;
  textos: Textos;
  disabled?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

const HORA_POR_DEFECTO = "09:00";
/** De 4:00 a 23:30, cada media hora: las salidas temprano (amaneceres) son comunes. */
const HORAS = Array.from({ length: 40 }, (_, i) => `${String(4 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

function partes(valor: string) {
  const [dia = "", hora = ""] = valor.split("T");
  return { dia, hora: hora.slice(0, 5) };
}

/** Las semanas del mes (lunes primero), con `null` en los huecos antes del día 1. */
function semanasDelMes(anio: number, mes: number): (Date | null)[] {
  const primero = new Date(anio, mes, 1);
  const huecos = (primero.getDay() + 6) % 7;
  const dias = new Date(anio, mes + 1, 0).getDate();
  return [...Array<null>(huecos).fill(null), ...Array.from({ length: dias }, (_, i) => new Date(anio, mes, i + 1))];
}

/**
 * Elegir día y hora sin el calendario del navegador: el botón dice "sábado 12 de diciembre, 9:00 a. m." y abre un
 * calendario del mes con las horas al lado (debajo, en el celular). Elegir el día deja el panel abierto para la hora;
 * elegir la hora lo cierra. Los días pasados no se pueden elegir.
 */
export function ElegirFechaHora({ id, valor, alCambiar, textos, disabled, ...aria }: Props) {
  const idioma = useIdioma();
  const celular = !useMedia("(min-width: 640px)");
  const hoy = useMemo(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }, []);
  const listaHoras = useRef<HTMLDivElement>(null);
  const { dia, hora } = partes(valor);
  const diaElegido = desdeClave(dia);
  const [mes, setMes] = useState(() => {
    const base = diaElegido ?? hoy;
    return { anio: base.getFullYear(), mes: base.getMonth() };
  });

  const loc = locale(idioma);
  const nombreMes = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric" }).format(new Date(mes.anio, mes.mes, 1));
  const diasSemana = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(loc, { weekday: "narrow" }).format(new Date(2024, 0, 1 + i)));
  const diaLargo = new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long" });
  const formatoHora = new Intl.DateTimeFormat(loc, { hour: "numeric", minute: "2-digit" });
  const textoHora = (h: string) => formatoHora.format(new Date(2024, 0, 1, Number(h.slice(0, 2)), Number(h.slice(3, 5))));
  const horas = hora && !HORAS.includes(hora) ? [...HORAS, hora].sort() : HORAS;
  const esMesActual = mes.anio === hoy.getFullYear() && mes.mes === hoy.getMonth();

  const moverMes = (n: number) => setMes((m) => ({ anio: new Date(m.anio, m.mes + n, 1).getFullYear(), mes: new Date(m.anio, m.mes + n, 1).getMonth() }));
  const elegirHora = (h: string, e: MouseEvent<HTMLElement>) => {
    alCambiar(`${dia || claveDia(hoy)}T${h}`);
    e.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
  };

  return (
    <MenuEmergente
      etiqueta={textos.placeholder}
      alineacion="inicio"
      hoja={celular}
      className={cn("max-h-[85dvh] overflow-y-auto", !celular && "w-[34rem] p-3")}
      disparador={(props) => (
        <button
          type="button"
          id={id}
          disabled={disabled}
          {...aria}
          {...props}
          // Al abrir, la lista de horas se mueve hasta la elegida (o las 9:00), para no empezar a las 4 de la mañana.
          onClick={() =>
            requestAnimationFrame(() => {
              const lista = listaHoras.current;
              const objetivo = lista?.querySelector<HTMLElement>(`[data-hora="${hora || HORA_POR_DEFECTO}"]`);
              if (lista && objetivo) lista.scrollTop = objetivo.offsetTop - lista.offsetTop - 8;
            })
          }
          className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-transparent bg-superficie px-3.5 py-2.5 text-left text-base text-tinta transition-colors hover:bg-chicha-100 focus-visible:border-lago-500 focus-visible:outline-2 focus-visible:outline-lago-500/30 aria-invalid:border-error disabled:pointer-events-none disabled:opacity-60 dark:hover:bg-white/10"
        >
          <Icono nombre="fecha" className="size-5 shrink-0 text-tinta-suave" />
          <span className={cn("min-w-0 flex-1 truncate first-letter:uppercase", !diaElegido && "text-tinta-suave")}>
            {diaElegido ? `${diaLargo.format(diaElegido)}${hora ? `, ${textoHora(hora)}` : ""}` : textos.placeholder}
          </span>
          <ChevronDown aria-hidden className="size-5 shrink-0 text-tinta-suave" />
        </button>
      )}
    >
      {celular && <span aria-hidden className="mx-auto mb-2 block h-1 w-10 rounded-full bg-linea" />}
      <div className={cn("flex gap-4", celular ? "flex-col" : "items-start")}>
        <div className="flex-1">
          <div className="mb-2 flex items-center justify-between">
            <p className="pl-2 text-base font-bold first-letter:uppercase">{nombreMes}</p>
            <div className="flex">
              <button type="button" aria-label={textos.mesAnterior} disabled={esMesActual} onClick={() => moverMes(-1)} className="inline-flex size-10 items-center justify-center rounded-full hover:bg-superficie disabled:opacity-30">
                <ChevronLeft aria-hidden className="size-5" />
              </button>
              <button type="button" aria-label={textos.mesSiguiente} onClick={() => moverMes(1)} className="inline-flex size-10 items-center justify-center rounded-full hover:bg-superficie">
                <ChevronRight aria-hidden className="size-5" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 text-center">
            {diasSemana.map((d, i) => (
              <span key={i} aria-hidden className={cn("pb-1 text-xs font-semibold", i >= 5 ? "text-violeta-500 dark:text-inti-400" : "text-tinta-suave")}>
                {d}
              </span>
            ))}
            {semanasDelMes(mes.anio, mes.mes).map((d, i) => {
              if (!d) return <span key={`h${i}`} />;
              const clave = claveDia(d);
              const activo = clave === dia;
              const pasado = d < hoy;
              return (
                <button
                  key={clave}
                  type="button"
                  disabled={pasado}
                  aria-pressed={activo}
                  aria-label={diaLargo.format(d)}
                  onClick={() => alCambiar(`${clave}T${hora || HORA_POR_DEFECTO}`)}
                  className={cn(
                    "mx-auto flex size-10 items-center justify-center rounded-full text-[0.95rem] transition-colors focus-visible:outline-2 focus-visible:outline-lago-500 disabled:opacity-30",
                    activo ? "bg-violeta-500 font-bold text-white dark:bg-inti-400 dark:text-chicha-950" : "hover:bg-superficie",
                    !activo && claveDia(d) === claveDia(hoy) && "font-bold text-violeta-600 dark:text-inti-400",
                  )}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>
        <div className={cn(celular ? "" : "w-36 border-l border-linea pl-3")}>
          <p className="mb-2 pl-1 text-base font-bold">{textos.hora}</p>
          <div ref={listaHoras} className={cn("relative grid gap-1.5 overflow-y-auto overscroll-contain", celular ? "max-h-44 grid-cols-4" : "max-h-[18.5rem] grid-cols-1 pr-1")}>
            {horas.map((h) => {
              const activa = h === hora;
              return (
                <button
                  key={h}
                  type="button"
                  data-hora={h}
                  aria-pressed={activa}
                  onClick={(e) => elegirHora(h, e)}
                  className={cn(
                    "min-h-10 rounded-xl border text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-lago-500",
                    activa ? "border-transparent bg-violeta-500 text-white dark:bg-inti-400 dark:text-chicha-950" : "border-linea hover:border-tinta-suave",
                  )}
                >
                  {textoHora(h)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </MenuEmergente>
  );
}
