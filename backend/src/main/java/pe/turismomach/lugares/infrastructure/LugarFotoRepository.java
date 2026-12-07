package pe.turismomach.lugares.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.turismomach.lugares.domain.LugarFoto;

import java.util.List;
import java.util.UUID;

public interface LugarFotoRepository extends JpaRepository<LugarFoto, UUID> {
    List<LugarFoto> findByLugarIdOrderByOrdenAscCreatedAtAsc(UUID lugarId);
    int countByLugarId(UUID lugarId);
}
