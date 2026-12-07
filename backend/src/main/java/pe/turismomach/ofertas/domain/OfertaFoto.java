package pe.turismomach.ofertas.domain;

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
@Table(name = "oferta_foto")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class OfertaFoto {

    @Id
    private UUID id;

    @Column(name = "oferta_id", nullable = false)
    private UUID ofertaId;

    @Column(nullable = false, length = 200)
    private String clave;

    @Column(nullable = false)
    private int orden;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public OfertaFoto(UUID ofertaId, String clave, int orden) {
        this.id = UUID.randomUUID();
        this.ofertaId = ofertaId;
        this.clave = clave;
        this.orden = orden;
        this.createdAt = Instant.now();
    }
}
