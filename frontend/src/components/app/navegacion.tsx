"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BotonVolver } from "@/components/app/boton-volver";
import { useRuta } from "@/components/app/contexto";
import { Marca } from "@/components/app/marca";
import { Avatar } from "@/components/ui/avatar";
import { botonVariantes } from "@/components/ui/boton";
import { Icono, type NombreIcono } from "@/components/ui/iconos";
import { EnlaceMenu, MenuEmergente } from "@/components/ui/menu-emergente";
import { useAvisosNoLeidos } from "@/features/avisos/use-avisos";
import { useMensajesNoLeidos } from "@/features/chat/use-no-leidos";
import type { Diccionario } from "@/i18n/diccionarios";
import { CHAT_ACTIVO } from "@/lib/funciones";
import { tienePermiso, tieneRol, useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";
import { destinoDeVuelta } from "@/lib/vuelta";

type Textos = Diccionario["nav"];

function useActivo() {
  const camino = usePathname();
  // "/es/lugares/uros" está dentro de "/es/lugares"; el inicio solo cuenta si es exacto.
  return (href: string, exacto = false) => (exacto ? camino === href : camino === href || camino.startsWith(`${href}/`));
}

function Contador({ n, etiqueta, className }: { n: number | undefined; etiqueta: string; className?: string }) {
  if (!n) return null;
  return (
    <span aria-label={etiqueta} className={cn("min-w-5 rounded-full bg-acento-500 px-1.5 text-center text-[0.7rem] leading-5 font-semibold text-white tabular-nums ring-2 ring-fondo", className)}>
      {n > 99 ? "99+" : n}
    </span>
  );
}

type Item = { href: string; texto: string; icono: NombreIcono; exacto?: boolean; contador?: number; ver: boolean };

/** Lo que muestra la navegación según quién mira. La misma lista sirve a la barra lateral y al celular. */
function useItems(textos: Textos) {
  const ruta = useRuta();
  const { estado, cuenta } = useSesion();
  const { data: avisos } = useAvisosNoLeidos();
  const { data: mensajes } = useMensajesNoLeidos();
  const autenticado = estado === "autenticado";
  const esAnfitrion = tieneRol(cuenta, "ANFITRION");
  // El anfitrión elige qué crear en un menú; los demás van a "Ser anfitrión".
  const crear = ruta("/anfitrion");
  const items: Item[] = [
    { href: ruta("/inicio"), texto: textos.inicio, icono: "inicio", exacto: true, ver: true },
    { href: ruta("/ofertas"), texto: textos.explorar, icono: "explorar", ver: true },
    { href: ruta("/anfitriones"), texto: textos.anfitriones, icono: "grupo", ver: true },
    { href: ruta("/lugares"), texto: textos.lugares, icono: "lugares", ver: true },
    { href: ruta("/mensajes"), texto: textos.mensajes, icono: "mensajes", contador: mensajes, ver: CHAT_ACTIVO && autenticado && tienePermiso(cuenta, "chat:usar") },
    { href: ruta("/avisos"), texto: textos.avisos, icono: "avisos", contador: avisos, ver: autenticado },
    { href: ruta("/planes"), texto: textos.planes, icono: "planes", ver: autenticado },
    { href: ruta("/anfitrion"), texto: esAnfitrion ? textos.anfitrion : textos.serAnfitrion, icono: "anfitrion", exacto: true, ver: autenticado },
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
        "group relative flex min-h-12 items-center gap-4 rounded-2xl px-3 text-[0.95rem] text-tinta-suave transition-colors duration-200 hover:bg-chicha-100 hover:text-tinta focus-visible:outline-2 focus-visible:outline-lago-500 dark:hover:bg-white/5",
        // Lo activo: texto pleno, ícono relleno y una marca de color en el borde (violeta en claro, el amarillo del sol en oscuro).
        activo && "font-semibold text-tinta before:absolute before:top-1/2 before:-left-3 before:h-7 before:w-1.5 before:-translate-y-1/2 before:rounded-r-full before:bg-violeta-500 dark:before:bg-inti-400",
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
  const { items, cuenta, estado, esAdmin, esAnfitrion } = useItems(textos);
  const enAjustes = activo(ruta("/perfil/ajustes"));

  return (
    <aside className="sticky top-0 hidden h-dvh w-[4.75rem] shrink-0 flex-col border-r border-linea bg-fondo px-3 py-6 lg:flex xl:w-64">
      <Link href={ruta("/inicio")} className="mb-8 flex h-10 items-center px-2.5" aria-label="turismomach">
        <Marca compacta className="xl:hidden" />
        <Marca className="hidden xl:inline-flex" />
      </Link>
      <nav aria-label={textos.menuPrincipal} className="flex flex-1 flex-col gap-1">
        {/* Con el chat apagado, los avisos viven en la columna de la derecha (`AvisosAcoplados`): no se repiten aquí. */}
        {items.filter((i) => CHAT_ACTIVO || i.icono !== "avisos").map((i) => {
          const esActivo = activo(i.href, i.exacto);
          return (
            <EnlaceLateral key={i.href} href={i.href} activo={esActivo} etiqueta={i.texto}>
              <span className="relative">
                <Icono nombre={i.icono} activo={esActivo} className="transition-transform duration-300 ease-resorte group-hover:scale-110" />
                <Contador n={i.contador} etiqueta={textos.sinLeer} className="absolute -top-2 -right-2.5 xl:hidden" />
              </span>
              <span className="hidden flex-1 xl:inline">{i.texto}</span>
              <Contador n={i.contador} etiqueta={textos.sinLeer} className="hidden xl:inline-block" />
            </EnlaceLateral>
          );
        })}
        {esAnfitrion && (
          // Crear es la acción principal del anfitrión: una píldora amarilla, como "Únete" en la portada.
          <MenuEmergente
            etiqueta={textos.queCrear}
            alineacion="lado"
            className="w-80"
            disparador={(props) => (
              <button
                type="button"
                {...props}
                aria-label={textos.crear}
                title={textos.crear}
                className="group mt-4 flex min-h-12 items-center justify-center gap-3 rounded-2xl bg-inti-500 px-3 text-[0.95rem] font-semibold text-chicha-950 shadow-[0_4px_0_rgb(22_9_38/0.18)] transition-transform duration-200 ease-resorte hover:scale-[1.02] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500 xl:justify-start"
              >
                <Icono nombre="crear" className="transition-transform duration-300 ease-resorte group-hover:rotate-90" />
                <span aria-hidden className="hidden xl:inline">
                  {textos.crear}
                </span>
              </button>
            )}
          >
            <OpcionesCrear textos={textos} />
          </MenuEmergente>
        )}
      </nav>

      <div className="flex flex-col gap-1 border-t border-linea pt-4">
        {/* Configuración (con el tema claro u oscuro) va aquí abajo, junto a tu perfil, como en Instagram. */}
        {estado === "autenticado" && (
          <EnlaceLateral href={ruta("/perfil/ajustes")} activo={enAjustes} etiqueta={textos.ajustes}>
            <Icono nombre="ajustes" activo={enAjustes} className="transition-transform duration-300 ease-resorte group-hover:scale-110" />
            <span className="hidden xl:inline">{textos.ajustes}</span>
          </EnlaceLateral>
        )}
        {esAdmin && (
          <EnlaceLateral href={ruta("/admin")} activo={false} etiqueta={textos.panelAdmin}>
            <Icono nombre="admin" className="transition-transform duration-300 ease-resorte group-hover:scale-110" />
            <span className="hidden xl:inline">{textos.panelAdmin}</span>
          </EnlaceLateral>
        )}
        {estado === "autenticado" && cuenta ? (
          <EnlaceLateral href={ruta("/perfil")} activo={activo(ruta("/perfil")) && !enAjustes} etiqueta={textos.perfil}>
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
                <Icono nombre="perfil" />
              </EnlaceLateral>
            </div>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

/** Lo que crea un anfitrión: fotos para su perfil o una experiencia con fecha y cupos. */
function OpcionesCrear({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const opciones = [
    { href: ruta("/anfitrion/publicaciones/nueva"), titulo: textos.crearPublicacion, ayuda: textos.crearPublicacionAyuda, icono: <Icono nombre="nuevaFoto" className="size-5" /> },
    { href: ruta("/anfitrion/ofertas/nueva"), titulo: textos.crearExperiencia, ayuda: textos.crearExperienciaAyuda, icono: <Icono nombre="nuevaSalida" className="size-5" /> },
  ];
  return (
    <>
      <p className="px-3 pt-2 pb-1.5 text-sm font-semibold text-tinta-suave">{textos.queCrear}</p>
      {opciones.map((o) => (
        <EnlaceMenu key={o.href} href={o.href} className="py-2.5">
          <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-linea text-tinta">
            {o.icono}
          </span>
          <span className="flex min-w-0 flex-col leading-snug">
            <span className="font-semibold">{o.titulo}</span>
            <span className="text-sm text-tinta-suave">{o.ayuda}</span>
          </span>
        </EnlaceMenu>
      ))}
    </>
  );
}

function BotonIcono({ href, etiqueta, contador, contadorEtiqueta, children }: { href: string; etiqueta: string; contador?: number; contadorEtiqueta: string; children: ReactNode }) {
  return (
    <Link href={href} aria-label={etiqueta} className="relative inline-flex size-11 items-center justify-center rounded-full text-tinta transition-transform duration-200 ease-resorte hover:bg-superficie active:scale-90">
      {children}
      <Contador n={contador} etiqueta={contadorEtiqueta} className="absolute top-0.5 right-0" />
    </Link>
  );
}

/**
 * Celular: marca a la izquierda y, a la derecha, buscar, avisos y mensajes. En las páginas internas (un lugar, una
 * salida, un perfil, las del panel), la flecha para volver va antes de la marca, como en Instagram.
 */
export function CabeceraMovil({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const camino = usePathname();
  const vuelta = destinoDeVuelta(camino);
  const { estado, cuenta, avisos, mensajes, esAdmin } = useItems(textos);
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-1 border-b border-linea bg-fondo/90 px-4 backdrop-blur-xl lg:hidden">
      {vuelta && <BotonVolver respaldo={vuelta} etiqueta={textos.volver} className="-ml-2.5" />}
      <Link href={ruta("/inicio")} className="mr-auto" aria-label="turismomach">
        <Marca />
      </Link>
      {/* En tu perfil, la configuración arriba a la derecha (como el ☰ de Instagram). */}
      {estado === "autenticado" && camino === ruta("/perfil") && (
        <BotonIcono href={ruta("/perfil/ajustes")} etiqueta={textos.ajustes} contadorEtiqueta={textos.sinLeer}>
          <Icono nombre="ajustes" />
        </BotonIcono>
      )}
      <BotonIcono href={ruta("/ofertas")} etiqueta={textos.explorar} contadorEtiqueta={textos.sinLeer}>
        <Icono nombre="buscar" />
      </BotonIcono>
      {estado === "autenticado" && (
        <BotonIcono href={ruta("/avisos")} etiqueta={textos.avisos} contador={avisos} contadorEtiqueta={textos.sinLeer}>
          <Icono nombre="avisos" />
        </BotonIcono>
      )}
      {CHAT_ACTIVO && estado === "autenticado" && tienePermiso(cuenta, "chat:usar") && (
        <BotonIcono href={ruta("/mensajes")} etiqueta={textos.mensajes} contador={mensajes} contadorEtiqueta={textos.sinLeer}>
          <Icono nombre="mensajes" />
        </BotonIcono>
      )}
      {esAdmin && (
        <BotonIcono href={ruta("/admin")} etiqueta={textos.panelAdmin} contadorEtiqueta={textos.sinLeer}>
          <Icono nombre="admin" />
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

/** Escritorio: en las páginas internas, "← Volver" arriba del contenido (la barra lateral no lleva de vuelta). */
export function VolverEscritorio({ textos }: { textos: Textos }) {
  const vuelta = destinoDeVuelta(usePathname());
  if (!vuelta) return null;
  return (
    <div className="hidden lg:block">
      <div className="mx-auto w-full max-w-6xl px-6 pt-5">
        <BotonVolver respaldo={vuelta} etiqueta={textos.volver} conTexto className="-ml-3" />
      </div>
    </div>
  );
}

/** Cinco pestañas fijas abajo, solo en el celular (patrón conocido: nadie necesita tutorial). */
export function PestanasMovil({ textos }: { textos: Textos }) {
  const ruta = useRuta();
  const activo = useActivo();
  const { estado, cuenta, crear, esAnfitrion } = useItems(textos);
  const pestanas: { href: string; texto: string; icono: NombreIcono; exacto?: boolean }[] = [
    { href: ruta("/inicio"), texto: textos.inicio, icono: "inicio", exacto: true },
    { href: ruta("/lugares"), texto: textos.lugares, icono: "lugares" },
    { href: crear, texto: textos.crear, icono: "crear" },
    { href: ruta("/planes"), texto: textos.planes, icono: "planes" },
    { href: estado === "autenticado" ? ruta("/perfil") : ruta("/ingresar"), texto: textos.perfil, icono: "perfil" },
  ];

  return (
    <nav aria-label={textos.menuPrincipal} className="fixed inset-x-0 bottom-0 z-40 border-t border-linea bg-fondo/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 lg:hidden">
      <ul className="grid grid-cols-5">
        {pestanas.map(({ href, texto, icono, exacto }) => {
          const esActivo = activo(href, exacto);
          const esPerfil = icono === "perfil" && estado === "autenticado" && cuenta;
          const clase = cn(
            "flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-[0.7rem] text-tinta-suave transition-transform duration-200 ease-resorte active:scale-90",
            esActivo && "font-semibold text-tinta",
          );
          const contenido = (
            <>
              {esPerfil ? (
                <Avatar nombre={cuenta.nombre} fotoUrl={cuenta.fotoUrl} tamano="xs" className={cn(esActivo && "ring-2 ring-tinta ring-offset-1 ring-offset-fondo")} />
              ) : icono === "crear" ? (
                // Crear, al centro: el único botón de color de la barra, en el amarillo de la marca.
                <span className="-my-1 inline-flex h-8 w-11 items-center justify-center rounded-xl bg-inti-500 text-chicha-950">
                  <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round">
                    <path d="M12 5.5v13M5.5 12h13" />
                  </svg>
                </span>
              ) : (
                <Icono nombre={icono} activo={esActivo} />
              )}
              <span className={cn(icono === "crear" && "sr-only")}>{texto}</span>
            </>
          );
          return (
            <li key={texto}>
              {icono === "crear" && esAnfitrion ? (
                // El anfitrión elige qué crear en una hoja que sube desde abajo.
                <MenuEmergente
                  etiqueta={textos.queCrear}
                  hoja
                  disparador={(props) => (
                    <button type="button" {...props} className={clase}>
                      {contenido}
                    </button>
                  )}
                >
                  <OpcionesCrear textos={textos} />
                </MenuEmergente>
              ) : (
                <Link href={href} aria-current={esActivo ? "page" : undefined} className={clase}>
                  {contenido}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
