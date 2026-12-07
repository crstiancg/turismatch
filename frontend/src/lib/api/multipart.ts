/**
 * Arma el FormData de un envío multipart. Se usa con `bodySerializer` de openapi-fetch,
 * que entonces deja que el navegador ponga el Content-Type con su boundary.
 */
export function formulario(valores: Record<string, Blob | string | readonly string[] | undefined>): FormData {
  const fd = new FormData();
  for (const [clave, valor] of Object.entries(valores)) {
    if (valor === undefined) continue;
    if (typeof valor === "string" || valor instanceof Blob) fd.append(clave, valor);
    else for (const v of valor) fd.append(clave, v);
  }
  return fd;
}
