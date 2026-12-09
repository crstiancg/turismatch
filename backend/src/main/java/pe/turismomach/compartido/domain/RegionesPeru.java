package pe.turismomach.compartido.domain;

import java.util.Set;

/**
 * Los departamentos del Perú (y el Callao), por slug. Coinciden con los slugs de las regiones del catálogo de
 * lugares ("arequipa", "puno"…): así el inicio puede priorizar las salidas cerca de quien es de ahí. La usan
 * [identidad] (de dónde es cada persona) y [anfitriones] (dónde vive quien pide ser anfitrión).
 */
public final class RegionesPeru {

    public static final Set<String> SLUGS = Set.of(
            "amazonas", "ancash", "apurimac", "arequipa", "ayacucho", "cajamarca", "callao", "cusco", "huancavelica",
            "huanuco", "ica", "junin", "la-libertad", "lambayeque", "lima", "loreto", "madre-de-dios", "moquegua",
            "pasco", "piura", "puno", "san-martin", "tacna", "tumbes", "ucayali");

    private RegionesPeru() {}
}
