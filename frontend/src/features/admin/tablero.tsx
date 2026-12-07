"use client";

import Link from "next/link";
import { BadgeCheck, CircleCheck, Flag } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useComun, useIdioma, useRuta } from "@/components/app/contexto";
import { ErrorCarga, Esqueleto } from "@/components/ui/estados";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { interpolar, locale, momento, relativo, textoDe } from "@/lib/formato";
import { cn } from "@/lib/utils";
import { useAuditoria, useEstadoSistema, useReportes, useResumenAdmin, useVerificaciones } from "./use-admin";

type Textos = Diccionario["admin"];
const ESTADOS_SOLICITUD = ["PENDIENTE", "ACEPTADA", "COMPLETADA", "RECHAZADA", "CANCELADA"] as const;

/** Una cifra dentro de la franja de comunidad. Si lleva a algún lado, es un enlace. */
function Cifra({ etiqueta, valor, href }: { etiqueta: string; valor: number; href?: string }) {
  const idioma = useIdioma();
  const numero = new Intl.NumberFormat(locale(idioma), { notation: "compact" }).format(valor);
  const contenido = (
    <>
      <span className="text-2xl font-semibold tracking-tight tabular-nums">{numero}</span>
      <span className="text-sm text-tinta-suave">{etiqueta}</span>
    </>
  );
  const clase = "flex flex-col gap-0.5 bg-fondo p-5";
  return href ? (
    <Link href={href} className={cn(clase, "hover:bg-lago-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lago-500 dark:hover:bg-lago-500/10")}>
      {contenido}
    </Link>
  ) : (
    <div className={clase}>{contenido}</div>
  );
}

function Encabezado({ id, titulo, ayuda, accion }: { id: string; titulo: string; ayuda: string; accion?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 id={id} className="text-lg font-semibold">
          {titulo}
        </h2>
        <p className="text-sm text-pretty text-tinta-suave">{ayuda}</p>
      </div>
      {accion}
    </div>
  );
}

const botonRevisar = "shrink-0 rounded-full bg-lago-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-lago-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lago-500";

