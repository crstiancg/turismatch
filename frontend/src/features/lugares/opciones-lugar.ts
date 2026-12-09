import type { OpcionDesplegable } from "@/components/ui/desplegable";
import type { Esquemas } from "@/lib/api/cliente";

/**
 * Los lugares del catálogo como opciones de un {@link Desplegable}: con su foto, la ciudad debajo y agrupados por
 * región. Con `vacio`, la primera opción es "sin lugar" (valor ""). El valor es el id o el slug, según `clave`.
 */
export function opcionesDeLugar(
  lugares: readonly Esquemas["LugarTarjeta"][] | undefined,
  { vacio, clave = "id" }: { vacio?: string; clave?: "id" | "slug" } = {},
): OpcionDesplegable[] {
  const ordenados = [...(lugares ?? [])].sort((a, b) => a.region.localeCompare(b.region) || a.nombre.localeCompare(b.nombre));
  return [
    ...(vacio ? [{ valor: "", etiqueta: vacio }] : []),
    ...ordenados.map((l) => ({ valor: l[clave], etiqueta: l.nombre, detalle: l.ciudad, imagen: l.fotoUrl, grupo: l.region })),
  ];
}
