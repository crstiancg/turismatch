package pe.turismomach.ofertas;

import java.time.Instant;
import java.util.UUID;

/**
 * Lo que otros módulos necesitan de una oferta.
 *
 * @param estado BORRADOR, PUBLICADA o CANCELADA
 */
public record OfertaResumen(UUID id, String titulo, UUID anfitrionId, UUID lugarId, String lugarNombre, String zonaHoraria,
                            Instant inicio, int duracionMin, String estado, int cuposDisponibles) {

    public Instant fin() {
        return inicio.plusSeconds(duracionMin * 60L);
    }
}
