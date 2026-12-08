package pe.turismomach.moderacion.application.objetivos;

import pe.turismomach.moderacion.domain.AccionModeracion;
import pe.turismomach.moderacion.domain.TipoReporte;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Lo que la moderación sabe hacer con un tipo de objeto reportado. Hay una implementación por
 * tipo: para reportar algo nuevo se agrega una clase, sin tocar el servicio.
 */
public interface ObjetivoReportable {

    TipoReporte tipo();

    /** Vista previa del contenido, o vacío si el objeto no existe. */
    Optional<String> contenido(UUID objetivoId);

    /** Foto del contenido, si la tiene (p. ej. una publicación): la cola la muestra junto al texto. */
    default Optional<String> foto(UUID objetivoId) {
        return Optional.empty();
    }

    /** Cuenta responsable del contenido (la que se suspendería). */
    Optional<UUID> responsable(UUID objetivoId);

    List<AccionModeracion> accionesPosibles();

    /** Aplica una acción de contenido (ocultar, cancelar). La suspensión la hace el servicio. */
    void aplicar(AccionModeracion accion, UUID objetivoId, String motivo, UUID adminId);
}
