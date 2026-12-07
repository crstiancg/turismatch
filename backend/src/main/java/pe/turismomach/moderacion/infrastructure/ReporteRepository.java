package pe.turismomach.moderacion.infrastructure;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.turismomach.moderacion.domain.EstadoReporte;
import pe.turismomach.moderacion.domain.Reporte;
import pe.turismomach.moderacion.domain.TipoReporte;

import java.util.UUID;

public interface ReporteRepository extends JpaRepository<Reporte, UUID> {

    Page<Reporte> findByEstado(EstadoReporte estado, Pageable pageable);

    boolean existsByReportanteIdAndTipoAndObjetivoIdAndEstado(UUID reportanteId, TipoReporte tipo, UUID objetivoId, EstadoReporte estado);

    long countByEstado(EstadoReporte estado);

    long countByTipoAndObjetivoIdAndEstado(TipoReporte tipo, UUID objetivoId, EstadoReporte estado);
}
