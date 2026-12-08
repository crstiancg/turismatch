/**
 * Comparte un enlace: en el celular abre la hoja de compartir del sistema (WhatsApp, etc.); en escritorio,
 * donde esa hoja es incómoda o no existe, lo copia y avisa con `alCopiar`.
 */
export async function compartirEnlace({ url, titulo, alCopiar }: { url: string; titulo: string; alCopiar: () => void }) {
  if ("share" in navigator && window.matchMedia("(pointer: coarse)").matches) {
    // Si la persona cierra la hoja sin elegir nada, el navegador rechaza la promesa: no es un error.
    await navigator.share({ url, title: titulo }).catch(() => undefined);
    return;
  }
  await navigator.clipboard.writeText(url);
  alCopiar();
}
