package pe.turismomach.lugares.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.turismomach.lugares.domain.Ciudad;

import java.util.List;
import java.util.UUID;

public interface CiudadRepository extends JpaRepository<Ciudad, UUID> {
    List<Ciudad> findAllByOrderByNombre();
    boolean existsBySlug(String slug);
}
