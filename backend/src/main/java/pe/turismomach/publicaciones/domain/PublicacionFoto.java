package pe.turismomach.publicaciones.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

/** Una foto de una publicación. Se guarda solo la clave del archivo, nunca la URL. */
@Entity
@Table(name = "publicacion_foto")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PublicacionFoto {

    @Id
    private UUID id;

    @Column(name = "publicacion_id", nullable = false)
    private UUID publicacionId;

    @Column(nullable = false, length = 200)
    private String clave;

    /** 0 = portada: la que se ve en la rejilla del perfil. */
    @Column(nullable = false)
    private int orden;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public PublicacionFoto(UUID publicacionId, String clave, int orden) {
        this.id = UUID.randomUUID();
        this.publicacionId = publicacionId;
        this.clave = clave;
        this.orden = orden;
        this.createdAt = Instant.now();
    }
}
