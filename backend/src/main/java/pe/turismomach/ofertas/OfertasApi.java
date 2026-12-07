package pe.turismomach.ofertas;

import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/** Lo único del módulo ofertas que pueden usar los demás módulos. */
public interface OfertasApi {

    Optional<OfertaResumen> resumen(UUID ofertaId);

    Map<UUID, OfertaResumen> resumenes(Collection<UUID> ofertaIds);

    /**
     * Reserva cupos de forma atómica: solo si la oferta está publicada, no empezó y alcanzan los
     * cupos. Seguro ante solicitudes simultáneas (un único UPDATE condicional).
     *
     * @return false si no se pudo (sin cupos, cancelada o ya empezó)
     */
    boolean reservarCupos(UUID ofertaId, int personas);

    /** Devuelve cupos (cancelación de una solicitud aceptada). Nunca deja el contador en negativo. */
    void liberarCupos(UUID ofertaId, int personas);

    /** Cancelación decidida por el admin (moderación). Publica {@link OfertaCancelada}. */
    void cancelarPorModeracion(UUID ofertaId, String motivo, UUID adminId);

    long contarPublicadasFuturas();
}
