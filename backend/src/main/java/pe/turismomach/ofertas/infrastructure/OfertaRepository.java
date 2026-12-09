package pe.turismomach.ofertas.infrastructure;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import pe.turismomach.ofertas.domain.EstadoOferta;
import pe.turismomach.ofertas.domain.Oferta;

import java.time.Instant;
import java.util.Collection;
import java.util.UUID;

public interface OfertaRepository extends JpaRepository<Oferta, UUID>, JpaSpecificationExecutor<Oferta> {

    Page<Oferta> findByAnfitrionId(UUID anfitrionId, Pageable pageable);

    /**
     * Próximas salidas publicadas ordenadas para una persona. Puntaje:
     * primero todas las de anfitriones que sigue; luego, dentro de cada grupo, 3 por cada categoría de la salida que le
     * gusta, 2 si el lugar está en su región y 1 si es pronto (antes de {@code pronto}). A igual puntaje, la más cercana
     * en fecha. Seguir va aparte y no como puntos: una salida ajena que coincide mucho con sus gustos nunca debe pasar a
     * una de alguien que sigue. Las listas nunca van vacías.
     */
    @Query(value = """
            select o.* from oferta o
            where o.estado = 'PUBLICADA' and o.inicio > :ahora
            order by case when o.anfitrion_id in (:seguidos) then 0 else 1 end,
                     3 * (select count(*) from oferta_categoria oc where oc.oferta_id = o.id and oc.categoria in (:intereses))
                     + case when o.lugar_id in (:lugaresCerca) then 2 else 0 end
                     + case when o.inicio < :pronto then 1 else 0 end desc,
                     o.inicio, o.id""",
            countQuery = "select count(*) from oferta o where o.estado = 'PUBLICADA' and o.inicio > :ahora",
            nativeQuery = true)
    Page<Oferta> paraTi(Instant ahora, Instant pronto, Collection<String> intereses, Collection<UUID> lugaresCerca,
                        Collection<UUID> seguidos, Pageable pageable);

    /** Próximas salidas publicadas de los anfitriones que la persona sigue (pestaña «Siguiendo»). */
    Page<Oferta> findByEstadoAndInicioAfterAndAnfitrionIdIn(EstadoOferta estado, Instant ahora, Collection<UUID> anfitriones,
                                                            Pageable pageable);

    long countByEstadoAndInicioAfter(EstadoOferta estado, Instant ahora);

    /**
     * Reserva atómica: la condición y el incremento van en el mismo UPDATE, así dos solicitudes
     * simultáneas nunca sobrepasan los cupos. Sube la versión para que una edición concurrente falle.
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update Oferta o set o.cuposReservados = o.cuposReservados + :personas, o.version = o.version + 1
            where o.id = :id and o.estado = pe.turismomach.ofertas.domain.EstadoOferta.PUBLICADA
              and o.inicio > :ahora and o.cuposReservados + :personas <= o.cuposTotales""")
    int reservar(UUID id, int personas, Instant ahora);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update Oferta o set o.cuposReservados = case when o.cuposReservados < :personas then 0
                                                         else o.cuposReservados - :personas end,
                                o.version = o.version + 1
            where o.id = :id""")
    int liberar(UUID id, int personas);
}
