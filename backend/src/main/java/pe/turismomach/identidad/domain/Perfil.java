package pe.turismomach.identidad.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import pe.turismomach.compartido.domain.BaseEntity;
import pe.turismomach.compartido.domain.ListaTextoConverter;

import java.util.List;
import java.util.UUID;

/** Lo que los demás ven de una persona. Comparte id con su {@link Cuenta}. */
@Entity
@Table(name = "perfil")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Perfil extends BaseEntity {

    @Id
    @Column(name = "cuenta_id")
    private UUID cuentaId;

    @Column(nullable = false, length = 80)
    private String nombre;

    @Column(length = 500)
    private String bio;

    @Column(name = "foto_clave", length = 200)
    private String fotoClave;

    @Convert(converter = ListaTextoConverter.class)
    @Column(length = 60)
    private List<String> idiomas = List.of();

    @Column(length = 80)
    private String ciudad;

    public Perfil(UUID cuentaId, String nombre) {
        this.cuentaId = cuentaId;
        this.nombre = nombre.trim();
    }

    public void actualizar(String nombre, String bio, List<String> idiomas, String ciudad) {
        this.nombre = nombre.trim();
        this.bio = vacioANulo(bio);
        this.idiomas = idiomas;
        this.ciudad = vacioANulo(ciudad);
    }

    /** Cambia la foto y devuelve la clave anterior (para borrarla), o null. */
    public String cambiarFoto(String nuevaClave) {
        String anterior = this.fotoClave;
        this.fotoClave = nuevaClave;
        return anterior;
    }

    private static String vacioANulo(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
