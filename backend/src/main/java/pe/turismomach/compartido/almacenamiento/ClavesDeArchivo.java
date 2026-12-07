package pe.turismomach.compartido.almacenamiento;

import java.util.UUID;
import java.util.regex.Pattern;

/**
 * Arma y valida claves de archivo. La clave se genera aquí, nunca a partir del nombre que manda
 * el usuario: así no puede escapar de su carpeta ({@code ../}) ni pisar archivos ajenos.
 */
final class ClavesDeArchivo {

    private static final Pattern CARPETA = Pattern.compile("[a-z0-9-]+(/[a-z0-9-]+)*");
    private static final Pattern EXTENSION = Pattern.compile("[a-z0-9]{1,10}");
    private static final Pattern CLAVE = Pattern.compile("[a-z0-9-]+(/[a-z0-9-]+)*/[a-f0-9-]{36}\\.[a-z0-9]{1,10}");

    private ClavesDeArchivo() {}

    static String nueva(String carpeta, String extension) {
        if (carpeta == null || !CARPETA.matcher(carpeta).matches()) {
            throw new IllegalArgumentException("Carpeta de archivo inválida: " + carpeta);
        }
        if (extension == null || !EXTENSION.matcher(extension).matches()) {
            throw new IllegalArgumentException("Extensión de archivo inválida: " + extension);
        }
        return carpeta + "/" + UUID.randomUUID() + "." + extension;
    }

    static String validar(String clave) {
        if (clave == null || !CLAVE.matcher(clave).matches()) {
            throw new IllegalArgumentException("Clave de archivo inválida: " + clave);
        }
        return clave;
    }

    static String url(String base, String clave) {
        return base.replaceAll("/+$", "") + "/" + clave;
    }
}
