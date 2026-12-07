package pe.turismomach.identidad.infrastructure;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** Lee qué permisos otorga cada rol (tabla rol_permiso). */
@Repository
@RequiredArgsConstructor
public class PermisosDeRoles {

    private final NamedParameterJdbcTemplate jdbc;

    public Set<String> de(Collection<String> roles) {
        if (roles.isEmpty()) return Set.of();
        return new LinkedHashSet<>(jdbc.queryForList(
                "select distinct permiso from rol_permiso where rol in (:roles) order by permiso",
                Map.of("roles", roles), String.class));
    }

    /** Todos los roles con sus permisos (para el panel admin). */
    public Map<String, List<String>> catalogo() {
        Map<String, List<String>> resultado = new LinkedHashMap<>();
        jdbc.query("select r.codigo, rp.permiso from rol r left join rol_permiso rp on rp.rol = r.codigo order by r.codigo, rp.permiso",
                rs -> {
                    List<String> permisos = resultado.computeIfAbsent(rs.getString(1), k -> new java.util.ArrayList<>());
                    if (rs.getString(2) != null) permisos.add(rs.getString(2));
                });
        return resultado;
    }
}
