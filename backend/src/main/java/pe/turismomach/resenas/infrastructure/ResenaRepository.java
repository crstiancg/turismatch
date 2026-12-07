package pe.turismomach.resenas.infrastructure;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import pe.turismomach.resenas.domain.Resena;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface ResenaRepository extends JpaRepository<Resena, UUID> {

    boolean existsBySolicitudId(UUID solicitudId);

    Page<Resena> findByAnfitrionIdAndOcultaFalse(UUID anfitrionId, Pageable pageable);

    List<Resena> findByAutorIdOrderByCreatedAtDesc(UUID autorId);

    /** [promedio, total] de las reseñas visibles. */
    @Query("select avg(r.estrellas), count(r) from Resena r where r.anfitrionId = :anfitrionId and r.oculta = false")
    List<Object[]> promedio(UUID anfitrionId);

    /** [anfitrionId, promedio, total] por cada anfitrión con reseñas visibles. */
    @Query("select r.anfitrionId, avg(r.estrellas), count(r) from Resena r where r.anfitrionId in :anfitriones and r.oculta = false group by r.anfitrionId")
    List<Object[]> promedios(Collection<UUID> anfitriones);
}
