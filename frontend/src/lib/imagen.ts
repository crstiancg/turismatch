/**
 * Reduce una foto antes de subirla (máx. 2000 px de lado, JPEG): una foto de celular pasa de
 * ~5 MB a ~500 KB, algo que se nota con mala señal. Al redibujarla se pierden los metadatos
 * EXIF, incluida la ubicación GPS. Si el navegador no puede procesarla, se sube la original.
 *
 * Con `siempreRedibujar`, la versión redibujada se usa aunque pese más que la original: es lo que
 * garantiza quitar la ubicación de una foto que se va a publicar.
 */
export async function reducirImagen(archivo: File, ladoMaximo = 2000, calidad = 0.85, siempreRedibujar = false): Promise<File> {
  if (!archivo.type.startsWith("image/")) return archivo;
  try {
    const bitmap = await createImageBitmap(archivo, { imageOrientation: "from-image" });
    const escala = Math.min(1, ladoMaximo / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((listo) => canvas.toBlob(listo, "image/jpeg", calidad));
    if (!blob || (!siempreRedibujar && blob.size >= archivo.size)) return archivo;
    return new File([blob], `${archivo.name.replace(/\.[^.]+$/, "")}.jpg`, { type: "image/jpeg" });
  } catch {
    return archivo;
  }
}

export const TIPOS_IMAGEN = "image/jpeg,image/png,image/webp";
export const MAXIMO_IMAGEN_BYTES = 8 * 1024 * 1024;
