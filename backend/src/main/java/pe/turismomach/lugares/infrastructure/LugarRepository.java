package pe.turismomach.lugares.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.turismomach.lugares.domain.EstadoLugar;
import pe.turismomach.lugares.domain.Lugar;

import java.util.Optional;
import java.util.UUID;

public interface LugarRepository extends JpaRepository<Lugar, UUID> {
    Optional<Lugar> findBySlug(String slug);
    Optional<Lugar> findBySlugAndEstado(String slug, EstadoLugar estado);
    boolean existsBySlug(String slug);
    long countByEstado(EstadoLugar estado);
}
