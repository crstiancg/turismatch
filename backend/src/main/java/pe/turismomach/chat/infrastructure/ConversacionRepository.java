package pe.turismomach.chat.infrastructure;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import pe.turismomach.chat.domain.Conversacion;

import java.util.UUID;

public interface ConversacionRepository extends JpaRepository<Conversacion, UUID> {

    boolean existsBySolicitudId(UUID solicitudId);

    @Query("""
            select c from Conversacion c where c.viajeroId = :cuentaId or c.anfitrionId = :cuentaId
            order by coalesce(c.ultimoMensajeEn, c.createdAt) desc""")
    Page<Conversacion> deParticipante(UUID cuentaId, Pageable pageable);
}
