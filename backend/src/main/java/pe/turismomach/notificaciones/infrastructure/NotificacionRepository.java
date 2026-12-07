package pe.turismomach.notificaciones.infrastructure;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import pe.turismomach.notificaciones.domain.Notificacion;
import pe.turismomach.notificaciones.domain.TipoNotificacion;

import java.time.Instant;
import java.util.UUID;

public interface NotificacionRepository extends JpaRepository<Notificacion, UUID> {

    Page<Notificacion> findByCuentaId(UUID cuentaId, Pageable pageable);

    long countByCuentaIdAndLeidaEnIsNull(UUID cuentaId);

    boolean existsByCuentaIdAndTipoAndReferenciaIdAndLeidaEnIsNull(UUID cuentaId, TipoNotificacion tipo, UUID referenciaId);

    @Modifying
    @Query("update Notificacion n set n.leidaEn = :ahora where n.cuentaId = :cuentaId and n.leidaEn is null")
    int marcarTodasLeidas(UUID cuentaId, Instant ahora);
}
