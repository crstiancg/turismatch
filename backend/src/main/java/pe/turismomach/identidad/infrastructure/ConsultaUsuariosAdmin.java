package pe.turismomach.identidad.infrastructure;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

/**
 * Listado de usuarios del panel admin con filtros combinables. Es SQL a mano porque une cuenta,
 * perfil y roles con filtros opcionales y paginación: así es una sola consulta, sin N+1.
 */
@Repository
@RequiredArgsConstructor
public class ConsultaUsuariosAdmin {

    private final NamedParameterJdbcTemplate jdbc;

    public record Fila(UUID id, String email, String nombre, String estado, List<String> roles,
                       Instant creadaEn, Instant ultimoAccesoEn) {}

    public record Pagina(List<Fila> filas, long total) {}

    public Pagina buscar(String texto, String rol, String estado, int pagina, int tamano) {
        StringBuilder where = new StringBuilder(" where 1 = 1");
        MapSqlParameterSource p = new MapSqlParameterSource();
        if (texto != null && !texto.isBlank()) {
            where.append(" and (c.email like :texto or lower(p.nombre) like :texto)");
            p.addValue("texto", "%" + texto.trim().toLowerCase() + "%");
        }
        if (rol != null && !rol.isBlank()) {
            where.append(" and exists (select 1 from cuenta_rol x where x.cuenta_id = c.id and x.rol = :rol)");
            p.addValue("rol", rol);
        }
        if (estado != null && !estado.isBlank()) {
            where.append(" and c.estado = :estado");
            p.addValue("estado", estado);
        }
        String desde = " from cuenta c join perfil p on p.cuenta_id = c.id" + where;
        Long total = jdbc.queryForObject("select count(*)" + desde, p, Long.class);

        p.addValue("limite", tamano).addValue("desplazamiento", (long) pagina * tamano);
        List<Fila> filas = new ArrayList<>(jdbc.query("""
                select c.id, c.email, p.nombre, c.estado, c.created_at, c.ultimo_acceso_en,
                       (select string_agg(r.rol, ',' order by r.rol) from cuenta_rol r where r.cuenta_id = c.id) as roles
                """ + desde + " order by c.created_at desc limit :limite offset :desplazamiento", p,
                (rs, i) -> new Fila(
                        rs.getObject("id", UUID.class),
                        rs.getString("email"),
                        rs.getString("nombre"),
                        rs.getString("estado"),
                        rs.getString("roles") == null ? List.of() : Arrays.asList(rs.getString("roles").split(",")),
                        instante(rs.getTimestamp("created_at")),
                        instante(rs.getTimestamp("ultimo_acceso_en")))));
        return new Pagina(filas, total == null ? 0 : total);
    }

    private static Instant instante(Timestamp t) {
        return t == null ? null : t.toInstant();
    }
}
