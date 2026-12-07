package pe.turismomach.resenas;

import java.util.Optional;
import java.util.UUID;

/** Lo único del módulo reseñas que pueden usar los demás módulos. */
public interface ResenasApi {

    Optional<ResenaInfo> resena(UUID resenaId);

    /** Moderación: la reseña deja de mostrarse y de contar en el promedio. */
    void ocultar(UUID resenaId);

    long contarResenas();
}
