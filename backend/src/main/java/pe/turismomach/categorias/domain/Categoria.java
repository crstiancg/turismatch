package pe.turismomach.categorias.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import pe.turismomach.compartido.domain.BaseEntity;

/** Algo que le gusta hacer a la gente. El código es estable: lo guardan perfiles, anfitriones y salidas. */
@Entity
@Table(name = "categoria")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Categoria extends BaseEntity {

    @Id
    @Column(length = 40)
    private String codigo;

    @Column(nullable = false, length = 60)
    private String nombre;

    @Column(name = "nombre_en", nullable = false, length = 60)
    private String nombreEn;

    @Column(length = 120)
    private String detalle;

    @Column(name = "detalle_en", length = 120)
    private String detalleEn;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ColorCategoria color;

    @Column(name = "foto_clave", length = 200)
    private String fotoClave;

    @Column(nullable = false)
    private int orden;

    @Column(nullable = false)
    private boolean activa;

    public record Datos(String nombre, String nombreEn, String detalle, String detalleEn, ColorCategoria color,
                        int orden, boolean activa) {}

    public Categoria(String codigo, Datos datos) {
        this.codigo = codigo;
        aplicar(datos);
    }

    public void actualizar(Datos datos) {
        aplicar(datos);
    }

    /** Cambia la foto y devuelve la clave anterior (para borrarla), o null. */
    public String cambiarFoto(String nuevaClave) {
        String anterior = fotoClave;
        fotoClave = nuevaClave;
        return anterior;
    }

    private void aplicar(Datos d) {
        nombre = d.nombre().trim();
        nombreEn = d.nombreEn().trim();
        detalle = vacioANulo(d.detalle());
        detalleEn = vacioANulo(d.detalleEn());
        color = d.color();
        orden = d.orden();
        activa = d.activa();
    }

    private static String vacioANulo(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
