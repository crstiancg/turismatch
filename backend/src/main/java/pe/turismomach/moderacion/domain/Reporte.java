package pe.turismomach.moderacion.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import pe.turismomach.compartido.domain.BaseEntity;
import pe.turismomach.compartido.exception.AppException;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "reporte")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Reporte extends BaseEntity {

    @Id
    private UUID id;

    @Column(name = "reportante_id", nullable = false)
    private UUID reportanteId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoReporte tipo;

    @Column(name = "objetivo_id", nullable = false)
    private UUID objetivoId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MotivoReporte motivo;

    @Column(length = 1000)
    private String detalle;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoReporte estado;

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private AccionModeracion accion;

    @Column(name = "nota_admin", length = 500)
    private String notaAdmin;

    @Column(name = "resuelto_por")
    private UUID resueltoPor;

    @Column(name = "resuelto_en")
    private Instant resueltoEn;

    public Reporte(UUID reportanteId, TipoReporte tipo, UUID objetivoId, MotivoReporte motivo, String detalle) {
        this.id = UUID.randomUUID();
        this.reportanteId = reportanteId;
        this.tipo = tipo;
        this.objetivoId = objetivoId;
        this.motivo = motivo;
        this.detalle = detalle == null || detalle.isBlank() ? null : detalle.trim();
        this.estado = EstadoReporte.PENDIENTE;
    }

    public void resolver(AccionModeracion accion, String nota, UUID adminId) {
        if (estado != EstadoReporte.PENDIENTE) throw AppException.conflict("Este reporte ya fue resuelto.");
        this.estado = accion == AccionModeracion.NINGUNA ? EstadoReporte.DESCARTADO : EstadoReporte.RESUELTO;
        this.accion = accion;
        this.notaAdmin = nota == null || nota.isBlank() ? null : nota.trim();
        this.resueltoPor = adminId;
        this.resueltoEn = Instant.now();
    }
}
