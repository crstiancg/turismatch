"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Compass, House, MapPin, MessageCircle, PlusCircle, Search, ShieldCheck, Ticket, UserRound, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useRuta } from "@/components/app/contexto";
import { Marca } from "@/components/app/marca";
import { Avatar } from "@/components/ui/avatar";
import { botonVariantes } from "@/components/ui/boton";
import { useAvisosNoLeidos } from "@/features/avisos/use-avisos";
import { useMensajesNoLeidos } from "@/features/chat/use-no-leidos";
import type { Diccionario } from "@/i18n/diccionarios";
import { tienePermiso, tieneRol, useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";

type Textos = Diccionario["nav"];

function useActivo() {
  const camino = usePathname();
  // "/es/lugares/uros" está dentro de "/es/lugares"; el inicio solo cuenta si es exacto.
  return (href: string, exacto = false) => (exacto ? camino === href : camino === href || camino.startsWith(`${href}/`));
}

function Contador({ n, etiqueta, className }: { n: number | undefined; etiqueta: string; className?: string }) {
  if (!n) return null;
  return (
    <span aria-label={etiqueta} className={cn("min-w-5 rounded-full bg-acento-500 px-1.5 text-center text-[0.7rem] leading-5 font-semibold text-white tabular-nums", className)}>
      {n > 99 ? "99+" : n}
    </span>
  );
}

type Item = { href: string; texto: string; Icono: LucideIcon; exacto?: boolean; contador?: number; ver: boolean };

/** Lo que muestra la navegación según quién mira. La misma lista sirve a la barra lateral y al celular. */
function useItems(textos: Textos) {
  const ruta = useRuta();
  const { estado, cuenta } = useSesion();
  const { data: avisos } = useAvisosNoLeidos();
  const { data: mensajes } = useMensajesNoLeidos();
  const autenticado = estado === "autenticado";
  const esAnfitrion = tieneRol(cuenta, "ANFITRION");
  const crear = esAnfitrion ? ruta("/anfitrion/ofertas/nueva") : ruta("/anfitrion");
  const items: Item[] = [
    { href: ruta(""), texto: textos.inicio, Icono: House, exacto: true, ver: true },
    { href: ruta("/ofertas"), texto: textos.explorar, Icono: Compass, ver: true },
    { href: ruta("/lugares"), texto: textos.lugares, Icono: MapPin, ver: true },
    { href: ruta("/mensajes"), texto: textos.mensajes, Icono: MessageCircle, contador: mensajes, ver: autenticado && tienePermiso(cuenta, "chat:usar") },
    { href: ruta("/avisos"), texto: textos.avisos, Icono: Bell, contador: avisos, ver: autenticado },
    { href: ruta("/planes"), texto: textos.planes, Icono: Ticket, ver: autenticado },
    { href: ruta("/anfitrion"), texto: esAnfitrion ? textos.anfitrion : textos.serAnfitrion, Icono: UserRound, exacto: true, ver: autenticado },
  ];
  return { items: items.filter((i) => i.ver), crear, cuenta, estado, avisos, mensajes, esAdmin: tieneRol(cuenta, "ADMIN"), esAnfitrion };
}

function EnlaceLateral({ href, activo, etiqueta, children }: { href: string; activo: boolean; etiqueta: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      title={etiqueta}
      className={cn(
        "group flex min-h-12 items-center gap-4 rounded-xl px-3 text-[0.95rem] text-tinta transition-colors hover:bg-superficie focus-visible:outline-2 focus-visible:outline-lago-500",
        activo && "font-semibold",
      )}
    >
      {children}
    </Link>
  );
}

/**
 * Escritorio: barra lateral fija a la izquierda, como en las redes sociales en la web.
 * Entre 1024 y 1280 px queda angosta (solo íconos); desde 1280 px muestra los nombres.
 */
export function BarraLateral({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const activo = useActivo();
  const { items, crear, cuenta, estado, esAdmin, esAnfitrion } = useItems(textos);

  return (
    <aside className="sticky top-0 hidden h-dvh w-[4.75rem] shrink-0 flex-col border-r border-linea px-3 py-6 lg:flex xl:w-64">
      <Link href={ruta("")} className="mb-8 flex h-10 items-center px-2.5" aria-label="turismomach">
        <Marca compacta className="xl:hidden" />
        <Marca className="hidden xl:inline-flex" />
      </Link>
      <nav aria-label={textos.menuPrincipal} className="flex flex-1 flex-col gap-1">
        {items.map((i) => {
          const esActivo = activo(i.href, i.exacto);
          return (
            <EnlaceLateral key={i.href} href={i.href} activo={esActivo} etiqueta={i.texto}>
              <span className="relative">
                <i.Icono aria-hidden className="size-6" strokeWidth={esActivo ? 2.4 : 1.7} />
                <Contador n={i.contador} etiqueta={textos.sinLeer} className="absolute -top-2 -right-2.5 xl:hidden" />
              </span>
              <span className="hidden flex-1 xl:inline">{i.texto}</span>
              <Contador n={i.contador} etiqueta={textos.sinLeer} className="hidden xl:inline-block" />
            </EnlaceLateral>
          );
        })}
        {esAnfitrion && (
          <EnlaceLateral href={crear} activo={activo(crear, true)} etiqueta={textos.crear}>
            <PlusCircle aria-hidden className="size-6" strokeWidth={1.7} />
            <span className="hidden xl:inline">{textos.crear}</span>
          </EnlaceLateral>
        )}
      </nav>

      <div className="flex flex-col gap-1 border-t border-linea pt-4">
        {esAdmin && (
          <EnlaceLateral href={ruta("/admin")} activo={false} etiqueta={textos.panelAdmin}>
            <ShieldCheck aria-hidden className="size-6" strokeWidth={1.7} />
            <span className="hidden xl:inline">{textos.panelAdmin}</span>
          </EnlaceLateral>
        )}
        {estado === "autenticado" && cuenta ? (
          <EnlaceLateral href={ruta("/perfil")} activo={activo(ruta("/perfil"))} etiqueta={textos.perfil}>
            <Avatar nombre={cuenta.nombre} fotoUrl={cuenta.fotoUrl} tamano="xs" />
            <span className="hidden min-w-0 truncate xl:inline">{cuenta.nombre}</span>
          </EnlaceLateral>
        ) : estado === "anonimo" ? (
          <div className="flex flex-col gap-2">
            <Link href={ruta("/registro")} className={cn(botonVariantes({ variante: "tinta" }), "hidden xl:inline-flex")}>
              {textos.registrarse}
            </Link>
            <Link href={ruta("/ingresar")} className={cn(botonVariantes({ variante: "secundario" }), "hidden xl:inline-flex")}>
              {textos.ingresar}
            </Link>
            <div className="xl:hidden">
              <EnlaceLateral href={ruta("/ingresar")} activo={false} etiqueta={textos.ingresar}>
                <UserRound aria-hidden className="size-6" strokeWidth={1.7} />
              </EnlaceLateral>
            </div>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

function BotonIcono({ href, etiqueta, contador, contadorEtiqueta, children }: { href: string; etiqueta: string; contador?: number; contadorEtiqueta: string; children: ReactNode }) {
  return (
    <Link href={href} aria-label={etiqueta} className="relative inline-flex size-11 items-center justify-center rounded-full text-tinta hover:bg-superficie">
      {children}
      <Contador n={contador} etiqueta={contadorEtiqueta} className="absolute top-0.5 right-0" />
    </Link>
  );
}

/** Celular: marca a la izquierda y, a la derecha, buscar, avisos y mensajes. */
export function CabeceraMovil({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const { estado, cuenta, avisos, mensajes, esAdmin } = useItems(textos);
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-1 border-b border-linea bg-fondo/90 px-4 backdrop-blur-xl lg:hidden">
      <Link href={ruta("")} className="mr-auto" aria-label="turismomach">
        <Marca />
      </Link>
      <BotonIcono href={ruta("/ofertas")} etiqueta={textos.explorar} contadorEtiqueta={textos.sinLeer}>
        <Search aria-hidden className="size-6" strokeWidth={1.7} />
      </BotonIcono>
      {estado === "autenticado" && (
        <BotonIcono href={ruta("/avisos")} etiqueta={textos.avisos} contador={avisos} contadorEtiqueta={textos.sinLeer}>
          <Bell aria-hidden className="size-6" strokeWidth={1.7} />
        </BotonIcono>
      )}
      {estado === "autenticado" && tienePermiso(cuenta, "chat:usar") && (
        <BotonIcono href={ruta("/mensajes")} etiqueta={textos.mensajes} contador={mensajes} contadorEtiqueta={textos.sinLeer}>
          <MessageCircle aria-hidden className="size-6" strokeWidth={1.7} />
        </BotonIcono>
      )}
      {esAdmin && (
        <BotonIcono href={ruta("/admin")} etiqueta={textos.panelAdmin} contadorEtiqueta={textos.sinLeer}>
          <ShieldCheck aria-hidden className="size-6" strokeWidth={1.7} />
        </BotonIcono>
      )}
      {estado === "anonimo" && (
        <Link href={ruta("/ingresar")} className={cn(botonVariantes({ variante: "tinta", tamano: "sm" }), "ml-1")}>
          {textos.ingresar}
        </Link>
      )}
    </header>
  );
}

/** Cinco pestañas fijas abajo, solo en el celular (patrón conocido: nadie necesita tutorial). */
export function PestanasMovil({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const activo = useActivo();
  const { estado, cuenta, crear } = useItems(textos);
  const pestanas = [
    { href: ruta(""), texto: textos.inicio, Icono: House, exacto: true },
    { href: ruta("/lugares"), texto: textos.lugares, Icono: MapPin },
    { href: crear, texto: textos.crear, Icono: PlusCircle },
    { href: ruta("/planes"), texto: textos.planes, Icono: Ticket },
    { href: estado === "autenticado" ? ruta("/perfil") : ruta("/ingresar"), texto: textos.perfil, Icono: UserRound },
  ];

  return (
    <nav aria-label={textos.menuPrincipal} className="fixed inset-x-0 bottom-0 z-40 border-t border-linea bg-fondo/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
      <ul className="grid grid-cols-5">
        {pestanas.map(({ href, texto, Icono, exacto }) => {
          const esActivo = activo(href, exacto);
          const esPerfil = Icono === UserRound && estado === "autenticado" && cuenta;
          return (
            <li key={texto}>
              <Link
                href={href}
                aria-current={esActivo ? "page" : undefined}
                className={cn("flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.7rem] text-tinta-suave", esActivo && "font-semibold text-tinta")}
              >
                {esPerfil ? (
                  <Avatar nombre={cuenta.nombre} fotoUrl={cuenta.fotoUrl} tamano="xs" className={cn(esActivo && "ring-2 ring-tinta ring-offset-1 ring-offset-fondo")} />
                ) : (
                  <Icono aria-hidden className="size-6" strokeWidth={esActivo ? 2.4 : 1.7} />
                )}
                {texto}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
