/** Error de la API con el mensaje (ya en español) que manda el backend y los errores por campo. */
export class ErrorApi extends Error {
  constructor(
    readonly status: number,
    mensaje: string,
    readonly campos: Readonly<Record<string, string>> = {},
  ) {
    super(mensaje);
    this.name = "ErrorApi";
  }
}

type Resultado<E> = { data?: E; error?: unknown; response: Response };

const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

function aErrorApi(status: number, cuerpo: unknown): ErrorApi {
  if (!esObjeto(cuerpo)) return new ErrorApi(status, "");
  const mensaje = typeof cuerpo.message === "string" ? cuerpo.message : "";
  const campos: Record<string, string> = {};
  if (esObjeto(cuerpo.data)) {
    for (const [campo, texto] of Object.entries(cuerpo.data)) if (typeof texto === "string") campos[campo] = texto;
  }
  return new ErrorApi(status, mensaje, campos);
}

/** Devuelve `data` del envoltorio `ApiResponse`, o lanza {@link ErrorApi}. */
export function datos<T>(r: Resultado<{ data?: T }>): T {
  if (r.error !== undefined || !r.response.ok) throw aErrorApi(r.response.status, r.error);
  if (r.data?.data === undefined) throw new ErrorApi(r.response.status, "");
  return r.data.data;
}

/** Para respuestas sin datos (`ApiResponse<Void>`): solo comprueba que salió bien. */
export function confirmar(r: Resultado<unknown>): void {
  if (r.error !== undefined || !r.response.ok) throw aErrorApi(r.response.status, r.error);
}

/** Mensaje para mostrar: el del backend si lo hay; si no (sin conexión, 500…), el genérico. */
export function mensajeDeError(error: unknown, generico: string): string {
  return error instanceof ErrorApi && error.message && error.status < 500 ? error.message : generico;
}
