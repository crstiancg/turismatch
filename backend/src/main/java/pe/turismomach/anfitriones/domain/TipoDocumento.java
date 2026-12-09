package pe.turismomach.anfitriones.domain;

import java.util.regex.Pattern;

/** Documento con el que se verifica a un anfitrión. Cada uno con su formato, para atrapar errores de tipeo. */
public enum TipoDocumento {
    /** DNI peruano: 8 dígitos. */
    DNI("\\d{8}"),
    /** Carné de extranjería: 9 a 12 dígitos. */
    CE("\\d{9,12}"),
    PASAPORTE("[A-Z0-9]{6,12}");

    private final Pattern formato;

    TipoDocumento(String formato) {
        this.formato = Pattern.compile(formato);
    }

    /** El número limpio (sin espacios ni guiones, en mayúsculas) si tiene el formato del tipo; si no, null. */
    public String normalizar(String numero) {
        String limpio = numero.replaceAll("[\\s.-]", "").toUpperCase();
        return formato.matcher(limpio).matches() ? limpio : null;
    }
}
