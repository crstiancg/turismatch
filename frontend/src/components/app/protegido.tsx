"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useComun, useRuta } from "@/components/app/contexto";
import { botonVariantes } from "@/components/ui/boton";
import { Cargando, Vacio } from "@/components/ui/estados";
import { tieneRol, useSesion } from "@/lib/sesion/almacen";

/** Muestra `children` solo con sesión (y con el rol, si se pide). Sin sesión, lleva a "Ingresar" y vuelve aquí. */
export function Protegido({ rol, children }: { rol?: string; children: ReactNode }) {
  const { estado, cuenta } = useSesion();
  const comun = useComun();
  const ruta = useRuta();
  const router = useRouter();
  const camino = usePathname();

  useEffect(() => {
    if (estado === "anonimo") router.replace(`${ruta("/ingresar")}?volver=${encodeURIComponent(camino)}`);
  }, [estado, router, ruta, camino]);

  if (estado !== "autenticado") return <Cargando texto={comun.cargando} />;
  if (rol && !tieneRol(cuenta, rol)) {
    return (
      <Vacio
        titulo={comun.sinAcceso}
        accion={
          <Link href={ruta("/inicio")} className={botonVariantes({ variante: "secundario" })}>
            {comun.irAlInicio}
          </Link>
        }
      />
    );
  }
  return children;
}
