package pe.turismomach.sistema.infrastructure;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

/** Consulta directa a PostgreSQL para confirmar conexión y extensión PostGIS. */
@Repository
@RequiredArgsConstructor
public class BaseDatosInfo {

    private final JdbcTemplate jdbc;

    /** Ej.: "PostgreSQL 17.6 · PostGIS 3.5.3". Lanza excepción si la base no responde. */
    public String version() {
        String postgres = jdbc.queryForObject("select current_setting('server_version')", String.class);
        String postgis = jdbc.queryForObject("select postgis_lib_version()", String.class);
        return "PostgreSQL " + postgres + " · PostGIS " + postgis;
    }
}
