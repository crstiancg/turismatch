package pe.turismomach.chat.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import pe.turismomach.compartido.domain.BaseEntity;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "conversacion")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Conversacion extends BaseEntity {

    @Id
    private UUID id;

    @Column(name = "solicitud_id", nullable = false, unique = true)
    private UUID solicitudId;

    @Column(name = "oferta_titulo", nullable = false, length = 120)
    private String ofertaTitulo;

    @Column(name = "viajero_id", nullable = false)
    private UUID viajeroId;

    @Column(name = "anfitrion_id", nullable = false)
    private UUID anfitrionId;

    @Column(name = "ultimo_mensaje_en")
    private Instant ultimoMensajeEn;

    @Column(name = "viajero_leido_hasta")
    private Instant viajeroLeidoHasta;

    @Column(name = "anfitrion_leido_hasta")
    private Instant anfitrionLeidoHasta;

    public Conversacion(UUID solicitudId, String ofertaTitulo, UUID viajeroId, UUID anfitrionId) {
        this.id = UUID.randomUUID();
        this.solicitudId = solicitudId;
        this.ofertaTitulo = ofertaTitulo.length() > 120 ? ofertaTitulo.substring(0, 120) : ofertaTitulo;
        this.viajeroId = viajeroId;
        this.anfitrionId = anfitrionId;
    }

    public boolean participa(UUID cuentaId) {
        return viajeroId.equals(cuentaId) || anfitrionId.equals(cuentaId);
    }

    public UUID otroParticipante(UUID cuentaId) {
        return viajeroId.equals(cuentaId) ? anfitrionId : viajeroId;
    }

    /** Quien escribe ya leyó todo hasta su propio mensaje. */
    public void registrarMensaje(UUID autorId, Instant enviadoEn) {
        ultimoMensajeEn = enviadoEn;
        marcarLeido(autorId, enviadoEn);
    }

    public void marcarLeido(UUID cuentaId, Instant hasta) {
        if (viajeroId.equals(cuentaId)) viajeroLeidoHasta = hasta;
        else if (anfitrionId.equals(cuentaId)) anfitrionLeidoHasta = hasta;
    }
}
