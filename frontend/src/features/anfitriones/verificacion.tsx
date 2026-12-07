"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, ShieldCheck, XCircle } from "lucide-react";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { ElegirIdiomas } from "@/components/app/elegir-idiomas";
import { Boton, botonVariantes } from "@/components/ui/boton";
import { AreaTexto, Campo } from "@/components/ui/campo";
import { ElegirFoto } from "@/components/ui/elegir-foto";
import { Cargando, ErrorCarga } from "@/components/ui/estados";
import type { Diccionario } from "@/i18n/diccionarios";
import { renovarSesion } from "@/lib/api/cliente";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";
import { fecha, interpolar } from "@/lib/formato";
import { reducirImagen } from "@/lib/imagen";
import { tieneRol, useSesion } from "@/lib/sesion/almacen";
import { useEnviarVerificacion, useMiSolicitudVerificacion } from "./use-anfitriones";

type Textos = Diccionario["anfitriones"]["verificacion"];
type Errores = Partial<Record<"dni" | "selfie" | "motivo" | "presentacion" | "idiomas", string>>;

const MIN = 30;
const MAX = 1000;

function Formulario({ textos }: { textos: Textos }) {
  const comun = useComun();
  const enviar = useEnviarVerificacion();
  const [dni, setDni] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<File | null>(null);
  const [motivo, setMotivo] = useState("");
  const [presentacion, setPresentacion] = useState("");
  const [idiomas, setIdiomas] = useState<string[]>(["es"]);
  const [errores, setErrores] = useState<Errores>({});
  const [general, setGeneral] = useState<string | null>(null);

  const validar = (): Errores => {
    const e: Errores = {};
    if (!dni) e.dni = textos.faltaDni;
    if (!selfie) e.selfie = textos.faltaSelfie;
    if (motivo.trim().length < MIN || motivo.length > MAX) e.motivo = textos.largoTexto;
    if (presentacion.trim().length < MIN || presentacion.length > MAX) e.presentacion = textos.largoTexto;
    if (idiomas.length === 0) e.idiomas = textos.faltaIdioma;
    return e;
  };

  const alEnviar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setGeneral(null);
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0 || !dni || !selfie) return;
    const [dniReducido, selfieReducida] = await Promise.all([reducirImagen(dni), reducirImagen(selfie)]);
    enviar.mutate(
      { dni: dniReducido, selfie: selfieReducida, motivo: motivo.trim(), presentacion: presentacion.trim(), idiomas },
      {
        onError: (err) => {
          if (err instanceof ErrorApi && Object.keys(err.campos).length > 0) setErrores({ ...err.campos });
          else setGeneral(mensajeDeError(err, comun.errorGenerico));
        },
      },
    );
  };

  return (
    <form onSubmit={alEnviar} noValidate className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <ElegirFoto etiqueta={textos.dni} ayuda={textos.dniAyuda} archivo={dni} alElegir={setDni} error={errores.dni} camara="environment" />
        <ElegirFoto etiqueta={textos.selfie} ayuda={textos.selfieAyuda} archivo={selfie} alElegir={setSelfie} error={errores.selfie} camara="user" />
      </div>
      <p className="text-sm text-tinta-suave">{textos.privacidad}</p>
      <Campo id="motivo" etiqueta={textos.motivo} ayuda={textos.motivoAyuda} error={errores.motivo}>
        <AreaTexto id="motivo" maxLength={MAX} value={motivo} onChange={(e) => setMotivo(e.target.value)} aria-invalid={errores.motivo ? true : undefined} />
      </Campo>
      <Campo id="presentacion" etiqueta={textos.presentacion} ayuda={textos.presentacionAyuda} error={errores.presentacion}>
        <AreaTexto id="presentacion" maxLength={MAX} value={presentacion} onChange={(e) => setPresentacion(e.target.value)} aria-invalid={errores.presentacion ? true : undefined} />
      </Campo>
      <ElegirIdiomas leyenda={textos.idiomas} valor={idiomas} alCambiar={setIdiomas} error={errores.idiomas} />
      {general && (
        <p role="alert" className="text-sm text-error">
          {general}
        </p>
      )}
      <Boton type="submit" tamano="lg" className="self-start" cargando={enviar.isPending}>
        {textos.enviar}
      </Boton>
    </form>
  );
}

function Estado({ icono, titulo, texto, children }: { icono: React.ReactNode; titulo: string; texto?: string; children?: React.ReactNode }) {
  return (
    <div role="status" className="flex flex-col items-start gap-3 rounded-3xl border border-linea p-6 sm:p-8">
      <span aria-hidden className="text-lago-500">
        {icono}
      </span>
      <h2 className="text-xl font-semibold">{titulo}</h2>
      {texto && <p className="max-w-xl text-pretty text-tinta-suave">{texto}</p>}
      {children}
    </div>
  );
}

/** Estado de la solicitud de verificación, o el formulario si aún no hay o fue rechazada. */
export function Verificacion({ textos }: { textos: Textos }) {
  const comun = useComun();
  const idioma = useIdioma();
  const ruta = useRuta();
  const cuenta = useSesion((s) => s.cuenta);
  const solicitud = useMiSolicitudVerificacion();
  const [reintentar, setReintentar] = useState(false);
  const aprobadaSinRol = solicitud.data?.estado === "APROBADA" && !tieneRol(cuenta, "ANFITRION");

  // Recién aprobada: la sesión aún tiene los roles viejos; se renueva para ver el panel de anfitrión.
  useEffect(() => {
    if (aprobadaSinRol) void renovarSesion();
  }, [aprobadaSinRol]);

  if (solicitud.isPending) return <Cargando texto={comun.cargando} />;
  if (solicitud.isError) return <ErrorCarga mensaje={mensajeDeError(solicitud.error, comun.errorGenerico)} reintentar={() => solicitud.refetch()} textoReintentar={comun.reintentar} />;

  const s = solicitud.data;
  if (s?.estado === "PENDIENTE") {
    return <Estado icono={<Clock className="size-8" />} titulo={textos.pendiente} texto={interpolar(textos.pendienteAyuda, { fecha: fecha(s.enviadaEn, idioma) })} />;
  }
  if (s?.estado === "APROBADA") {
    return (
      <Estado icono={<ShieldCheck className="size-8" />} titulo={textos.aprobada} texto={textos.aprobadaAyuda}>
        <Link href={ruta("/anfitrion")} className={botonVariantes()}>
          {textos.irAlPanel}
        </Link>
      </Estado>
    );
  }
  if (s?.estado === "RECHAZADA" && !reintentar) {
    return (
      <Estado icono={<XCircle className="size-8 text-error" />} titulo={textos.rechazada} texto={s.observacion ? interpolar(textos.observacion, { observacion: s.observacion }) : undefined}>
        <Boton onClick={() => setReintentar(true)}>{textos.volverAEnviar}</Boton>
      </Estado>
    );
  }
  return <Formulario textos={textos} />;
}
