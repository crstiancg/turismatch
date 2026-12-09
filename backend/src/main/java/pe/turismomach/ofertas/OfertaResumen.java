package pe.turismomach.ofertas;

import org.jspecify.annotations.Nullable;

import java.time.Instant;
import java.util.UUID;

/**
 * Lo que otros módulos necesitan de una oferta.
 *
 * @param estado  BORRADOR, PUBLICADA o CANCELADA
 * @param fotoUrl la primera foto de la oferta o, si no tiene, la del lugar (null si ninguno tiene)
 */
public record OfertaResumen(UUID id, String titulo, UUID anfitrionId, UUID lugarId, String lugarNombre, String zonaHoraria,
                            Instant inicio, int duracionMin, String estado, int cuposDisponibles, @Nullable String fotoUrl) {

    public Instant fin() {
        return inicio.plusSeconds(duracionMin * 60L);
    }
}
