"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useComun, useRuta } from "@/components/app/contexto";
import { Boton } from "@/components/ui/boton";
import { Campo, Entrada, ariaCampo } from "@/components/ui/campo";
import { EntradaContrasena } from "@/components/ui/entrada-contrasena";
import type { Diccionario } from "@/i18n/diccionarios";
import { destinoSeguro, mostrarErrorDeEnvio } from "@/lib/formularios";
import { esquemaIngreso, esquemaOlvido, esquemaRegistro, esquemaRestablecer } from "./esquemas";
import { useIngresar, usePedirRestablecer, useRegistrarse, useRestablecer } from "./use-acceso";

type Textos = Diccionario["acceso"];

function Pie({ children }: { children: React.ReactNode }) {
  return <p className="mt-6 text-center text-sm text-tinta-suave">{children}</p>;
}

const enlace = "font-semibold text-inti-600 underline-offset-4 hover:underline dark:text-inti-400";

/** A dónde ir al abrir la sesión: a la bienvenida (y de ahí a `destino`) si aún no respondió las preguntas. */
function despuesDeEntrar(bienvenidaPendiente: boolean, destino: string, ruta: (camino: string) => string) {
  return bienvenidaPendiente ? `${ruta("/bienvenida")}?volver=${encodeURIComponent(destino)}` : destino;
}

export function FormularioIngreso({ textos }: { textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const router = useRouter();
  const volver = useSearchParams().get("volver");
  const ingresar = useIngresar();
  const form = useForm<z.infer<ReturnType<typeof esquemaIngreso>>>({ resolver: zodResolver(esquemaIngreso(textos.validacion)) });
  const { errors } = form.formState;

  const enviar = form.handleSubmit((valores) =>
    ingresar.mutate(valores, {
      // Quien aún no contó qué le gusta pasa primero por la bienvenida, y de ahí sigue a donde iba.
      onSuccess: (sesion) => router.replace(despuesDeEntrar(sesion.cuenta.bienvenidaPendiente, destinoSeguro(volver, ruta("/inicio")), ruta)),
      onError: (e) => mostrarErrorDeEnvio(e, form.setError, ["email", "password"], comun.errorGenerico),
    }),
  );

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <Campo id="email" etiqueta={textos.campos.email} error={errors.email?.message}>
        <Entrada type="email" autoComplete="email" inputMode="email" {...ariaCampo("email", errors.email?.message)} {...form.register("email")} />
      </Campo>
      <Campo id="password" etiqueta={textos.campos.password} error={errors.password?.message}>
        <EntradaContrasena etiquetas={comun.contrasena} autoComplete="current-password" {...ariaCampo("password", errors.password?.message)} {...form.register("password")} />
      </Campo>
      <Link href={ruta("/recuperar")} className={`self-end text-sm ${enlace}`}>
        {textos.ingresar.olvide}
      </Link>
      <Boton type="submit" variante="marca" tamano="xl" ancho="completo" cargando={ingresar.isPending}>
        {textos.ingresar.boton}
      </Boton>
      <Pie>
        {textos.ingresar.sinCuenta}{" "}
        <Link href={ruta("/registro")} className={enlace}>
          {textos.ingresar.crearCuenta}
        </Link>
      </Pie>
    </form>
  );
}

export function FormularioRegistro({ textos }: { textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const router = useRouter();
  // Desde la portada, "Quiero ser anfitrión" pide la cuenta y, después de la bienvenida, sigue al panel del anfitrión.
  const volver = useSearchParams().get("volver");
  const registrarse = useRegistrarse();
  const form = useForm<z.infer<ReturnType<typeof esquemaRegistro>>>({ resolver: zodResolver(esquemaRegistro(textos.validacion)) });
  const { errors } = form.formState;

  const enviar = form.handleSubmit((valores) =>
    registrarse.mutate(valores, {
      onSuccess: () => router.replace(despuesDeEntrar(true, destinoSeguro(volver, ruta("/inicio")), ruta)),
      onError: (e) => mostrarErrorDeEnvio(e, form.setError, ["nombre", "email", "password"], comun.errorGenerico),
    }),
  );

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <Campo id="nombre" etiqueta={textos.campos.nombre} error={errors.nombre?.message}>
        <Entrada autoComplete="name" {...ariaCampo("nombre", errors.nombre?.message)} {...form.register("nombre")} />
      </Campo>
      <Campo id="email" etiqueta={textos.campos.email} error={errors.email?.message}>
        <Entrada type="email" autoComplete="email" inputMode="email" {...ariaCampo("email", errors.email?.message)} {...form.register("email")} />
      </Campo>
      <Campo id="password" etiqueta={textos.campos.password} error={errors.password?.message} ayuda={textos.campos.ayudaPassword}>
        <EntradaContrasena etiquetas={comun.contrasena} autoComplete="new-password" {...ariaCampo("password", errors.password?.message)} {...form.register("password")} />
      </Campo>
      <Boton type="submit" variante="marca" tamano="xl" ancho="completo" cargando={registrarse.isPending}>
        {textos.registro.boton}
      </Boton>
      <Pie>
        {textos.registro.yaTienes}{" "}
        <Link href={ruta("/ingresar")} className={enlace}>
          {textos.registro.ingresar}
        </Link>
      </Pie>
    </form>
  );
}

