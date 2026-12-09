package pe.turismomach.anfitriones.domain;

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
import org.hibernate.annotations.BatchSize;
import pe.turismomach.compartido.domain.BaseEntity;
import pe.turismomach.compartido.domain.ListaTextoConverter;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

/** Perfil público del anfitrión. Su id es el de la cuenta. */
@Entity
@Table(name = "anfitrion")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Anfitrion extends BaseEntity {

    @Id
    @Column(name = "cuenta_id")
    private UUID cuentaId;

    @Column(nullable = false, length = 1000)
    private String presentacion;

    @Convert(converter = ListaTextoConverter.class)
    @Column(nullable = false, length = 60)
    private List<String> idiomas = List.of();

    /** Lo que le gusta mostrar: códigos del módulo categorías (antes "especialidades" en texto libre). */
    @ElementCollection
    @CollectionTable(name = "anfitrion_categoria", joinColumns = @JoinColumn(name = "cuenta_id"))
    @Column(name = "categoria", length = 40)
    @BatchSize(size = 50)
    private Set<String> categorias = new LinkedHashSet<>();

    @Column(nullable = false)
    private boolean activo;

    @Column(name = "verificado_en", nullable = false)
    private Instant verificadoEn;

    /** Dónde vive: slug del departamento (de su solicitud). Sirve para mostrarlo primero a la gente de su zona. */
    @Column(length = 40)
    private String region;

    @ElementCollection
    @CollectionTable(name = "anfitrion_lugar", joinColumns = @JoinColumn(name = "cuenta_id"))
    @Column(name = "lugar_id")
    private Set<UUID> lugares = new HashSet<>();

    public Anfitrion(UUID cuentaId, String presentacion, List<String> idiomas, Collection<String> categorias) {
        this.cuentaId = cuentaId;
        this.presentacion = presentacion.trim();
        this.idiomas = new ArrayList<>(idiomas);
        this.categorias.addAll(categorias);
        this.activo = true;
        this.verificadoEn = Instant.now();
    }

    public void actualizar(String presentacion, List<String> idiomas, List<String> categorias, Set<UUID> lugares) {
        this.presentacion = presentacion.trim();
        this.idiomas = new ArrayList<>(idiomas);
        this.categorias.clear();
        this.categorias.addAll(categorias);
        this.lugares.clear();
        this.lugares.addAll(lugares);
    }

    /** Solo si trae una región: una solicitud sin datos (anterior a V17) no borra la que ya tenía. */
    public void ubicarEn(String region) {
        if (region != null && !region.isBlank()) this.region = region;
    }

    public void activar(boolean activo) {
        this.activo = activo;
    }
}