/** Lo pendiente, con nombre y apellido: el admin ve a quién atiende sin abrir otra pantalla. */
function PorAtender({ textos }: { textos: Textos }) {
  const idioma = useIdioma();
  const ruta = useRuta();
  const verificaciones = useVerificaciones("PENDIENTE", 0);
  const reportes = useReportes("PENDIENTE", 0);
  const t = textos.tablero;
  if (verificaciones.isPending || reportes.isPending) return <Esqueleto className="h-40 rounded-3xl" />;
  const listaV = verificaciones.data?.content ?? [];
  const listaR = reportes.data?.content ?? [];
  if (listaV.length === 0 && listaR.length === 0) {
    return (
      <p className="flex items-center gap-3 rounded-3xl bg-lago-50 p-5 text-sm dark:bg-lago-500/10">
        <CircleCheck aria-hidden className="size-5 text-exito" />
        {t.nadaPendiente}
      </p>
    );
  }
  return (
    <ul className="divide-y divide-linea overflow-hidden rounded-3xl border border-linea">
      {listaV.slice(0, 5).map((v) => (
        <li key={v.id} className="flex items-center gap-4 px-5 py-4">
          <span className="relative">
            <Avatar nombre={v.persona.nombre} fotoUrl={v.persona.fotoUrl} tamano="md" />
            <BadgeCheck aria-hidden className="absolute -right-1 -bottom-1 size-5 rounded-full bg-fondo p-0.5 text-lago-500" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{v.persona.nombre}</p>
            <p className="truncate text-sm text-tinta-suave">
              {t.quiereSerAnfitrion} · {relativo(v.enviadaEn, idioma)}
            </p>
          </div>
          <Link href={ruta("/admin/verificaciones")} className={botonRevisar}>
            {t.revisar}
          </Link>
        </li>
      ))}
      {listaR.slice(0, 5).map((r) => (
        <li key={r.id} className="flex items-center gap-4 px-5 py-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-acento-100 text-acento-600 dark:bg-acento-500/20 dark:text-acento-100">
            <Flag aria-hidden className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">
              {textos.reportes.motivos[r.motivo]} · {textos.reportes.tipos[r.tipo]}
              {r.responsable && <span className="font-normal text-tinta-suave"> · {r.responsable.nombre}</span>}
            </p>
            <p className="truncate text-sm text-tinta-suave">
              {interpolar(t.reportadoPor, { nombre: r.reportante.nombre })} · {relativo(r.creadoEn, idioma)}
            </p>
          </div>
          <Link href={ruta("/admin/reportes")} className={botonRevisar}>
            {t.revisar}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function EstadoSistema({ textos }: { textos: Textos["tablero"] }) {
  const estado = useEstadoSistema();
  if (!estado.data) return null;
  const partes = [
    { nombre: textos.baseDatos, c: estado.data.baseDatos },
    { nombre: textos.almacenamiento, c: estado.data.almacenamiento },
  ];
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {partes.map((p) => (
        <li key={p.nombre} className="flex min-w-0 items-center gap-2">
          <span aria-hidden className={cn("size-2 rounded-full", p.c.disponible ? "bg-exito" : "bg-error")} />
          <span className="font-medium">{p.nombre}:</span>
          <span className="text-tinta-suave">{p.c.disponible ? textos.disponible : textos.noDisponible}</span>
          <span className="min-w-0 truncate text-tinta-suave">· {p.c.detalle}</span>
        </li>
      ))}
      <li className="text-tinta-suave">
        {estado.data.aplicacion} {estado.data.version} · {estado.data.perfil}
      </li>
    </ul>
  );
}

export function Tablero({ textos }: { textos: Textos }) {
  const comun = useComun();
  const idioma = useIdioma();
  const ruta = useRuta();
  const resumen = useResumenAdmin();
  const auditoria = useAuditoria(0, 8);
  const t = textos.tablero;

  if (resumen.isPending) return <Esqueleto className="h-64" />;
  if (resumen.isError) return <ErrorCarga mensaje={mensajeDeError(resumen.error, comun.errorGenerico)} reintentar={() => resumen.refetch()} textoReintentar={comun.reintentar} />;
  const r = resumen.data;

  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="tablero-atender">
        <Encabezado id="tablero-atender" titulo={t.porAtender} ayuda={t.porAtenderAyuda} />
        <PorAtender textos={textos} />
      </section>

      <section aria-labelledby="tablero-comunidad">
        <Encabezado id="tablero-comunidad" titulo={t.comunidad} ayuda={t.comunidadAyuda} />
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-linea bg-linea sm:grid-cols-4">
          <Cifra etiqueta={t.cuentas} valor={r.cuentas} href={ruta("/admin/usuarios")} />
          <Cifra etiqueta={t.viajeros} valor={r.viajeros} />
          <Cifra etiqueta={t.anfitriones} valor={r.anfitriones} />
          <Cifra etiqueta={t.admins} valor={r.admins} />
          <Cifra etiqueta={t.lugaresPublicados} valor={r.lugaresPublicados} href={ruta("/admin/lugares")} />
          <Cifra etiqueta={t.ofertasProximas} valor={r.ofertasProximas} href={ruta("/ofertas")} />
          <Cifra etiqueta={t.conversaciones} valor={r.conversaciones} />
          <Cifra etiqueta={t.resenas} valor={r.resenas} />
        </div>
      </section>

      <div className="grid gap-12 xl:grid-cols-2 [&>*]:min-w-0">
        <section aria-labelledby="tablero-solicitudes">
          <Encabezado id="tablero-solicitudes" titulo={t.solicitudes} ayuda={t.solicitudesAyuda} />
          <dl className="divide-y divide-linea rounded-3xl border border-linea">
            {ESTADOS_SOLICITUD.map((e) => (
              <div key={e} className="flex items-center justify-between px-5 py-3">
                <dt className="text-tinta-suave">{t.estadosSolicitud[e]}</dt>
                <dd className="font-semibold tabular-nums">{new Intl.NumberFormat(locale(idioma)).format(r.solicitudesPorEstado[e] ?? 0)}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="tablero-sistema">
          <Encabezado id="tablero-sistema" titulo={t.sistema} ayuda={t.sistemaAyuda} />
          <div className="rounded-3xl border border-linea p-5">
            <EstadoSistema textos={t} />
          </div>
        </section>
      </div>

      <section aria-labelledby="tablero-auditoria">
        <div className="mb-4 flex items-end justify-between">
          <h2 id="tablero-auditoria" className="text-lg font-semibold">
            {t.actividad}
          </h2>
          <Link href={ruta("/admin/auditoria")} className="text-sm font-medium text-lago-600 hover:underline dark:text-lago-100">
            {t.verTodo}
          </Link>
        </div>
        {auditoria.data && (
          <ul className="divide-y divide-linea rounded-3xl border border-linea">
            {auditoria.data.content.map((a) => (
              <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-3 text-sm">
                <span>
                  <span className="font-medium">{a.actor?.nombre ?? t.sistemaActor}</span> · {textoDe(a.accion, textos.auditoria.acciones)}
                  {a.detalle && <span className="text-tinta-suave"> · {a.detalle}</span>}
                </span>
                <span className="text-tinta-suave">{momento(a.fecha, idioma)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
