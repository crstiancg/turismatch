import type { Metadata } from "next";
import { CabeceraPortada } from "@/features/portada/cabecera-portada";
import { Cierre } from "@/features/portada/cierre";
import { Cintas } from "@/features/portada/cintas";
import { ComoFunciona } from "@/features/portada/como-funciona";
import { Confianza } from "@/features/portada/confianza";
import { GentePortada } from "@/features/portada/gente-portada";
import { ParaAnfitriones } from "@/features/portada/para-anfitriones";
import { PiePortada } from "@/features/portada/pie-portada";
import { Preguntas } from "@/features/portada/preguntas";
import { Presentacion } from "@/features/portada/presentacion";
import { ProximasExperiencias } from "@/features/portada/proximas-experiencias";
import { RegionesPortada } from "@/features/portada/regiones-portada";
import { idiomaActual, obtenerDiccionario } from "@/i18n/diccionarios";

export async function generateMetadata(): Promise<Metadata> {
  const t = await obtenerDiccionario();
  return { title: { absolute: t.portada.meta.titulo }, description: t.portada.meta.descripcion };
}

/**
 * Portada: qué es turismomach, para quien llega por primera vez. Fuera del marco de la app (sin barra ni pestañas).
 * Quien ya la conoce no la ve: el proxy lo lleva directo al inicio (`/inicio`). Ver `lib/portada.ts`.
 * Ritmo de fondos: morado de la marca → cintas → región (cambia de color) → teñido → neutro → teñido → morado →
 * amarillo → neutro → cochinilla → morado oscuro.
 */
export default async function Portada() {
  const t = await obtenerDiccionario();
  const idioma = await idiomaActual();
  const p = t.portada;
  const acciones = { unete: p.presentacion.unete, explorar: p.presentacion.explorar, irAlInicio: p.cabecera.irAlInicio };
  return (
    <div data-portada className="flex min-h-dvh flex-col bg-fondo text-tinta">
      <CabeceraPortada textos={p.cabecera} textosTema={t.nav} />
      <main id="contenido" className="flex flex-1 flex-col">
        <Presentacion textos={p.presentacion} regiones={p.regiones.lista} textosAcciones={acciones} />
        <Cintas textos={p.cintas} />
        <RegionesPortada textos={p.regiones} />
        <ComoFunciona textos={p.comoFunciona} />
        <GentePortada textos={p.gente} />
        <ProximasExperiencias textos={p.experiencias} textosTarjeta={t.ofertas.tarjeta} />
        <Confianza textos={p.confianza} />
        <ParaAnfitriones textos={p.serAnfitrion} credito={p.credito} />
        <Preguntas textos={p.preguntas} />
        <Cierre textos={p.cierre} textosAcciones={acciones} />
      </main>
      <PiePortada idioma={idioma} textos={p.pie} textosTema={t.nav} />
    </div>
  );
}
