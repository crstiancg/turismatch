"use client";

import { useRef } from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { useComun, useRuta } from "@/components/app/contexto";
import { ElegirIdiomas } from "@/components/app/elegir-idiomas";
import { Protegido } from "@/components/app/protegido";
import { Avatar } from "@/components/ui/avatar";
import { Boton, botonVariantes } from "@/components/ui/boton";
import { AreaTexto, Campo, Entrada, ariaCampo } from "@/components/ui/campo";
import { EntradaContrasena } from "@/components/ui/entrada-contrasena";
import { Cargando, ErrorCarga } from "@/components/ui/estados";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import { ChipsCategorias } from "@/features/categorias/chips-categorias";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { mostrarErrorDeEnvio } from "@/lib/formularios";
import { olvidarQueConoce } from "@/lib/portada";
import { MAXIMO_IMAGEN_BYTES, TIPOS_IMAGEN, reducirImagen } from "@/lib/imagen";
import { useSesion } from "@/lib/sesion/almacen";
import { esquemaCambiarPassword } from "./esquemas";
import { useSalir } from "./use-acceso";
import { useCambiarPassword, useFotoPerfil, useGuardarPerfil, useMiPerfil } from "./use-perfil";

type Textos = Diccionario["perfil"];
type Validacion = Diccionario["acceso"]["validacion"];

const seccion = "border-t border-linea pt-8";

const esquemaPerfil = (m: Validacion) =>
  z.object({
    nombre: z.string().trim().min(2, m.nombre).max(80, m.nombre),
    bio: z.string().max(500),
    ciudad: z.string().max(80),
    idiomas: z.array(z.string()),
  });

function DatosPerfil({ perfil, textos, validacion }: { perfil: Esquemas["PerfilPublico"]; textos: Textos; validacion: Validacion }) {
  const comun = useComun();
  const guardar = useGuardarPerfil();
  const form = useForm<z.infer<ReturnType<typeof esquemaPerfil>>>({
    resolver: zodResolver(esquemaPerfil(validacion)),
    defaultValues: { nombre: perfil.nombre, bio: perfil.bio ?? "", ciudad: perfil.ciudad ?? "", idiomas: perfil.idiomas },
  });
  const { errors, isDirty } = form.formState;

  const enviar = form.handleSubmit((v) =>
    guardar.mutate(
      { nombre: v.nombre, bio: v.bio.trim() || undefined, ciudad: v.ciudad.trim() || undefined, idiomas: v.idiomas },
      {
        onSuccess: (p) => {
          toast.success(textos.guardado);
          form.reset({ nombre: p.nombre, bio: p.bio ?? "", ciudad: p.ciudad ?? "", idiomas: p.idiomas });
        },
        onError: (e) => mostrarErrorDeEnvio(e, form.setError, ["nombre", "bio", "ciudad"], comun.errorGenerico),
      },
    ),
  );

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
      <Campo id="nombre" etiqueta={textos.nombre} error={errors.nombre?.message}>
        <Entrada autoComplete="name" {...ariaCampo("nombre", errors.nombre?.message)} {...form.register("nombre")} />
      </Campo>
      <Campo id="bio" etiqueta={textos.bio} ayuda={textos.bioAyuda} error={errors.bio?.message}>
        <AreaTexto maxLength={500} {...ariaCampo("bio", errors.bio?.message)} {...form.register("bio")} />
      </Campo>
      <Campo id="ciudad" etiqueta={textos.ciudad} error={errors.ciudad?.message}>
        <Entrada autoComplete="address-level2" {...ariaCampo("ciudad", errors.ciudad?.message)} {...form.register("ciudad")} />
      </Campo>
      <Controller
        control={form.control}
        name="idiomas"
        render={({ field }) => <ElegirIdiomas leyenda={textos.idiomas} valor={field.value} alCambiar={field.onChange} />}
      />
      <Boton type="submit" className="self-start" cargando={guardar.isPending} disabled={!isDirty}>
        {comun.guardarCambios}
      </Boton>
    </form>
  );
}

