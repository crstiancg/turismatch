package pe.turismomach.compartido.domain;

import jakarta.persistence.Column;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.Version;
import lombok.Getter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;

/**
 * Base de toda entidad: fechas de auditoría en UTC ({@code timestamptz}) y versión para
 * bloqueo optimista. Las tablas declaran {@code created_at}, {@code updated_at} y {@code version}.
 *
 * <p>Los ids son UUID asignados al crear el objeto. Con {@code version} en {@code null}, Spring
 * Data sabe que la entidad es nueva y hace {@code INSERT} sin consultar antes.
 */
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
@Getter
public abstract class BaseEntity {

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(name = "version", nullable = false)
    private Long version;
}
