"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useComun, useIdioma } from "@/components/app/contexto";
import { Boton } from "@/components/ui/boton";
import { AreaTexto, Campo, Entrada, Selector } from "@/components/ui/campo";
import { Chip } from "@/components/ui/chip";
import { Dialogo } from "@/components/ui/dialogo";
import { ErrorCarga, Esqueleto, Vacio } from "@/components/ui/estados";
import { Paginacion } from "@/components/ui/paginacion";
import type { Diccionario } from "@/i18n/diccionarios";
import type { Esquemas } from "@/lib/api/cliente";
import { mensajeDeError } from "@/lib/api/errores";
import { fecha, interpolar, textoDe } from "@/lib/formato";
import { useRetardado } from "@/lib/use-retardado";
import { useSesion } from "@/lib/sesion/almacen";
import { useAccionesUsuario, useCatalogoRoles, useUsuariosAdmin } from "./use-admin";

type Textos = Diccionario["admin"]["usuarios"];
type Usuario = Esquemas["UsuarioAdmin"];

function DialogoRoles({ u, alCerrar, textos }: { u: Usuario; alCerrar: () => void; textos: Textos }) {
  const comun = useComun();
  const catalogo = useCatalogoRoles();
  const { roles } = useAccionesUsuario();
  const [elegidos, setElegidos] = useState(u.roles);
  const alternar = (r: string) => setElegidos(elegidos.includes(r) ? elegidos.filter((x) => x !== r) : [...elegidos, r]);
  return (
    <Dialogo abierto alCerrar={alCerrar} titulo={interpolar(textos.rolesDe, { nombre: u.nombre })} textoCerrar={comun.cerrar}>
      <div className="flex flex-col gap-4">
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">{textos.roles}</legend>
          {(catalogo.data ?? []).map((r) => (
            <label key={r.rol} className="flex cursor-pointer gap-3 rounded-xl border border-linea p-4 has-checked:border-lago-500">
              <input type="checkbox" checked={elegidos.includes(r.rol)} onChange={() => alternar(r.rol)} className="mt-1 accent-lago-500" />
              <span>
                <span className="font-medium">{textoDe(r.rol, textos.nombresRoles)}</span>
                <span className="mt-1 block text-xs text-tinta-suave">{r.permisos.join(", ")}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="flex justify-end gap-2">
          <Boton variante="secundario" onClick={alCerrar}>
            {comun.cancelar}
          </Boton>
          <Boton
            disabled={elegidos.length === 0}
            cargando={roles.isPending}
            onClick={() => roles.mutate({ id: u.id, roles: elegidos }, { onSuccess: () => { toast.success(textos.rolesGuardados); alCerrar(); }, onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)) })}
          >
            {comun.guardarCambios}
          </Boton>
        </div>
      </div>
    </Dialogo>
  );
}

function DialogoSuspender({ u, alCerrar, textos }: { u: Usuario; alCerrar: () => void; textos: Textos }) {
  const comun = useComun();
  const { suspender } = useAccionesUsuario();
  const [motivo, setMotivo] = useState("");
  return (
    <Dialogo abierto alCerrar={alCerrar} titulo={interpolar(textos.suspenderA, { nombre: u.nombre })} textoCerrar={comun.cerrar}>
      <div className="flex flex-col gap-4">
        <p className="text-pretty text-tinta-suave">{textos.suspenderAviso}</p>
        <Campo id="motivo-suspension" etiqueta={textos.motivo} ayuda={textos.motivoAyuda}>
          <AreaTexto id="motivo-suspension" maxLength={500} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
        </Campo>
        <div className="flex justify-end gap-2">
          <Boton variante="secundario" onClick={alCerrar}>
            {comun.cancelar}
          </Boton>
          <Boton
            variante="peligro"
            disabled={!motivo.trim()}
            cargando={suspender.isPending}
            onClick={() => suspender.mutate({ id: u.id, motivo: motivo.trim() }, { onSuccess: () => { toast.success(textos.suspendida); alCerrar(); }, onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)) })}
          >
            {textos.suspender}
          </Boton>
        </div>
      </div>
    </Dialogo>
  );
}