function FotoPerfil({ perfil, textos }: { perfil: Esquemas["PerfilPublico"]; textos: Textos }) {
  const comun = useComun();
  const { subir, quitar } = useFotoPerfil();
  const archivo = useRef<HTMLInputElement>(null);
  const alElegir = async (f: File | undefined) => {
    if (!f) return;
    const foto = await reducirImagen(f, 800);
    if (foto.size > MAXIMO_IMAGEN_BYTES) return void toast.error(textos.fotoMuyGrande);
    subir.mutate(foto, { onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)) });
  };
  return (
    <div className="flex items-center gap-5">
      <Avatar nombre={perfil.nombre} fotoUrl={perfil.fotoUrl} tamano="lg" />
      <div className="flex flex-wrap gap-2">
        <input ref={archivo} type="file" accept={TIPOS_IMAGEN} className="sr-only" aria-label={textos.cambiarFoto} onChange={(e) => void alElegir(e.target.files?.[0])} />
        <Boton variante="secundario" tamano="sm" cargando={subir.isPending} onClick={() => archivo.current?.click()}>
          {perfil.fotoUrl ? textos.cambiarFoto : textos.subirFoto}
        </Boton>
        {perfil.fotoUrl && (
          <Boton variante="fantasma" tamano="sm" cargando={quitar.isPending} onClick={() => quitar.mutate()}>
            {textos.quitarFoto}
          </Boton>
        )}
      </div>
    </div>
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
      <Boton type="submit" variante="secundario" className="self-start" cargando={cambiar.isPending}>
        {textos.cambiarPassword}
      </Boton>
    </form>
  );
}

function Contenido({ textos, validacion }: { textos: Textos; validacion: Validacion }) {
  const comun = useComun();
  const ruta = useRuta();
  const email = useSesion((s) => s.cuenta?.email);
  const perfil = useMiPerfil();
  const salir = useSalir();

  if (perfil.isPending) return <Cargando texto={comun.cargando} />;
  if (perfil.isError) return <ErrorCarga mensaje={mensajeDeError(perfil.error, comun.errorGenerico)} reintentar={() => perfil.refetch()} textoReintentar={comun.reintentar} />;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <TituloPagina titulo={textos.titulo} subtitulo={email} />
      <section aria-labelledby="perfil-datos" className={seccion}>
        <h2 id="perfil-datos" className="mb-6 text-lg font-semibold">
          {textos.tuPerfil}
        </h2>
        <div className="mb-6">
          <FotoPerfil perfil={perfil.data} textos={textos} />
        </div>
        <DatosPerfil perfil={perfil.data} textos={textos} validacion={validacion} />
      </section>
      <section aria-labelledby="perfil-gustos" className={seccion}>
        <h2 id="perfil-gustos" className="mb-2 text-lg font-semibold">
          {textos.gustos}
        </h2>
        <p className="mb-4 text-sm text-tinta-suave">{textos.gustosAyuda}</p>
        <ChipsCategorias codigos={perfil.data.intereses} etiqueta={textos.gustos} className="mb-5" />
        <Link href={`${ruta("/bienvenida")}?volver=${encodeURIComponent(ruta("/perfil"))}`} className={botonVariantes({ variante: "secundario" })}>
          {textos.cambiarGustos}
        </Link>
      </section>
      <section aria-labelledby="perfil-seguridad" className={seccion}>
        <h2 id="perfil-seguridad" className="mb-2 text-lg font-semibold">
          {textos.seguridad}
        </h2>
        <p className="mb-6 text-sm text-tinta-suave">{textos.seguridadAyuda}</p>
        <CambiarPassword textos={textos} validacion={validacion} />
      </section>
      <Boton variante="secundario" className="self-start" cargando={salir.isPending} onClick={() =>
          salir.mutate(undefined, {
            // Sin sesión solo queda la portada: se olvida que "ya conoce" y la puerta de la app lleva allá.
            onSettled: olvidarQueConoce,
          })
        }
      >
        {textos.cerrarSesion}
      </Boton>
    </div>
  );
}

export function MiPerfil(props: { textos: Textos; validacion: Validacion }) {
  return (
    <Protegido>
      <Contenido {...props} />
    </Protegido>
  );
}
