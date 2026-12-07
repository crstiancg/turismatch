package pe.turismomach.solicitudes.domain;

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

/**
 * Pedido de un viajero para unirse a una oferta. Transiciones:
 * PENDIENTE → ACEPTADA | RECHAZADA | CANCELADA; ACEPTADA → COMPLETADA | CANCELADA.
 */
@Entity
@Table(name = "solicitud")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Solicitud extends BaseEntity {

    @Id
    private UUID id;

    @Column(name = "oferta_id", nullable = false)
    private UUID ofertaId;

    @Column(name = "viajero_id", nullable = false)
    private UUID viajeroId;

    @Column(name = "anfitrion_id", nullable = false)
    private UUID anfitrionId;

    @Column(nullable = false)
    private int personas;

    @Column(length = 500)
    private String mensaje;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoSolicitud estado;

    @Column(length = 300)
    private String motivo;

    @Column(name = "respondida_en")
    private Instant respondidaEn;

    public Solicitud(UUID ofertaId, UUID viajeroId, UUID anfitrionId, int personas, String mensaje) {
        this.id = UUID.randomUUID();
        this.ofertaId = ofertaId;
        this.viajeroId = viajeroId;
        this.anfitrionId = anfitrionId;
        this.personas = personas;
        this.mensaje = mensaje == null || mensaje.isBlank() ? null : mensaje.trim();
        this.estado = EstadoSolicitud.PENDIENTE;
    }

    public boolean esDelViajero(UUID cuentaId) {
        return viajeroId.equals(cuentaId);
    }

    public boolean esDelAnfitrion(UUID cuentaId) {
        return anfitrionId.equals(cuentaId);
    }

    public void aceptar() {
        exigir(EstadoSolicitud.PENDIENTE, "Solo se acepta una solicitud pendiente.");
        estado = EstadoSolicitud.ACEPTADA;
        respondidaEn = Instant.now();
    }

    public void rechazar(String motivo) {
        exigir(EstadoSolicitud.PENDIENTE, "Solo se rechaza una solicitud pendiente.");
        estado = EstadoSolicitud.RECHAZADA;
        this.motivo = motivo == null || motivo.isBlank() ? null : motivo.trim();
        respondidaEn = Instant.now();
    }

    /** @return true si estaba aceptada (hay que devolver sus cupos) */
    public boolean cancelar(String motivo) {
        if (estado != EstadoSolicitud.PENDIENTE && estado != EstadoSolicitud.ACEPTADA) {
            throw AppException.conflict("Esta solicitud ya no se puede cancelar.");
        }
        boolean estabaAceptada = estado == EstadoSolicitud.ACEPTADA;
        estado = EstadoSolicitud.CANCELADA;
        this.motivo = motivo;
        return estabaAceptada;
    }

    public void completar() {
        exigir(EstadoSolicitud.ACEPTADA, "Solo se completa una solicitud aceptada.");
        estado = EstadoSolicitud.COMPLETADA;
    }

    public boolean estaViva() {
        return estado == EstadoSolicitud.PENDIENTE || estado == EstadoSolicitud.ACEPTADA;
    }

    private void exigir(EstadoSolicitud esperado, String mensaje) {
        if (estado != esperado) throw AppException.conflict(mensaje);
    }
}
