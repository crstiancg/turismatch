package pe.turismomach.compartido.texto;

import java.text.Normalizer;
import java.util.Locale;

/** Convierte un texto en un identificador legible para URLs: "Lago Titicaca" → "lago-titicaca". */
public final class Slugs {

    private Slugs() {}

    public static String de(String texto) {
        String sinTildes = Normalizer.normalize(texto, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        String slug = sinTildes.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-+|-+$)", "");
        return slug.length() > 80 ? slug.substring(0, 80).replaceAll("-+$", "") : slug;
    }
}
