"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { ChevronDown, ChevronRight, KeyRound, LogOut, Mail, PencilLine, Sparkles } from "lucide-react";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { Protegido } from "@/components/app/protegido";
import { ElegirTema } from "@/components/app/selector-tema";
import { Avatar } from "@/components/ui/avatar";
import { Boton } from "@/components/ui/boton";
import { Campo, ariaCampo } from "@/components/ui/campo";
import { EntradaContrasena } from "@/components/ui/entrada-contrasena";
import { Icono } from "@/components/ui/iconos";
import { IDIOMAS } from "@/i18n/config";
import type { Diccionario } from "@/i18n/diccionarios";
import { mostrarErrorDeEnvio } from "@/lib/formularios";
import { olvidarQueConoce } from "@/lib/portada";
import { tieneRol, useSesion } from "@/lib/sesion/almacen";
import { cn } from "@/lib/utils";
import { esquemaCambiarPassword } from "../esquemas";
import { useSalir } from "../use-acceso";
import { useCambiarPassword } from "../use-perfil";

type Textos = Diccionario["perfil"];
type Validacion = Diccionario["acceso"]["validacion"];
type TextosTema = Pick<Diccionario["nav"], "tema" | "temaSistema" | "temaClaro" | "temaOscuro">;

const FILA = "flex min-h-16 w-full items-center gap-4 rounded-2xl px-3 py-3 text-left transition-colors hover:bg-superficie focus-visible:outline-2 focus-visible:outline-lago-500";

