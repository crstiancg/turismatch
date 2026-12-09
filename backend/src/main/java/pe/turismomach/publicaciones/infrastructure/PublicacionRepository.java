package pe.turismomach.publicaciones.infrastructure;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import pe.turismomach.publicaciones.domain.Publicacion;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface PublicacionRepository extends JpaRepository<Publicacion, UUID> {

    /** Las visibles de un anfitrión (usa el índice parcial {@code ix_publicacion_anfitrion}). */
    Page<Publicacion> findByAnfitrionIdAndOcultaFalse(UUID anfitrionId, Pageable pageable);

    /** Las visibles de todos, para el inicio (usa el índice parcial {@code ix_publicacion_recientes}). */
    Page<Publicacion> findByOcultaFalse(Pageable pageable);

    /**
     * «Para ti»: las de los anfitriones que la persona sigue cuentan como si fueran 3 días más nuevas, así suben
     * sin tapar del todo lo reciente de los demás. La lista nunca va vacía.
     */
    @Query(value = """
            select p.* from publicacion p
            where not p.oculta
            order by case when p.anfitrion_id in (:seguidos) then p.created_at + interval '3 days' else p.created_at end desc,
                     p.id desc""",
            countQuery = "select count(*) from publicacion p where not p.oculta",
            nativeQuery = true)
    Page<Publicacion> paraTi(Collection<UUID> seguidos, Pageable pageable);

    /** La primera foto de una publicación, para las portadas de la búsqueda de anfitriones. */
    interface Portada {
        UUID getAnfitrionId();
        UUID getPublicacionId();
        String getClave();
    }

    /** Las 4 publicaciones visibles más nuevas de cada anfitrión pedido, con su primera foto. */
    @Query(value = """
            select x.anfitrion_id as anfitrionId, x.id as publicacionId, x.clave as clave from (
                select p.anfitrion_id, p.id, f.clave,
                       row_number() over (partition by p.anfitrion_id order by p.created_at desc, p.id desc) as n
                from publicacion p
                join lateral (select pf.clave from publicacion_foto pf where pf.publicacion_id = p.id
                              order by pf.orden limit 1) f on true
                where not p.oculta and p.anfitrion_id in (:anfitriones)
            ) x
            where x.n <= 4
            order by x.anfitrion_id, x.n""", nativeQuery = true)
    List<Portada> portadas(Collection<UUID> anfitriones);

    /** «Siguiendo»: solo las de los anfitriones que la persona sigue. */
    Page<Publicacion> findByAnfitrionIdInAndOcultaFalse(Collection<UUID> anfitriones, Pageable pageable);
}
