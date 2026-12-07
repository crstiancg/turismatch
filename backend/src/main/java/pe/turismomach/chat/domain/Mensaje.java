package pe.turismomach.chat.domain;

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
@Table(name = "mensaje")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Mensaje {

    @Id
    private UUID id;

    @Column(name = "conversacion_id", nullable = false)
    private UUID conversacionId;

    @Column(name = "autor_id", nullable = false)
    private UUID autorId;

    @Column(nullable = false, length = 2000)
    private String texto;

    @Column(nullable = false)
    private boolean oculto;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public Mensaje(UUID conversacionId, UUID autorId, String texto, Instant ahora) {
        this.id = UUID.randomUUID();
        this.conversacionId = conversacionId;
        this.autorId = autorId;
        this.texto = texto.strip();
        this.createdAt = ahora;
    }

    public void ocultar() {
        oculto = true;
    }
}
