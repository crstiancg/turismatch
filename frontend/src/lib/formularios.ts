import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import { ErrorApi, mensajeDeError } from "@/lib/api/errores";

/**
 * Lleva los errores de validación del backend (`data: {campo: mensaje}`) a los campos del
 * formulario. Si el error no es de un campo conocido, lo muestra como aviso.
 */
export function mostrarErrorDeEnvio<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>, campos: readonly Path<T>[], generico: string) {
  const esCampo = (c: string): c is Path<T> => (campos as readonly string[]).includes(c);
  if (error instanceof ErrorApi) {
    const propios = Object.entries(error.campos).filter(([c]) => esCampo(c));
    for (const [campo, mensaje] of propios) if (esCampo(campo)) setError(campo, { message: mensaje });
    if (propios.length > 0) return;
  }
  toast.error(mensajeDeError(error, generico));
}

/** Volver solo a rutas internas (evita `?volver=https://otro-sitio`). */
export function destinoSeguro(volver: string | null, porDefecto: string): string {
  return volver && volver.startsWith("/") && !volver.startsWith("//") ? volver : porDefecto;
}
