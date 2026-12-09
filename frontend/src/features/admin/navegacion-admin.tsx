"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, BadgeCheck, Flag, LayoutDashboard, MapPin, ScrollText, Shapes, Users, type LucideIcon } from "lucide-react";
import { useRuta } from "@/components/app/contexto";
import { Marca } from "@/components/app/marca";
import { Avatar } from "@/components/ui/avatar";
import type { Diccionario } from "@/i18n/diccionarios";
import { interpolar } from "@/lib/formato";
import { useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";
import { useResumenAdmin } from "./use-admin";

type Textos = Diccionario["admin"]["nav"];
type Seccion = { href: string; texto: string; ayuda: string; Icono: LucideIcon; exacto?: boolean; pendientes?: number };

function useSecciones(textos: Textos): Seccion[] {
  const ruta = useRuta();
  const { data: r } = useResumenAdmin();
  return [
    { href: ruta("/admin"), texto: textos.resumen, ayuda: textos.ayudas.resumen, Icono: LayoutDashboard, exacto: true },
    { href: ruta("/admin/verificaciones"), texto: textos.verificaciones, ayuda: textos.ayudas.verificaciones, Icono: BadgeCheck, pendientes: r?.verificacionesPendientes },
    { href: ruta("/admin/reportes"), texto: textos.reportes, ayuda: textos.ayudas.reportes, Icono: Flag, pendientes: r?.reportesPendientes },
    { href: ruta("/admin/lugares"), texto: textos.lugares, ayuda: textos.ayudas.lugares, Icono: MapPin },
    { href: ruta("/admin/categorias"), texto: textos.categorias, ayuda: textos.ayudas.categorias, Icono: Shapes },
    { href: ruta("/admin/usuarios"), texto: textos.usuarios, ayuda: textos.ayudas.usuarios, Icono: Users },
    { href: ruta("/admin/auditoria"), texto: textos.auditoria, ayuda: textos.ayudas.auditoria, Icono: ScrollText },
  ];
}

function Pendientes({ n, textos }: { n?: number; textos: Textos }) {
  if (!n) return null;
  return (
    <span aria-label={interpolar(textos.pendientes, { n })} className="ml-auto min-w-6 rounded-full bg-acento-500 px-2 text-center text-xs leading-6 font-semibold text-white tabular-nums">
      {n}
    </span>
  );
}

function EtiquetaAdmin({ texto }: { texto: string }) {
  return <span className="rounded-md bg-tinta px-1.5 py-0.5 text-[0.7rem] font-semibold text-fondo">{texto}</span>;
}

/** Barra lateral del panel: es otra aplicación, con su propia marca, sus secciones y la salida a la app. */
export function BarraAdmin({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const camino = usePathname();
  const cuenta = useSesion((s) => s.cuenta);
  const secciones = useSecciones(textos);
  const activo = (s: Seccion) => (s.exacto ? camino === s.href : camino.startsWith(s.href));

  return (
    <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-r border-linea bg-superficie px-4 py-6 lg:flex">
      <Link href={ruta("/admin")} className="mb-8 flex items-center gap-2 px-2">
        <Marca />
        <EtiquetaAdmin texto={textos.etiquetaCorta} />
      </Link>
      <nav aria-label={textos.etiqueta} className="flex-1">
        <ul className="flex flex-col gap-0.5">
          {secciones.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                aria-current={activo(s) ? "page" : undefined}
                className={cn("flex items-start gap-3 rounded-xl px-3 py-2.5", activo(s) ? "bg-fondo shadow-[0_0_0_1px_var(--linea)]" : "hover:bg-fondo/60")}
              >
                <s.Icono aria-hidden className={cn("mt-0.5 size-5 shrink-0", activo(s) ? "text-lago-500 dark:text-lago-400" : "text-tinta-suave")} />
                <span className="min-w-0 flex-1">
                  <span className={cn("flex items-center gap-2 text-sm", activo(s) ? "font-semibold" : "font-medium")}>
                    {s.texto}
                    <Pendientes n={s.pendientes} textos={textos} />
                  </span>
                  <span className="block text-xs text-pretty text-tinta-suave">{s.ayuda}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex flex-col gap-3 border-t border-linea pt-4">
        {cuenta && (
          <div className="flex items-center gap-3 px-2">
            <Avatar nombre={cuenta.nombre} fotoUrl={cuenta.fotoUrl} tamano="sm" />
            <span className="min-w-0 truncate text-sm font-medium">{cuenta.nombre}</span>
          </div>
        )}
        <Link href={ruta("/inicio")} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-tinta-suave hover:bg-fondo/60 hover:text-tinta">
          <ArrowLeft aria-hidden className="size-4" />
          {textos.volver}
        </Link>
      </div>
    </aside>
  );
}

/** En el celular: marca y salida arriba, y las secciones como pestañas deslizables. */
export function CabeceraAdmin({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const camino = usePathname();
  const secciones = useSecciones(textos);
  const activo = (s: Seccion) => (s.exacto ? camino === s.href : camino.startsWith(s.href));
  return (
    <header className="sticky top-0 z-40 border-b border-linea bg-fondo/90 backdrop-blur-xl lg:hidden">
      <div className="flex h-14 items-center gap-2 px-4">
        <Link href={ruta("/admin")} className="mr-auto flex items-center gap-2">
          <Marca />
          <EtiquetaAdmin texto={textos.etiquetaCorta} />
        </Link>
        <Link href={ruta("/inicio")} className="flex items-center gap-1.5 text-sm text-tinta-suave">
          <ArrowLeft aria-hidden className="size-4" />
          {textos.volverCorto}
        </Link>
      </div>
      <nav aria-label={textos.etiqueta} className="overflow-x-auto px-4 pb-2">
        <ul className="flex gap-1">
          {secciones.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                aria-current={activo(s) ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-9 items-center gap-2 rounded-full px-3.5 text-sm whitespace-nowrap",
                  activo(s) ? "bg-tinta font-medium text-fondo" : "text-tinta-suave hover:bg-superficie hover:text-tinta",
                )}
              >
                <s.Icono aria-hidden className="size-4" />
                {s.texto}
                <Pendientes n={s.pendientes} textos={textos} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
