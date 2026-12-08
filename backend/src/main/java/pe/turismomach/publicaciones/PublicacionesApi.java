package pe.turismomach.publicaciones;

import java.util.Optional;
import java.util.UUID;

/** Lo único del módulo publicaciones que pueden usar los demás módulos (hoy, la moderación). */
public interface PublicacionesApi {

    /** La publicación, aunque esté oculta; vacío si no existe. */
    Optional<PublicacionInfo> publicacion(UUID publicacionId);

    /** La oculta para todos (acción de moderación). */
    void ocultar(UUID publicacionId);
}
