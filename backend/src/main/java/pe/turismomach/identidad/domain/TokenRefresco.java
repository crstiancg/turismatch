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

/** Un refresh token emitido. Solo se guarda su hash SHA-256, nunca el valor. */
@Entity
@Table(name = "token_refresco")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class TokenRefresco {

    @Id
    private UUID id;

    @Column(name = "cuenta_id", nullable = false)
    private UUID cuentaId;

    /** Todos los tokens nacidos de un mismo login comparten familia. */
    @Column(nullable = false)
    private UUID familia;

    @Column(nullable = false, length = 64, unique = true)
    private String hash;

    @Column(name = "expira_en", nullable = false)
    private Instant expiraEn;

    @Column(name = "revocado_en")
    private Instant revocadoEn;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public TokenRefresco(UUID cuentaId, UUID familia, String hash, Duration vigencia) {
        this.id = UUID.randomUUID();
        this.cuentaId = cuentaId;
        this.familia = familia;
        this.hash = hash;
        this.createdAt = Instant.now();
        this.expiraEn = createdAt.plus(vigencia);
    }

    public boolean expirado(Instant ahora) {
        return !expiraEn.isAfter(ahora);
    }

    public boolean revocado() {
        return revocadoEn != null;
    }

    /** Revocado hace poco: probablemente otra pestaña renovó al mismo tiempo (no es un robo). */
    public boolean revocadoDentroDe(Duration margen, Instant ahora) {
        return revocadoEn != null && revocadoEn.plus(margen).isAfter(ahora);
    }

    public void revocar(Instant ahora) {
        if (revocadoEn == null) revocadoEn = ahora;
    }
}
