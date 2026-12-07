package pe.turismomach.lugares.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.turismomach.lugares.domain.Region;

import java.util.List;
import java.util.UUID;

public interface RegionRepository extends JpaRepository<Region, UUID> {
    List<Region> findAllByOrderByNombre();
    boolean existsBySlug(String slug);
}
