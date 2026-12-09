package pe.turismomach.lugares.infrastructure;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

/**
 * Consultas de lectura con SQL nativo: búsqueda por texto (sin tildes y tolerante a errores,
 * con pg_trgm), cercanía con PostGIS y la primera foto de cada lugar, todo en una consulta.
 */
@Repository
@RequiredArgsConstructor
public class ConsultaLugares {

    private final NamedParameterJdbcTemplate jdbc;

    public record Filtro(String texto, String ciudadSlug, String categoria, Double lat, Double lng, Double radioKm,
                         String estado) {}

    public record Fila(UUID id, String slug, String nombre, String resumen, String categoria, String estado,
                       UUID ciudadId, String ciudad, String zonaHoraria, String region, double latitud, double longitud,
                       Integer altitudM, String fotoClave, Double distanciaKm) {}

    public record Pagina(List<Fila> filas, long total) {}

    private static final String SELECT = """
            select l.id, l.slug, l.nombre, l.resumen, l.categoria, l.estado, l.latitud, l.longitud, l.altitud_m,
                   c.id as ciudad_id, c.nombre as ciudad, c.zona_horaria, r.nombre as region,
                   (select f.clave from lugar_foto f where f.lugar_id = l.id order by f.orden, f.created_at limit 1) as foto
            """;

    private static final String DESDE = " from lugar l join ciudad c on c.id = l.ciudad_id join region r on r.id = c.region_id";

    public Pagina buscar(Filtro f, int pagina, int tamano) {
        MapSqlParameterSource p = new MapSqlParameterSource();
        StringBuilder where = new StringBuilder(" where 1 = 1");
        String distancia = "null::double precision";
        String orden = "l.nombre";

        if (f.estado() != null) {
            where.append(" and l.estado = :estado");
            p.addValue("estado", f.estado());
        }
        if (f.ciudadSlug() != null && !f.ciudadSlug().isBlank()) {
            where.append(" and c.slug = :ciudad");
            p.addValue("ciudad", f.ciudadSlug());
        }
        if (f.categoria() != null) {
            where.append(" and l.categoria = :categoria");
            p.addValue("categoria", f.categoria());
        }
        if (f.lat() != null && f.lng() != null) {
            p.addValue("lat", f.lat()).addValue("lng", f.lng());
            String punto = "ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography";
            distancia = "ST_Distance(l.ubicacion, " + punto + ") / 1000";
            orden = "distancia_km";
            if (f.radioKm() != null) {
                where.append(" and ST_DWithin(l.ubicacion, ").append(punto).append(", :radio)");
                p.addValue("radio", f.radioKm() * 1000);
            }
        }
        if (f.texto() != null && !f.texto().isBlank()) {
            // `%` (similitud trigram) usa el índice GIN y tolera errores de tipeo; el LIKE cubre
            // búsquedas por una parte del nombre o del resumen.
            where.append("""
                     and (inmutable_unaccent(lower(l.nombre)) %% inmutable_unaccent(lower(:texto))
                          or inmutable_unaccent(lower(l.nombre)) like '%%' || inmutable_unaccent(lower(:texto)) || '%%'
                          or inmutable_unaccent(lower(l.resumen)) like '%%' || inmutable_unaccent(lower(:texto)) || '%%'
                          or inmutable_unaccent(lower(c.nombre)) like '%%' || inmutable_unaccent(lower(:texto)) || '%%')
                    """.formatted());
            p.addValue("texto", f.texto().trim());
            if (f.lat() == null) {
                orden = "similarity(inmutable_unaccent(lower(l.nombre)), inmutable_unaccent(lower(:texto))) desc, l.nombre";
            }
        }

        Long total = jdbc.queryForObject("select count(*)" + DESDE + where, p, Long.class);
        p.addValue("limite", tamano).addValue("desplazamiento", (long) pagina * tamano);
        List<Fila> filas = jdbc.query(SELECT + ", " + distancia + " as distancia_km" + DESDE + where
                + " order by " + orden + " limit :limite offset :desplazamiento", p, ConsultaLugares::fila);
        return new Pagina(filas, total == null ? 0 : total);
    }

    /** Todos los publicados para el mapa (el catálogo es curado: cientos, no millones). */
    public List<Fila> paraMapa() {
        return jdbc.query(SELECT + ", null::double precision as distancia_km" + DESDE
                + " where l.estado = 'PUBLICADO' order by l.nombre limit 2000", new MapSqlParameterSource(), ConsultaLugares::fila);
    }

    public List<UUID> idsCerca(double lat, double lng, double radioKm) {
        return jdbc.queryForList("""
                select l.id from lugar l
                where l.estado = 'PUBLICADO'
                  and ST_DWithin(l.ubicacion, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :radio)""",
                new MapSqlParameterSource().addValue("lat", lat).addValue("lng", lng).addValue("radio", radioKm * 1000),
                UUID.class);
    }

    public List<UUID> idsEnRegion(String regionSlug) {
        return jdbc.queryForList("""
                select l.id from lugar l join ciudad c on c.id = l.ciudad_id join region r on r.id = c.region_id
                where l.estado = 'PUBLICADO' and r.slug = :region""",
                new MapSqlParameterSource("region", regionSlug), UUID.class);
    }

    public List<Fila> porIds(Collection<UUID> ids) {
        if (ids.isEmpty()) return List.of();
        return jdbc.query(SELECT + ", null::double precision as distancia_km" + DESDE + " where l.id in (:ids)",
                new MapSqlParameterSource("ids", ids), ConsultaLugares::fila);
    }

    private static Fila fila(ResultSet rs, int i) throws SQLException {
        return new Fila(
                rs.getObject("id", UUID.class), rs.getString("slug"), rs.getString("nombre"), rs.getString("resumen"),
                rs.getString("categoria"), rs.getString("estado"), rs.getObject("ciudad_id", UUID.class),
                rs.getString("ciudad"), rs.getString("zona_horaria"), rs.getString("region"),
                rs.getDouble("latitud"), rs.getDouble("longitud"),
                (Integer) rs.getObject("altitud_m"), rs.getString("foto"),
                (Double) rs.getObject("distancia_km"));
    }
}
