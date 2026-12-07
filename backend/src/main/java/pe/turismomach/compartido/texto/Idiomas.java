package pe.turismomach.compartido.texto;

import java.util.List;
import java.util.Set;

/** Idiomas que una persona puede declarar que habla (códigos ISO 639-1, y quechua/aimara). */
public final class Idiomas {

    public static final Set<String> SOPORTADOS = Set.of("es", "en", "qu", "ay", "pt", "fr", "de", "it");

    private Idiomas() {}

    /** Normaliza y descarta códigos desconocidos o repetidos. */
    public static List<String> normalizar(List<String> codigos) {
        if (codigos == null) return List.of();
        return codigos.stream().map(c -> c.trim().toLowerCase()).filter(SOPORTADOS::contains).distinct().toList();
    }
}
