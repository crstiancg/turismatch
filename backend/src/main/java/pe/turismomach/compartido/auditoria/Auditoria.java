package pe.turismomach.compartido.auditoria;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.UUID;

/**
 * Registro de las acciones de administración (aprobar anfitriones, suspender cuentas, ocultar
 * contenido…). Se escribe en la misma transacción que la acción: si la acción se revierte, el
 * registro también.
 */
@Component
@RequiredArgsConstructor
public class Auditoria {

    private final JdbcTemplate jdbc;

    public void registrar(UUID actorId, String accion, String objetivoTipo, Object objetivoId, String detalle) {
        jdbc.update("""
                insert into auditoria (id, actor_id, accion, objetivo_tipo, objetivo_id, detalle, created_at)
                values (?, ?, ?, ?, ?, ?, ?)""",
                UUID.randomUUID(), actorId, accion, objetivoTipo, String.valueOf(objetivoId),
                detalle == null ? null : detalle.substring(0, Math.min(detalle.length(), 500)),
                Timestamp.from(Instant.now()));
    }

    /** Una acción registrada (para el panel admin). */
    public record Entrada(UUID id, UUID actorId, String accion, String objetivoTipo, String objetivoId, String detalle,
                          Instant creadaEn) {}

    /** Las más recientes primero. */
    public java.util.List<Entrada> recientes(int pagina, int tamano) {
        return jdbc.query("""
                select id, actor_id, accion, objetivo_tipo, objetivo_id, detalle, created_at from auditoria
                order by created_at desc limit ? offset ?""",
                (rs, i) -> new Entrada(rs.getObject("id", UUID.class), rs.getObject("actor_id", UUID.class),
                        rs.getString("accion"), rs.getString("objetivo_tipo"), rs.getString("objetivo_id"),
                        rs.getString("detalle"), rs.getTimestamp("created_at").toInstant()),
                tamano, (long) pagina * tamano);
    }

    public long total() {
        Long n = jdbc.queryForObject("select count(*) from auditoria", Long.class);
        return n == null ? 0 : n;
    }
}
