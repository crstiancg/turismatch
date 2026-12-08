package pe.turismomach.publicaciones.infrastructure;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.turismomach.publicaciones.domain.Publicacion;

import java.util.UUID;

public interface PublicacionRepository extends JpaRepository<Publicacion, UUID> {

    /** Las visibles de un anfitrión (usa el índice parcial {@code ix_publicacion_anfitrion}). */
    Page<Publicacion> findByAnfitrionIdAndOcultaFalse(UUID anfitrionId, Pageable pageable);
}
