"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { useComun, useRuta } from "@/components/app/contexto";
import { ElegirIdiomas } from "@/components/app/elegir-idiomas";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo, Entrada, Selector, ariaCampo } from "@/components/ui/campo";
import { SelectorCategorias } from "@/features/categorias/selector-categorias";
import { useLugar, useLugaresDelMapa } from "@/features/lugares/use-lugares";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { duracion, interpolar, localAUtc, utcALocal } from "@/lib/formato";
import { mostrarErrorDeEnvio } from "@/lib/formularios";
import { useGuardarOferta } from "./use-ofertas";

type Textos = Diccionario["ofertas"]["formulario"];

/** Duraciones habituales: más fácil que escribir minutos. */
const DURACIONES = [30, 60, 90, 120, 180, 240, 300, 360, 480, 600, 720, 1440, 2880, 4320];

const esquema = (t: Textos) =>
  z.object({
    lugarSlug: z.string().min(1, t.errores.lugar),
    titulo: z.string().trim().min(5, t.errores.titulo).max(120, t.errores.titulo),
    descripcion: z.string().trim().min(30, t.errores.descripcion).max(5000, t.errores.descripcion),
    inicio: z.string().min(1, t.errores.inicio),
    duracionMin: z.coerce.number<string>().int().min(30).max(4320),
    cuposTotales: z.coerce.number<string>().int(t.errores.cupos).min(1, t.errores.cupos).max(50, t.errores.cupos),
    precioPen: z.coerce.number<string>().min(0, t.errores.precio).max(99999, t.errores.precio),
    puntoEncuentro: z.string().trim().min(1, t.errores.puntoEncuentro).max(300),
    idiomas: z.array(z.string()).min(1, t.errores.idiomas),
    categorias: z.array(z.string()).min(1, t.errores.categorias).max(3, t.errores.categorias),
  });

type ValoresFormulario = z.input<ReturnType<typeof esquema>>;
type ValoresValidados = z.output<ReturnType<typeof esquema>>;

