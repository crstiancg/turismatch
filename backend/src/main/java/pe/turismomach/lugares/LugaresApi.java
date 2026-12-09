package pe.turismomach.lugares;

import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/** Lo único del módulo lugares que pueden usar los demás módulos. */
public interface LugaresApi {

    /** Solo lugares publicados: un borrador no existe para el resto del sistema. */
    Optional<LugarResumen> publicado(UUID lugarId);

    /** Resúmenes de varios lugares (publicados o no) en una sola consulta. */
    Map<UUID, LugarResumen> resumenes(Collection<UUID> lugarIds);

    /** Ids de lugares publicados cuyo slug está en la lista (para filtrar por lugar en otros módulos). */
    Optional<UUID> idPorSlug(String slug);

    /** Lugares publicados a menos de {@code radioKm} de un punto (para buscar ofertas cerca). */
    java.util.List<UUID> idsCerca(double lat, double lng, double radioKm);

    /** Lugares publicados de una región (por slug, p. ej. "arequipa"), para recomendar salidas cerca de casa. */
    java.util.List<UUID> idsEnRegion(String regionSlug);

    long contarPublicados();
}
