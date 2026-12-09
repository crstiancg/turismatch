"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { LogOut } from "lucide-react";
import { useComun } from "@/components/app/contexto";
import { Protegido } from "@/components/app/protegido";
import { Boton } from "@/components/ui/boton";
import { Campo, ariaCampo } from "@/components/ui/campo";
import { EntradaContrasena } from "@/components/ui/entrada-contrasena";
import { TituloPagina } from "@/components/ui/titulo-pagina";
import type { Diccionario } from "@/i18n/diccionarios";
import { mostrarErrorDeEnvio } from "@/lib/formularios";
import { olvidarQueConoce } from "@/lib/portada";
import { useSesion } from "@/lib/sesion/almacen";
import { esquemaCambiarPassword } from "../esquemas";
import { useSalir } from "../use-acceso";
import { useCambiarPassword } from "../use-perfil";

type Textos = Diccionario["perfil"];
type Validacion = Diccionario["acceso"]["validacion"];

const seccion = "border-t border-linea pt-8";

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
  const email = useSesion((s) => s.cuenta?.email);
  const salir = useSalir();
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <TituloPagina titulo={textos.ajustesTitulo} />
      <section aria-labelledby="ajustes-correo">
        <h2 id="ajustes-correo" className="mb-1 text-lg font-semibold">
          {textos.correo}
        </h2>
        <p className="text-tinta-suave">{email}</p>
      </section>
      <section aria-labelledby="perfil-seguridad" className={seccion}>
        <h2 id="perfil-seguridad" className="mb-2 text-lg font-semibold">
          {textos.seguridad}
        </h2>
        <p className="mb-6 text-sm text-tinta-suave">{textos.seguridadAyuda}</p>
        <CambiarPassword textos={textos} validacion={validacion} />
      </section>
      <div className={seccion}>
        <Boton
          variante="secundario"
          className="text-error"
          cargando={salir.isPending}
          onClick={() =>
            salir.mutate(undefined, {
              // Sin sesión solo queda la portada: se olvida que "ya conoce" y la puerta de la app lleva allá.
              onSettled: olvidarQueConoce,
            })
          }
        >
          <LogOut aria-hidden className="size-4" />
          {textos.cerrarSesion}
        </Boton>
      </div>
    </div>
  );
}

/** `/perfil/ajustes`: correo, contraseña y cerrar sesión. */
export function AjustesCuenta(props: { textos: Textos; validacion: Validacion }) {
  return (
    <Protegido>
      <Contenido {...props} />
    </Protegido>
  );
}