export function FormularioOferta({ oferta, textos }: { oferta?: Esquemas["OfertaDetalle"]; textos: Textos }) {
  const comun = useComun();
  const ruta = useRuta();
  const router = useRouter();
  const lugares = useLugaresDelMapa();
  const guardar = useGuardarOferta();
  const form = useForm<ValoresFormulario, unknown, ValoresValidados>({
    resolver: zodResolver(esquema(textos)),
    defaultValues: oferta
      ? {
          lugarSlug: oferta.lugar.slug,
          titulo: oferta.titulo,
          descripcion: oferta.descripcion,
          inicio: utcALocal(oferta.inicio, oferta.lugar.zonaHoraria),
          duracionMin: String(oferta.duracionMin),
          cuposTotales: String(oferta.cuposTotales),
          precioPen: String(oferta.precioPen),
          puntoEncuentro: oferta.puntoEncuentro,
          idiomas: oferta.idiomas,
          categorias: oferta.categorias,
        }
      : { lugarSlug: "", titulo: "", descripcion: "", inicio: "", duracionMin: "240", cuposTotales: "6", precioPen: "0", puntoEncuentro: "", idiomas: ["es"], categorias: [] },
  });
  const { errors } = form.formState;
  const slug = useWatch({ control: form.control, name: "lugarSlug" });
  // La zona horaria sale del detalle del lugar elegido: la hora se escribe en la del lugar.
  const lugar = useLugar(slug);
  const zona = slug ? lugar.data?.zonaHoraria : undefined;

  const enviar = form.handleSubmit((v) => {
    if (!lugar.data) return;
    const body: Esquemas["GuardarOfertaRequest"] = {
      lugarId: lugar.data.id,
      titulo: v.titulo,
      descripcion: v.descripcion,
      inicio: localAUtc(v.inicio, lugar.data.zonaHoraria),
      duracionMin: v.duracionMin,
      cuposTotales: v.cuposTotales,
      precioPen: v.precioPen,
      puntoEncuentro: v.puntoEncuentro,
      idiomas: v.idiomas,
      categorias: v.categorias,
    };
    guardar.mutate(
      { id: oferta?.id, body },
      {
        onSuccess: (o) => {
          toast.success(oferta ? textos.guardada : textos.creada);
          if (!oferta) router.replace(ruta(`/anfitrion/ofertas/${o.id}`));
        },
        onError: (e) =>
          mostrarErrorDeEnvio(e, form.setError, ["titulo", "descripcion", "inicio", "duracionMin", "cuposTotales", "precioPen", "puntoEncuentro", "idiomas", "categorias"], comun.errorGenerico),
      },
    );
  });

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-6">
      <Campo id="lugar" etiqueta={textos.lugar} error={errors.lugarSlug?.message} ayuda={textos.lugarAyuda}>
        <Selector {...ariaCampo("lugar", errors.lugarSlug?.message)} {...form.register("lugarSlug")} disabled={Boolean(oferta)}>
          <option value="">{textos.eligeLugar}</option>
          {(lugares.data ?? []).map((l) => (
            <option key={l.id} value={l.slug}>
              {l.nombre} · {l.ciudad}
            </option>
          ))}
        </Selector>
      </Campo>
      <Campo id="titulo" etiqueta={textos.titulo} error={errors.titulo?.message} ayuda={textos.tituloAyuda}>
        <Entrada maxLength={120} {...ariaCampo("titulo", errors.titulo?.message)} {...form.register("titulo")} />
      </Campo>
      <Campo id="descripcion" etiqueta={textos.descripcion} error={errors.descripcion?.message} ayuda={textos.descripcionAyuda}>
        <AreaTexto maxLength={5000} className="min-h-40" {...ariaCampo("descripcion", errors.descripcion?.message)} {...form.register("descripcion")} />
      </Campo>
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo id="inicio" etiqueta={textos.inicio} error={errors.inicio?.message} ayuda={zona ? interpolar(textos.inicioAyuda, { zona }) : textos.inicioSinLugar}>
          <Entrada type="datetime-local" disabled={!zona} {...ariaCampo("inicio", errors.inicio?.message)} {...form.register("inicio")} />
        </Campo>
        <Campo id="duracion" etiqueta={textos.duracion} error={errors.duracionMin?.message}>
          <Selector {...ariaCampo("duracion", errors.duracionMin?.message)} {...form.register("duracionMin")}>
            {DURACIONES.map((d) => (
              <option key={d} value={d}>
                {d >= 1440 ? interpolar(d === 1440 ? textos.unDia : textos.dias, { n: d / 1440 }) : duracion(d)}
              </option>
            ))}
          </Selector>
        </Campo>
        <Campo id="cupos" etiqueta={textos.cupos} error={errors.cuposTotales?.message} ayuda={textos.cuposAyuda}>
          <Entrada type="number" inputMode="numeric" min={1} max={50} {...ariaCampo("cupos", errors.cuposTotales?.message)} {...form.register("cuposTotales")} />
        </Campo>
        <Campo id="precio" etiqueta={textos.precio} error={errors.precioPen?.message} ayuda={textos.precioAyuda}>
          <Entrada type="number" inputMode="decimal" min={0} step="0.5" {...ariaCampo("precio", errors.precioPen?.message)} {...form.register("precioPen")} />
        </Campo>
      </div>
      <Campo id="punto" etiqueta={textos.puntoEncuentro} error={errors.puntoEncuentro?.message} ayuda={textos.puntoEncuentroAyuda}>
        <Entrada maxLength={300} {...ariaCampo("punto", errors.puntoEncuentro?.message)} {...form.register("puntoEncuentro")} />
      </Campo>
      <Controller
        control={form.control}
        name="idiomas"
        render={({ field, fieldState }) => <ElegirIdiomas leyenda={textos.idiomas} valor={field.value} alCambiar={field.onChange} error={fieldState.error?.message} />}
      />
      <Controller
        control={form.control}
        name="categorias"
        render={({ field, fieldState }) => (
          <fieldset>
            <legend className="text-sm font-medium">{textos.categorias}</legend>
            <p id="categorias-ayuda" className="mt-1 mb-3 text-sm text-tinta-suave">
              {textos.categoriasAyuda}
            </p>
            <SelectorCategorias valor={field.value} alCambiar={field.onChange} maximo={3} etiqueta={textos.categorias} descritoPor="categorias-ayuda" />
            {fieldState.error?.message && (
              <p role="alert" className="mt-2 text-sm text-error">
                {fieldState.error.message}
              </p>
            )}
          </fieldset>
        )}
      />
      <Boton type="submit" tamano="lg" className="self-start" cargando={guardar.isPending} disabled={Boolean(slug) && !lugar.data}>
        {oferta ? comun.guardarCambios : textos.crear}
      </Boton>
    </form>
  );
}
