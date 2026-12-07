package pe.turismomach.chat.infrastructure;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import pe.turismomach.chat.domain.Mensaje;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface MensajeRepository extends JpaRepository<Mensaje, UUID> {

    List<Mensaje> findByConversacionIdAndCreatedAtBeforeOrderByCreatedAtDesc(UUID conversacionId, Instant antesDe, Pageable pageable);

    /** Último mensaje visible de cada conversación (vista previa de la bandeja). */
    @Query(value = """
            select distinct on (m.conversacion_id) m.* from mensaje m
            where m.conversacion_id in (:ids) and not m.oculto
            order by m.conversacion_id, m.created_at desc""", nativeQuery = true)
    List<Mensaje> ultimos(Collection<UUID> ids);

    String NO_LEIDOS = """
            from mensaje m join conversacion c on c.id = m.conversacion_id
            where m.autor_id <> :cuentaId and not m.oculto
              and ((c.viajero_id = :cuentaId and (c.viajero_leido_hasta is null or m.created_at > c.viajero_leido_hasta))
                or (c.anfitrion_id = :cuentaId and (c.anfitrion_leido_hasta is null or m.created_at > c.anfitrion_leido_hasta)))""";

    /** No leídos de una persona: mensajes del otro, visibles, posteriores a lo que ya leyó. */
    @Query(value = "select count(*) " + NO_LEIDOS, nativeQuery = true)
    long noLeidos(UUID cuentaId);

    /** Lo mismo, por conversación, en una sola consulta (para la bandeja). Filas: [conversacion_id, cantidad]. */
    @Query(value = "select m.conversacion_id, count(*) " + NO_LEIDOS + " and c.id in (:ids) group by m.conversacion_id",
            nativeQuery = true)
    List<Object[]> noLeidosPorConversacion(UUID cuentaId, Collection<UUID> ids);
}
