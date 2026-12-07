package pe.turismomach.resenas.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import pe.turismomach.compartido.domain.BaseEntity;

import java.util.UUID;

@Entity
@Table(name = "resena")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Resena extends BaseEntity {

    @Id
    private UUID id;

    @Column(name = "solicitud_id", nullable = false, unique = true)
    private UUID solicitudId;

    @Column(name = "autor_id", nullable = false)
    private UUID autorId;

    @Column(name = "anfitrion_id", nullable = false)
    private UUID anfitrionId;

    @Column(name = "oferta_titulo", nullable = false, length = 120)
    private String ofertaTitulo;

    @Column(nullable = false)
    private short estrellas;

    @Column(length = 1000)
    private String texto;

    @Column(nullable = false)
    private boolean oculta;

    public Resena(UUID solicitudId, UUID autorId, UUID anfitrionId, String ofertaTitulo, int estrellas, String texto) {
        if (estrellas < 1 || estrellas > 5) throw new IllegalArgumentException("estrellas fuera de rango");
        this.id = UUID.randomUUID();
        this.solicitudId = solicitudId;
        this.autorId = autorId;
        this.anfitrionId = anfitrionId;
        this.ofertaTitulo = ofertaTitulo.length() > 120 ? ofertaTitulo.substring(0, 120) : ofertaTitulo;
        this.estrellas = (short) estrellas;
        this.texto = texto == null || texto.isBlank() ? null : texto.trim();
    }

    public void ocultar() {
        oculta = true;
    }
}
