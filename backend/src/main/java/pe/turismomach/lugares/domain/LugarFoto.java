package pe.turismomach.lugares.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "lugar_foto")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LugarFoto {

    @Id
    private UUID id;

    @Column(name = "lugar_id", nullable = false)
    private UUID lugarId;

    @Column(nullable = false, length = 200)
    private String clave;

    @Column(length = 120)
    private String credito;

    @Column(nullable = false)
    private int orden;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public LugarFoto(UUID lugarId, String clave, String credito, int orden) {
        this.id = UUID.randomUUID();
        this.lugarId = lugarId;
        this.clave = clave;
        this.credito = credito == null || credito.isBlank() ? null : credito.trim();
        this.orden = orden;
        this.createdAt = Instant.now();
    }

    public void moverA(int orden) {
        this.orden = orden;
    }
}
