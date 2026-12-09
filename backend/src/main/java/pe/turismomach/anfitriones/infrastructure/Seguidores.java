package pe.turismomach.anfitriones.infrastructure;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/** Quién sigue a qué anfitrión (tabla {@code anfitrion_seguidor}). */
@Repository
@RequiredArgsConstructor
public class Seguidores {

    private final NamedParameterJdbcTemplate jdbc;

    /** Idempotente: seguir dos veces no falla ni duplica. */
    public void seguir(UUID anfitrionId, UUID seguidorId) {
        jdbc.update("""
                insert into anfitrion_seguidor (anfitrion_id, seguidor_id) values (:anfitrion, :seguidor)
                on conflict do nothing""", parametros(anfitrionId, seguidorId));
    }

    public void dejar(UUID anfitrionId, UUID seguidorId) {
        jdbc.update("delete from anfitrion_seguidor where anfitrion_id = :anfitrion and seguidor_id = :seguidor",
                parametros(anfitrionId, seguidorId));
    }

    public boolean sigue(UUID anfitrionId, UUID seguidorId) {
        Boolean si = jdbc.queryForObject("""
                select exists (select 1 from anfitrion_seguidor where anfitrion_id = :anfitrion and seguidor_id = :seguidor)""",
                parametros(anfitrionId, seguidorId), Boolean.class);
        return Boolean.TRUE.equals(si);
    }

    /** Los anfitriones (activos o no) que sigue una cuenta. */
    public List<UUID> seguidosPor(UUID seguidorId) {
        return jdbc.queryForList("select anfitrion_id from anfitrion_seguidor where seguidor_id = :seguidor",
                new MapSqlParameterSource("seguidor", seguidorId), UUID.class);
    }

    /** Cuántos seguidores tiene cada anfitrión, en una sola consulta (los que no tienen, no aparecen). */
    public Map<UUID, Long> contar(Collection<UUID> anfitriones) {
        if (anfitriones.isEmpty()) return Map.of();
        Map<UUID, Long> cuenta = new HashMap<>();
        jdbc.query("""
                select anfitrion_id, count(*) as n from anfitrion_seguidor
                where anfitrion_id in (:anfitriones) group by anfitrion_id""",
                new MapSqlParameterSource("anfitriones", anfitriones),
                rs -> { cuenta.put(rs.getObject("anfitrion_id", UUID.class), rs.getLong("n")); });
        return cuenta;
    }

    /** De estos anfitriones, a cuáles sigue la cuenta. */
    public Set<UUID> seguidosEntre(UUID seguidorId, Collection<UUID> anfitriones) {
        if (anfitriones.isEmpty()) return Set.of();
        return jdbc.queryForList("""
                select anfitrion_id from anfitrion_seguidor
                where seguidor_id = :seguidor and anfitrion_id in (:anfitriones)""",
                new MapSqlParameterSource("seguidor", seguidorId).addValue("anfitriones", anfitriones), UUID.class)
                .stream().collect(Collectors.toSet());
    }

    private static MapSqlParameterSource parametros(UUID anfitrionId, UUID seguidorId) {
        return new MapSqlParameterSource("anfitrion", anfitrionId).addValue("seguidor", seguidorId);
    }
}