/** Un grupo de la configuración: un título corto y sus filas o controles. */
function Grupo({ id, titulo, ayuda, children }: { id: string; titulo: string; ayuda?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <div className="px-3">
        <h2 id={id} className="text-lg font-bold tracking-tight">
          {titulo}
        </h2>
        {ayuda && (
          <p id={`${id}-ayuda`} className="text-sm text-tinta-suave">
            {ayuda}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}

/** El ícono de una fila, en su pastilla de color. */
function IconoFila({ children, className }: { children: ReactNode; className: string }) {
  return (
    <span aria-hidden className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5", className)}>
      {children}
    </span>
  );
}

function TextoFila({ titulo, detalle }: { titulo: string; detalle?: string }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="font-semibold">{titulo}</span>
      {detalle && <span className="truncate text-sm text-tinta-suave">{detalle}</span>}
    </span>
  );
}

function FilaEnlace({ href, icono, titulo, detalle }: { href: string; icono: ReactNode; titulo: string; detalle?: string }) {
  return (
    <li>
      <Link href={href} className={FILA}>
        {icono}
        <TextoFila titulo={titulo} detalle={detalle} />
        <ChevronRight aria-hidden className="size-5 shrink-0 text-tinta-suave" />
      </Link>
    </li>
  );
}

function CambiarPassword({ textos, validacion }: { textos: Textos; validacion: Validacion }) {
  const comun = useComun();
  const cambiar = useCambiarPassword();
  const form = useForm<z.infer<ReturnType<typeof esquemaCambiarPassword>>>({ resolver: zodResolver(esquemaCambiarPassword(validacion)) });
  const { errors } = form.formState;
  const enviar = form.handleSubmit((v) =>
    cambiar.mutate(v, {
      onSuccess: () => {
        toast.success(textos.passwordCambiada);
        form.reset({ actual: "", nueva: "" });
      },
      onError: (e) => mostrarErrorDeEnvio(e, form.setError, ["actual", "nueva"], comun.errorGenerico),
    }),
  );
  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <Campo id="actual" etiqueta={textos.passwordActual} error={errors.actual?.message}>
        <EntradaContrasena etiquetas={comun.contrasena} autoComplete="current-password" {...ariaCampo("actual", errors.actual?.message)} {...form.register("actual")} />
      </Campo>
      <Campo id="nueva" etiqueta={textos.passwordNueva} error={errors.nueva?.message} ayuda={textos.passwordAyuda}>
        <EntradaContrasena etiquetas={comun.contrasena} autoComplete="new-password" {...ariaCampo("nueva", errors.nueva?.message)} {...form.register("nueva")} />
      </Campo>
      <Boton type="submit" variante="tinta" className="self-start" cargando={cambiar.isPending}>
        {textos.cambiarPassword}
      </Boton>
    </form>
  );
}

/** "Cambiar contraseña" se despliega ahí mismo: la mayoría nunca lo abre, así que no ocupa la página. */
function FilaPassword({ textos, validacion }: { textos: Textos; validacion: Validacion }) {
  const [abierta, setAbierta] = useState(false);
  const panel = useId();
  return (
    <li>
      <button type="button" aria-expanded={abierta} aria-controls={panel} onClick={() => setAbierta((a) => !a)} className={FILA}>
        <IconoFila className="bg-chicha-100 text-chicha-700 dark:bg-chicha-900 dark:text-chicha-200">
          <KeyRound />
        </IconoFila>
        <TextoFila titulo={textos.seguridadFila} detalle={textos.seguridadAyuda} />
        <ChevronDown aria-hidden className={cn("size-5 shrink-0 text-tinta-suave transition-transform duration-300 ease-resorte", abierta && "rotate-180")} />
      </button>
      <div id={panel} hidden={!abierta} className="px-3 pt-2 pb-4 sm:pl-[4.25rem]">
        <CambiarPassword textos={textos} validacion={validacion} />
      </div>
    </li>
  );
}

function Contenido({ textos: t, textosTema, validacion }: { textos: Textos; textosTema: TextosTema; validacion: Validacion }) {
  const ruta = useRuta();
  const idioma = useIdioma();
  const cuenta = useSesion((s) => s.cuenta);
  const salir = useSalir();
  if (!cuenta) return null;
  const esAnfitrion = tieneRol(cuenta, "ANFITRION");
  const gustos = `${ruta("/bienvenida")}?volver=${encodeURIComponent(ruta("/perfil/ajustes"))}`;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-10 pb-10">
      {/* Quién eres, arriba: como la cabecera de la configuración de Instagram. */}
      <header className="flex items-center gap-4 px-3">
        <Avatar nombre={cuenta.nombre} fotoUrl={cuenta.fotoUrl} tamano="ml" className="ring-3 ring-inti-500 ring-offset-2 ring-offset-fondo" />
        <div className="flex min-w-0 flex-col">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.ajustesTitulo}</h1>
          <p className="truncate text-tinta-suave">{cuenta.nombre}</p>
        </div>
      </header>

      <Grupo id="ajustes-apariencia" titulo={t.apariencia} ayuda={t.aparienciaAyuda}>
        <div className="px-3">
          <ElegirTema textos={textosTema} descritoPor="ajustes-apariencia-ayuda" />
        </div>
      </Grupo>

      <Grupo id="ajustes-idioma" titulo={t.idioma}>
        <ul className="flex flex-wrap gap-2 px-3">
          {IDIOMAS.map((i) => (
            <li key={i}>
              <Link
                href={`/${i}/perfil/ajustes`}
                hrefLang={i}
                lang={i}
                aria-current={i === idioma ? "true" : undefined}
                className={cn(
                  "inline-flex h-11 items-center rounded-full px-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500",
                  i === idioma ? "bg-tinta text-fondo" : "border border-linea hover:bg-superficie",
                )}
              >
                {t.nombresIdioma[i]}
              </Link>
            </li>
          ))}
        </ul>
      </Grupo>

      <Grupo id="ajustes-cuenta" titulo={t.tuCuenta}>
        <ul className="flex flex-col">
          <FilaEnlace
            href={ruta("/perfil/editar")}
            titulo={t.editar}
            detalle={t.editarAyuda}
            icono={
              <IconoFila className="bg-lago-100 text-lago-700 dark:bg-lago-500/20 dark:text-lago-400">
                <PencilLine />
              </IconoFila>
            }
          />
          <FilaEnlace
            href={gustos}
            titulo={t.cambiarGustos}
            detalle={t.gustosFilaAyuda}
            icono={
              <IconoFila className="bg-inti-500/20 text-inti-600 dark:text-inti-400">
                <Sparkles />
              </IconoFila>
            }
          />
          <li className="flex min-h-16 items-center gap-4 px-3 py-3">
            <IconoFila className="bg-superficie text-tinta-suave">
              <Mail />
            </IconoFila>
            <TextoFila titulo={t.correo} detalle={cuenta.email} />
          </li>
          <FilaPassword textos={t} validacion={validacion} />
        </ul>
      </Grupo>

      <Grupo id="ajustes-anfitrion" titulo={t.filaAnfitrion}>
        <ul>
          <FilaEnlace
            href={esAnfitrion ? ruta(`/anfitriones/${cuenta.id}`) : ruta("/anfitrion")}
            titulo={esAnfitrion ? t.perfilAnfitrion : t.filaSerAnfitrion}
            detalle={esAnfitrion ? t.perfilAnfitrionAyuda : t.filaSerAnfitrionAyuda}
            icono={
              <IconoFila className="bg-acento-100 text-acento-600 dark:bg-acento-500/20 dark:text-acento-300">
                <Icono nombre="anfitrion" />
              </IconoFila>
            }
          />
        </ul>
      </Grupo>

      <div className="border-t border-linea pt-6">
        <button
          type="button"
          disabled={salir.isPending}
          onClick={() =>
            salir.mutate(undefined, {
              // Sin sesión solo queda la portada: se olvida que "ya conoce" y la puerta de la app lleva allá.
              onSettled: olvidarQueConoce,
            })
          }
          className={cn(FILA, "font-semibold text-error disabled:opacity-60")}
        >
          <IconoFila className="bg-error/10">
            <LogOut />
          </IconoFila>
          {t.cerrarSesion}
        </button>
      </div>
    </div>
  );
}

/** `/perfil/ajustes`: apariencia, idioma, la cuenta (editar, gustos, correo, contraseña), anfitrión y cerrar sesión. */
export function AjustesCuenta(props: { textos: Textos; textosTema: TextosTema; validacion: Validacion }) {
  return (
    <Protegido>
      <Contenido {...props} />
    </Protegido>
  );
}
