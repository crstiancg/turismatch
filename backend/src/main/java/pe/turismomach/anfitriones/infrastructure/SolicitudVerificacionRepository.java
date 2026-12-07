package pe.turismomach.anfitriones.infrastructure;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import pe.turismomach.anfitriones.domain.EstadoVerificacion;
import pe.turismomach.anfitriones.domain.SolicitudVerificacion;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SolicitudVerificacionRepository extends JpaRepository<SolicitudVerificacion, UUID> {

    Optional<SolicitudVerificacion> findFirstByCuentaIdOrderByCreatedAtDesc(UUID cuentaId);

    boolean existsByCuentaIdAndEstado(UUID cuentaId, EstadoVerificacion estado);

    Page<SolicitudVerificacion> findByEstado(EstadoVerificacion estado, Pageable pageable);

    long countByEstado(EstadoVerificacion estado);

    @Query("""
            select s from SolicitudVerificacion s
            where s.estado <> pe.turismomach.anfitriones.domain.EstadoVerificacion.PENDIENTE
              and s.revisadoEn < :limite and (s.dniClave is not null or s.selfieClave is not null)""")
    List<SolicitudVerificacion> conDocumentosVencidos(Instant limite);
}
