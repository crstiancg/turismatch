"use client";

import { Suspense, type ReactNode } from "react";
import { Protegido } from "@/components/app/protegido";
import { Cargando } from "@/components/ui/estados";
import { tieneRol, useSesion } from "@/lib/sesion/almacen";

/** Para piezas secundarias (la navegación de admin): sin el rol no muestra nada, ni avisos ni redirección. */
export function SoloAdminSilencioso({ children }: { children: ReactNode }) {
  const cuenta = useSesion((s) => s.cuenta);
  return tieneRol(cuenta, "ADMIN") ? children : null;
}

/**
 * Cada página de /admin envuelve su contenido con esto (no el layout): Next 16 valida la
 * navegación instantánea de cada segmento, y un layout que no renderiza `children` la impide.
 * El backend vuelve a exigir el rol ADMIN en cada endpoint.
 */
export function SoloAdmin({ cargando, children }: { cargando: string; children: ReactNode }) {
  return (
    <Suspense fallback={<Cargando texto={cargando} />}>
      <Protegido rol="ADMIN">{children}</Protegido>
    </Suspense>
  );
}
