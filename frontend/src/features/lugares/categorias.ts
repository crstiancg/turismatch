import type { Esquemas } from "@/lib/api/cliente";

export type Categoria = Esquemas["LugarTarjeta"]["categoria"];

export const CATEGORIAS = ["LAGO", "ISLA", "ARQUEOLOGIA", "MIRADOR", "PUEBLO", "IGLESIA", "MUSEO", "NATURALEZA"] as const satisfies readonly Categoria[];

export const esCategoria = (v: string | null): v is Categoria => v !== null && (CATEGORIAS as readonly string[]).includes(v);
