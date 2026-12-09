package pe.turismomach.solicitudes.infrastructure;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import pe.turismomach.solicitudes.domain.EstadoSolicitud;
import pe.turismomach.solicitudes.domain.Solicitud;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SolicitudRepository extends JpaRepository<Solicitud, UUID> {

    Page<Solicitud> findByViajeroId(UUID viajeroId, Pageable pageable);

    Page<Solicitud> findByViajeroIdAndEstadoIn(UUID viajeroId, Collection<EstadoSolicitud> estados, Pageable pageable);

    Page<Solicitud> findByAnfitrionId(UUID anfitrionId, Pageable pageable);

    Page<Solicitud> findByAnfitrionIdAndEstadoIn(UUID anfitrionId, Collection<EstadoSolicitud> estados, Pageable pageable);

    boolean existsByOfertaIdAndViajeroIdAndEstadoIn(UUID ofertaId, UUID viajeroId, Collection<EstadoSolicitud> estados);

    List<Solicitud> findByOfertaIdAndEstadoIn(UUID ofertaId, Collection<EstadoSolicitud> estados);

    List<Solicitud> findByOfertaIdAndEstadoInOrderByRespondidaEnAscIdAsc(UUID ofertaId, Collection<EstadoSolicitud> estados);

    Optional<Solicitud> findFirstByOfertaIdAndViajeroIdOrderByCreatedAtDesc(UUID ofertaId, UUID viajeroId);

    @Query("select s.estado, count(s) from Solicitud s group by s.estado")
    List<Object[]> contarPorEstado();
}
