package pe.turismomach.publicaciones.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import pe.turismomach.compartido.domain.BaseEntity;

import java.util.UUID;

/** Una publicación del perfil de un anfitrión: sus fotos (en {@link PublicacionFoto}), un texto y un lugar opcionales. */
@Entity
@Table(name = "publicacion")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Publicacion extends BaseEntity {

    public static final int MAXIMO_FOTOS = 10;
    public static final int MAXIMO_TEXTO = 2200;

    @Id
    private UUID id;

    @Column(name = "anfitrion_id", nullable = false, updatable = false)
    private UUID anfitrionId;

    @Column(length = MAXIMO_TEXTO)
    private String texto;

    @Column(name = "lugar_id")
    private UUID lugarId;

    @Column(nullable = false)
    private boolean oculta;

    public Publicacion(UUID anfitrionId, String texto, UUID lugarId) {
        this.id = UUID.randomUUID();
        this.anfitrionId = anfitrionId;
        this.texto = limpiar(texto);
        this.lugarId = lugarId;
    }

    public void editar(String texto, UUID lugarId) {
        this.texto = limpiar(texto);
        this.lugarId = lugarId;
    }

    public void ocultar() {
        this.oculta = true;
    }

    public boolean esDe(UUID cuentaId) {
        return anfitrionId.equals(cuentaId);
    }

    /** Sin espacios de sobra; un texto vacío es "sin texto". */
    private static String limpiar(String texto) {
        if (texto == null || texto.isBlank()) return null;
        return texto.strip();
    }
}