export function UsuariosAdmin({ textos }: { textos: Textos }) {
  const comun = useComun();
  const idioma = useIdioma();
  const yo = useSesion((s) => s.cuenta?.id);
  const [texto, setTexto] = useState("");
  const [rol, setRol] = useState("");
  const [estado, setEstado] = useState("");
  const [pagina, setPagina] = useState(0);
  const [editandoRoles, setEditandoRoles] = useState<Usuario | null>(null);
  const [suspendiendo, setSuspendiendo] = useState<Usuario | null>(null);
  const { reactivar } = useAccionesUsuario();
  const lista = useUsuariosAdmin({ texto: useRetardado(texto.trim()), rol, estado, pagina });
  const nombreRol = (r: string) => textoDe(r, textos.nombresRoles);

  return (
    <>
      <div className="mb-6 grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <Entrada type="search" aria-label={textos.buscar} placeholder={textos.buscar} value={texto} onChange={(e) => { setTexto(e.target.value); setPagina(0); }} />
        <Selector aria-label={textos.rol} value={rol} onChange={(e) => { setRol(e.target.value); setPagina(0); }}>
          <option value="">{textos.todosLosRoles}</option>
          {["VIAJERO", "ANFITRION", "ADMIN"].map((r) => (
            <option key={r} value={r}>
              {nombreRol(r)}
            </option>
          ))}
        </Selector>
        <Selector aria-label={textos.estado} value={estado} onChange={(e) => { setEstado(e.target.value); setPagina(0); }}>
          <option value="">{textos.todosLosEstados}</option>
          <option value="ACTIVA">{textos.estados.ACTIVA}</option>
          <option value="SUSPENDIDA">{textos.estados.SUSPENDIDA}</option>
        </Selector>
      </div>
      {lista.isPending ? (
        <Esqueleto className="h-96" />
      ) : lista.isError ? (
        <ErrorCarga mensaje={mensajeDeError(lista.error, comun.errorGenerico)} reintentar={() => lista.refetch()} textoReintentar={comun.reintentar} />
      ) : lista.data.content.length === 0 ? (
        <Vacio titulo={textos.vacio} />
      ) : (
        <>
          <ul className="divide-y divide-linea rounded-3xl border border-linea" aria-busy={lista.isFetching}>
            {lista.data.content.map((u) => (
              <li key={u.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {u.nombre}
                    {u.estado === "SUSPENDIDA" && <Chip tono="error">{textos.estados.SUSPENDIDA}</Chip>}
                  </p>
                  <p className="truncate text-sm text-tinta-suave">{u.email}</p>
                  <p className="mt-1 text-xs text-tinta-suave">
                    {interpolar(textos.desde, { fecha: fecha(u.creadaEn, idioma) })}
                    {u.ultimoAccesoEn && ` · ${interpolar(textos.ultimoAcceso, { fecha: fecha(u.ultimoAccesoEn, idioma) })}`}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {u.roles.map((r) => (
                    <Chip key={r} tono={r === "ADMIN" ? "lago" : r === "ANFITRION" ? "acento" : "neutro"}>
                      {nombreRol(r)}
                    </Chip>
                  ))}
                </div>
                {u.id !== yo && (
                  <div className="flex gap-2">
                    <Boton variante="secundario" tamano="sm" onClick={() => setEditandoRoles(u)}>
                      {textos.roles}
                    </Boton>
                    {u.estado === "SUSPENDIDA" ? (
                      <Boton variante="secundario" tamano="sm" cargando={reactivar.isPending && reactivar.variables === u.id} onClick={() => reactivar.mutate(u.id, { onSuccess: () => toast.success(textos.reactivada), onError: (e) => toast.error(mensajeDeError(e, comun.errorGenerico)) })}>
                        {textos.reactivar}
                      </Boton>
                    ) : (
                      <Boton variante="fantasma" tamano="sm" className="text-error" onClick={() => setSuspendiendo(u)}>
                        {textos.suspender}
                      </Boton>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
          <Paginacion pagina={pagina} totalPaginas={lista.data.totalPages} alCambiar={setPagina} anterior={comun.anterior} siguiente={comun.siguiente} />
        </>
      )}
      {editandoRoles && <DialogoRoles u={editandoRoles} alCerrar={() => setEditandoRoles(null)} textos={textos} />}
      {suspendiendo && <DialogoSuspender u={suspendiendo} alCerrar={() => setSuspendiendo(null)} textos={textos} />}
    </>
  );
}
