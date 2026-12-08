package pe.turismomach.publicaciones.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.turismomach.publicaciones.domain.PublicacionFoto;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface PublicacionFotoRepository extends JpaRepository<PublicacionFoto, UUID> {

    List<PublicacionFoto> findByPublicacionIdOrderByOrdenAsc(UUID publicacionId);

    /** Las fotos de una página entera de publicaciones en una sola consulta (sin N+1). */
    List<PublicacionFoto> findByPublicacionIdInOrderByOrdenAsc(Collection<UUID> publicacionIds);
}
