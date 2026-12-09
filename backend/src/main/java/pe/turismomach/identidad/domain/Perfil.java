package pe.turismomach.identidad.domain;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import pe.turismomach.compartido.domain.BaseEntity;
import pe.turismomach.compartido.domain.ListaTextoConverter;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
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

    /** Departamento del Perú (slug de {@link pe.turismomach.compartido.domain.RegionesPeru}), o null si es de otro país o no lo dijo. */
    @Column(length = 40)
    private String region;

    /** País de origen, ISO 3166-1 alfa-2 ("PE", "AR"…). */
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 2)
    private String pais;

    /** Lo que le gusta hacer: códigos del módulo categorías. */
    @ElementCollection
    @CollectionTable(name = "perfil_interes", joinColumns = @JoinColumn(name = "cuenta_id"))
    @Column(name = "categoria", length = 40)
    private Set<String> intereses = new LinkedHashSet<>();

    /** Cuándo respondió las preguntas de bienvenida; null = todavía no. */
    @Column(name = "bienvenida_en")
    private Instant bienvenidaEn;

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

    /**
     * De dónde es y qué le gusta (las preguntas de bienvenida). La primera vez queda marcada la bienvenida.
     * {@code region} solo aplica a quien es del Perú.
     */
    public void cambiarGustos(String pais, String region, List<String> intereses, Instant ahora) {
        this.pais = pais;
        this.region = "PE".equals(pais) ? region : null;
        this.intereses.clear();
        this.intereses.addAll(intereses);
        if (bienvenidaEn == null) bienvenidaEn = ahora;
    }

    public boolean bienvenidaPendiente() {
        return bienvenidaEn == null;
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
