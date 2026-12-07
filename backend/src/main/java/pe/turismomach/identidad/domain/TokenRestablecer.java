package pe.turismomach.identidad.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

/** Enlace de un solo uso para restablecer la contraseña. Solo se guarda el hash. */
@Entity
@Table(name = "token_restablecer")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class TokenRestablecer {

    public static final Duration VIGENCIA = Duration.ofMinutes(30);

    @Id
    private UUID id;

    @Column(name = "cuenta_id", nullable = false)
    private UUID cuentaId;

    @Column(nullable = false, length = 64, unique = true)
    private String hash;

    @Column(name = "expira_en", nullable = false)
    private Instant expiraEn;

    @Column(name = "usado_en")
    private Instant usadoEn;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public TokenRestablecer(UUID cuentaId, String hash) {
        this.id = UUID.randomUUID();
        this.cuentaId = cuentaId;
        this.hash = hash;
        this.createdAt = Instant.now();
        this.expiraEn = createdAt.plus(VIGENCIA);
    }

    public boolean usable(Instant ahora) {
        return usadoEn == null && expiraEn.isAfter(ahora);
    }

    public void usar(Instant ahora) {
        usadoEn = ahora;
    }
}
