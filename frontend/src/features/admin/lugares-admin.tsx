"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useComun, useRuta } from "@/components/app/contexto";
import { botonVariantes } from "@/components/ui/boton";
import { Entrada, Selector } from "@/components/ui/campo";
import { Chip } from "@/components/ui/chip";
import { ErrorCarga, Esqueleto, Vacio } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import type { Diccionario } from "@/i18n/diccionarios";
import { mensajeDeError } from "@/lib/api/errores";
import { useRetardado } from "@/lib/use-retardado";
import { useLugaresAdmin } from "./use-admin";

type Textos = Diccionario["admin"]["lugares"];

export function LugaresAdmin({ textos, categorias }: { textos: Textos; categorias: Diccionario["lugares"]["categorias"] }) {
  const comun = useComun();
  const ruta = useRuta();
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState<"" | "BORRADOR" | "PUBLICADO">("");
  const [pagina, setPagina] = useState(0);
  const lista = useLugaresAdmin({ texto: useRetardado(texto.trim()), estado: estado || undefined, pagina });

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <Entrada type="search" aria-label={textos.buscar} placeholder={textos.buscar} value={texto} onChange={(e) => { setTexto(e.target.value); setPagina(0); }} className="sm:flex-1" />
        <Selector
          aria-label={textos.estado}
          value={estado}
          onChange={(e) => {
            const v = e.target.value;
            setEstado(v === "BORRADOR" || v === "PUBLICADO" ? v : "");
            setPagina(0);
          }}
          className="sm:w-48"
        >
          <option value="">{textos.todos}</option>
          <option value="PUBLICADO">{textos.estados.PUBLICADO}</option>
          <option value="BORRADOR">{textos.estados.BORRADOR}</option>
        </Selector>
        <Link href={ruta("/admin/lugares/nuevo")} className={botonVariantes()}>
          <Plus aria-hidden className="size-4" />
          {textos.nuevo}
        </Link>
      </div>
      {lista.isPending ? (
        <Esqueleto className="h-96" />
      ) : lista.isError ? (
        <ErrorCarga mensaje={mensajeDeError(lista.error, comun.errorGenerico)} reintentar={() => lista.refetch()} textoReintentar={comun.reintentar} />
      ) : lista.data.content.length === 0 ? (
        <Vacio titulo={textos.vacio} />
      ) : (
        <>
          <ul className="divide-y divide-linea rounded-3xl border border-linea">
            {lista.data.content.map((l) => (
              <li key={l.id}>
                <Link href={ruta(`/admin/lugares/${l.id}`)} className="flex items-center gap-4 px-5 py-4 hover:bg-black/[0.02] dark:hover:bg-white/5">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{l.nombre}</p>
                    <p className="text-sm text-tinta-suave">
                      {categorias[l.categoria]} · {l.ciudad}, {l.region}
                    </p>
                  </div>
                  <Chip tono={l.estado === "PUBLICADO" ? "exito" : "neutro"}>{textos.estados[l.estado]}</Chip>
                </Link>
              </li>
            ))}
          </ul>
          <Paginacion pagina={pagina} totalPaginas={lista.data.totalPages} alCambiar={setPagina} anterior={comun.anterior} siguiente={comun.siguiente} />
        </>
      )}
    </>
  );
}
