package pe.turismomach.anfitriones.infrastructure;

import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.Nullable;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

/**
 * La búsqueda de anfitriones: primero los que viven en tu región, luego los que conocen lugares de tu región y
 * después el resto; dentro de cada grupo, los más seguidos primero.
 */
@Repository
@RequiredArgsConstructor
public class ConsultaAnfitriones {

    /** El grupo de cada anfitrión respecto de quien busca: 0 vive en su región, 1 conoce lugares de ella, 2 el resto. */
    public record Fila(UUID id, int grupo) {}

    public record Pagina(List<Fila> filas, long total) {}

    /** Los filtros. {@code ids}: solo estos (la búsqueda por nombre); {@code null} = sin filtro. */
    public record Filtro(@Nullable Collection<UUID> ids, @Nullable UUID lugarId, @Nullable String categoria,
                         @Nullable String region, Collection<UUID> lugaresDeLaRegion) {}

    private final NamedParameterJdbcTemplate jdbc;

    public Pagina buscar(Filtro f, int pagina, int tamano) {
        var p = new MapSqlParameterSource()
                .addValue("region", f.region() == null ? "" : f.region())
                .addValue("lugaresRegion", f.lugaresDeLaRegion().isEmpty() ? List.of(new UUID(0, 0)) : f.lugaresDeLaRegion())
                .addValue("limite", tamano)
                .addValue("desde", (long) pagina * tamano);
        StringBuilder donde = new StringBuilder("a.activo");
        if (f.ids() != null) {
            if (f.ids().isEmpty()) return new Pagina(List.of(), 0);
            donde.append(" and a.cuenta_id in (:ids)");
            p.addValue("ids", f.ids());
        }
        if (f.lugarId() != null) {
            donde.append(" and exists (select 1 from anfitrion_lugar l where l.cuenta_id = a.cuenta_id and l.lugar_id = :lugar)");
            p.addValue("lugar", f.lugarId());
        }
        if (f.categoria() != null) {
            donde.append(" and exists (select 1 from anfitrion_categoria c where c.cuenta_id = a.cuenta_id and c.categoria = :categoria)");
            p.addValue("categoria", f.categoria());
        }
        String grupo = """
                case when a.region = :region then 0
                     when exists (select 1 from anfitrion_lugar l where l.cuenta_id = a.cuenta_id and l.lugar_id in (:lugaresRegion)) then 1
                     else 2 end""";
        List<Fila> filas = jdbc.query("""
                select a.cuenta_id, %s as grupo
                from anfitrion a
                where %s
                order by grupo,
                         (select count(*) from anfitrion_seguidor s where s.anfitrion_id = a.cuenta_id) desc,
                         a.verificado_en, a.cuenta_id
                limit :limite offset :desde""".formatted(grupo, donde), p,
                (rs, i) -> new Fila(rs.getObject("cuenta_id", UUID.class), rs.getInt("grupo")));
        Long total = jdbc.queryForObject("select count(*) from anfitrion a where " + donde, p, Long.class);
        return new Pagina(filas, total == null ? 0 : total);
    }
}
