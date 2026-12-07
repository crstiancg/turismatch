package pe.turismomach.lugares.domain;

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
import pe.turismomach.compartido.exception.AppException;

import java.time.Instant;
import java.util.UUID;

/**
 * Un lugar del catálogo. La columna {@code ubicacion} (geography) la calcula PostgreSQL desde
 * latitud y longitud; no se mapea aquí y solo la usan las consultas de cercanía.
 */
@Entity
@Table(name = "lugar")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Lugar extends BaseEntity {

    @Id
    private UUID id;

    @Column(name = "ciudad_id", nullable = false)
    private UUID ciudadId;

    @Column(nullable = false, length = 120)
    private String nombre;

    @Column(nullable = false, length = 140, unique = true)
    private String slug;

    @Column(nullable = false, length = 200)
    private String resumen;

    @Column(nullable = false, columnDefinition = "text")
    private String descripcion;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Categoria categoria;

    @Column(nullable = false)
    private double latitud;

    @Column(nullable = false)
    private double longitud;

    @Column(name = "altitud_m")
    private Integer altitudM;

    @Column(name = "como_llegar", length = 1000)
    private String comoLlegar;

    @Column(length = 500)
    private String clima;

    @Column(length = 1000)
    private String consejos;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoLugar estado;

    @Column(name = "publicado_en")
    private Instant publicadoEn;

    public Lugar(String slug, Datos datos) {
        this.id = UUID.randomUUID();
        this.slug = slug;
        this.estado = EstadoLugar.BORRADOR;
        aplicar(datos);
    }

    /** Datos editables de un lugar (lo que llena el admin en el formulario). */
    public record Datos(UUID ciudadId, String nombre, String resumen, String descripcion, Categoria categoria,
                        double latitud, double longitud, Integer altitudM, String comoLlegar, String clima,
                        String consejos) {}

    public void actualizar(Datos datos) {
        aplicar(datos);
    }

    public void publicar() {
        if (estado == EstadoLugar.PUBLICADO) return;
        estado = EstadoLugar.PUBLICADO;
        publicadoEn = Instant.now();
    }

    public void despublicar() {
        estado = EstadoLugar.BORRADOR;
    }

    public boolean estaPublicado() {
        return estado == EstadoLugar.PUBLICADO;
    }

    public void verificarQueSePuedeBorrar() {
        if (estaPublicado()) throw AppException.conflict("Primero pasa el lugar a borrador; luego podrás eliminarlo.");
    }

    private void aplicar(Datos d) {
        this.ciudadId = d.ciudadId();
        this.nombre = d.nombre().trim();
        this.resumen = d.resumen().trim();
        this.descripcion = d.descripcion().trim();
        this.categoria = d.categoria();
        this.latitud = d.latitud();
        this.longitud = d.longitud();
        this.altitudM = d.altitudM();
        this.comoLlegar = vacioANulo(d.comoLlegar());
        this.clima = vacioANulo(d.clima());
        this.consejos = vacioANulo(d.consejos());
    }

    private static String vacioANulo(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
