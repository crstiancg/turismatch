package pe.turismomach.anfitriones.infrastructure;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import pe.turismomach.anfitriones.domain.Anfitrion;

import java.util.UUID;

public interface AnfitrionRepository extends JpaRepository<Anfitrion, UUID> {

    boolean existsByCuentaIdAndActivoTrue(UUID cuentaId);

    long countByActivoTrue();

    @Query("select a from Anfitrion a where a.activo = true and :lugarId member of a.lugares")
    Page<Anfitrion> activosQueConocen(UUID lugarId, Pageable pageable);

    Page<Anfitrion> findByActivoTrue(Pageable pageable);
}
