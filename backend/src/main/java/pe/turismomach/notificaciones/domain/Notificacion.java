package pe.turismomach.notificaciones.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "notificacion")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Notificacion {

    @Id
    private UUID id;

    @Column(name = "cuenta_id", nullable = false)
    private UUID cuentaId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private TipoNotificacion tipo;

    @Column(name = "referencia_id")
    private UUID referenciaId;

    @Column(length = 200)
    private String contexto;

    @Column(name = "leida_en")
    private Instant leidaEn;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public Notificacion(UUID cuentaId, TipoNotificacion tipo, UUID referenciaId, String contexto) {
        this.id = UUID.randomUUID();
        this.cuentaId = cuentaId;
        this.tipo = tipo;
        this.referenciaId = referenciaId;
        this.contexto = contexto == null ? null : contexto.substring(0, Math.min(contexto.length(), 200));
        this.createdAt = Instant.now();
    }

    public void marcarLeida(Instant ahora) {
        if (leidaEn == null) leidaEn = ahora;
    }
}
