package pe.turismomach.ofertas.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.turismomach.ofertas.domain.OfertaFoto;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface OfertaFotoRepository extends JpaRepository<OfertaFoto, UUID> {
    List<OfertaFoto> findByOfertaIdOrderByOrdenAscCreatedAtAsc(UUID ofertaId);
    List<OfertaFoto> findByOfertaIdInOrderByOrdenAscCreatedAtAsc(Collection<UUID> ofertaIds);
    int countByOfertaId(UUID ofertaId);
}