export function FormularioOlvido({ textos }: { textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const pedir = usePedirRestablecer();
  const [enviado, setEnviado] = useState(false);
  const form = useForm<z.infer<ReturnType<typeof esquemaOlvido>>>({ resolver: zodResolver(esquemaOlvido(textos.validacion)) });
  const { errors } = form.formState;

  if (enviado) {
    return (
      <div role="status" className="flex flex-col gap-4 text-center">
        <p className="text-pretty text-tinta">{textos.recuperar.enviado}</p>
        <Link href={ruta("/ingresar")} className={enlace}>
          {textos.registro.ingresar}
        </Link>
      </div>
    );
  }

  const enviar = form.handleSubmit((valores) =>
    pedir.mutate(valores, {
      onSuccess: () => setEnviado(true),
      onError: (e) => mostrarErrorDeEnvio(e, form.setError, ["email"], comun.errorGenerico),
    }),
  );

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <Campo id="email" etiqueta={textos.campos.email} error={errors.email?.message}>
        <Entrada type="email" autoComplete="email" inputMode="email" {...ariaCampo("email", errors.email?.message)} {...form.register("email")} />
      </Campo>
      <Boton type="submit" variante="marca" tamano="xl" ancho="completo" cargando={pedir.isPending}>
        {textos.recuperar.boton}
      </Boton>
    </form>
  );
}

export function FormularioRestablecer({ textos }: { textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const router = useRouter();
  const token = useSearchParams().get("token");
  const restablecer = useRestablecer();
  const form = useForm<z.infer<ReturnType<typeof esquemaRestablecer>>>({ resolver: zodResolver(esquemaRestablecer(textos.validacion)) });
  const { errors } = form.formState;

  if (!token) {
    return (
      <div role="alert" className="flex flex-col gap-4 text-center">
        <p className="text-tinta">{textos.restablecer.sinToken}</p>
        <Link href={ruta("/recuperar")} className={enlace}>
          {textos.restablecer.pedirOtro}
        </Link>
      </div>
    );
  }

  const enviar = form.handleSubmit(({ nuevaPassword }) =>
    restablecer.mutate(
      { token, nuevaPassword },
      {
        onSuccess: () => router.replace(`${ruta("/ingresar")}?restablecida=1`),
        onError: (e) => mostrarErrorDeEnvio(e, form.setError, ["nuevaPassword"], comun.errorGenerico),
      },
    ),
  );

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <Campo id="nuevaPassword" etiqueta={textos.campos.nuevaPassword} error={errors.nuevaPassword?.message} ayuda={textos.campos.ayudaPassword}>
        <EntradaContrasena etiquetas={comun.contrasena} autoComplete="new-password" {...ariaCampo("nuevaPassword", errors.nuevaPassword?.message)} {...form.register("nuevaPassword")} />
      </Campo>
      <Boton type="submit" variante="marca" tamano="xl" ancho="completo" cargando={restablecer.isPending}>
        {textos.restablecer.boton}
      </Boton>
    </form>
  );
}

/** Aviso al volver de restablecer la contraseña. */
export function AvisoRestablecida({ texto }: { texto: string }) {
  const restablecida = useSearchParams().get("restablecida");
  if (!restablecida) return null;
  return (
    <p role="status" className="mb-4 rounded-xl bg-exito/10 px-4 py-3 text-sm text-exito">
      {texto}
    </p>
  );
}
