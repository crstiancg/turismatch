package pe.turismomach.compartido.almacenamiento;

import java.io.InputStream;

/**
 * Guarda y entrega archivos sin que los módulos sepan dónde viven (disco local en desarrollo,
 * S3 en producción; ver {@link AlmacenamientoProperties}). En la base de datos se guarda solo
 * la clave, nunca la URL: así cambiar de almacenamiento o de CDN no obliga a migrar datos.
 *
 * <ul>
 *   <li><b>Públicos</b>: fotos de lugares, ofertas y perfiles. Se sirven por URL directa.</li>
 *   <li><b>Privados</b>: documentos de identidad. Nunca tienen URL: solo se leen desde el backend,
 *       en endpoints que exigen permiso.</li>
 * </ul>
 */
public interface AlmacenamientoArchivos {

    /**
     * Guarda un archivo público y devuelve su clave (p. ej. {@code lugares/1f3c…e9.jpg}).
     *
     * @param carpeta   minúsculas, números, guiones y {@code /} (p. ej. {@code lugares})
     * @param extension minúsculas y números, sin punto (p. ej. {@code jpg})
     */
    String guardarPublico(String carpeta, String extension, String contentType, InputStream contenido, long tamano);

    /** URL desde la que el navegador descarga un archivo público. */
    String urlPublica(String clave);

    void eliminarPublico(String clave);

    /** Guarda un archivo privado (sin URL pública) y devuelve su clave. */
    String guardarPrivado(String carpeta, String extension, String contentType, InputStream contenido, long tamano);

    /** Abre un archivo privado. Quien llama debe cerrar el {@code InputStream}. */
    ArchivoPrivado leerPrivado(String clave);

    void eliminarPrivado(String clave);

    /** true si el almacenamiento responde (lo usa el estado del sistema). */
    boolean disponible();

    /** Texto corto para diagnósticos: dónde se están guardando los archivos. */
    String descripcion();

    record ArchivoPrivado(InputStream contenido, String contentType, long tamano) {}
}
