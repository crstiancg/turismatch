package pe.turismomach.ofertas.domain;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.BatchSize;
import pe.turismomach.compartido.domain.BaseEntity;
import pe.turismomach.compartido.domain.ListaTextoConverter;
import pe.turismomach.compartido.exception.AppException;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "oferta")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Oferta extends BaseEntity {

    /** Anticipación mínima para publicar o mover una oferta: da tiempo a que lleguen solicitudes. */
    public static final Duration ANTICIPACION_MINIMA = Duration.ofHours(2);

    @Id
    private UUID id;

    @Column(name = "anfitrion_id", nullable = false)
    private UUID anfitrionId;

    @Column(name = "lugar_id", nullable = false)
    private UUID lugarId;

    @Column(nullable = false, length = 120)
    private String titulo;

    @Column(nullable = false, columnDefinition = "text")
    private String descripcion;

    @Column(nullable = false)
    private Instant inicio;

    @Column(name = "duracion_min", nullable = false)
    private int duracionMin;

    @Column(name = "cupos_totales", nullable = false)
    private int cuposTotales;

    /** Solo lectura aquí: lo cambia el UPDATE atómico de OfertaRepository. */
    @Column(name = "cupos_reservados", nullable = false, insertable = false, updatable = false)
    private int cuposReservados;

    @Column(name = "precio_pen", nullable = false, precision = 10, scale = 2)
    private BigDecimal precioPen;

    @Column(name = "punto_encuentro", nullable = false, length = 300)
    private String puntoEncuentro;

    @Convert(converter = ListaTextoConverter.class)
    @Column(nullable = false, length = 60)
    private List<String> idiomas = List.of();

    /** De qué va la salida: códigos del módulo categorías (conectan la salida con los gustos de la gente). */
    @ElementCollection
    @CollectionTable(name = "oferta_categoria", joinColumns = @JoinColumn(name = "oferta_id"))
    @Column(name = "categoria", length = 40)
    @BatchSize(size = 50)
    private Set<String> categorias = new LinkedHashSet<>();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoOferta estado;

    @Column(name = "motivo_cancelacion", length = 300)
    private String motivoCancelacion;

    @Column(name = "publicada_en")
    private Instant publicadaEn;

    /** Datos que llena el anfitrión. */
    public record Datos(UUID lugarId, String titulo, String descripcion, Instant inicio, int duracionMin, int cuposTotales,
                        BigDecimal precioPen, String puntoEncuentro, List<String> idiomas, List<String> categorias) {}

    public Oferta(UUID anfitrionId, Datos datos) {
        this.id = UUID.randomUUID();
        this.anfitrionId = anfitrionId;
        this.estado = EstadoOferta.BORRADOR;
        aplicar(datos);
    }

    public boolean esDe(UUID cuentaId) {
        return anfitrionId.equals(cuentaId);
    }

    public int cuposDisponibles() {
        return cuposTotales - cuposReservados;
    }

    public boolean empezo(Instant ahora) {
        return !inicio.isAfter(ahora);
    }

    public void actualizar(Datos datos, Instant ahora) {
        if (estado == EstadoOferta.CANCELADA) throw AppException.conflict("La oferta está cancelada y ya no se puede editar.");
        if (empezo(ahora)) throw AppException.conflict("La oferta ya empezó y no se puede editar.");
        if (datos.cuposTotales() < cuposReservados) {
            throw AppException.badRequest("Ya tienes " + cuposReservados + " cupos reservados: no puedes ofrecer menos.");
        }
        if (estado == EstadoOferta.PUBLICADA) exigirAnticipacion(datos.inicio(), ahora);
        aplicar(datos);
    }

    public void publicar(Instant ahora) {
        if (estado != EstadoOferta.BORRADOR) throw AppException.conflict("Solo se publica una oferta en borrador.");
        exigirAnticipacion(inicio, ahora);
        estado = EstadoOferta.PUBLICADA;
        publicadaEn = ahora;
    }

    public void cancelar(String motivo, Instant ahora) {
        if (estado == EstadoOferta.CANCELADA) throw AppException.conflict("La oferta ya estaba cancelada.");
        if (empezo(ahora)) throw AppException.conflict("La oferta ya empezó: no se puede cancelar.");
        estado = EstadoOferta.CANCELADA;
        motivoCancelacion = motivo.trim();
    }

    /** La moderación puede cancelar incluso una oferta en curso o pasada (contenido inapropiado). */
    public void cancelarPorModeracion(String motivo) {
        estado = EstadoOferta.CANCELADA;
        motivoCancelacion = motivo.trim();
    }

    private static void exigirAnticipacion(Instant inicio, Instant ahora) {
        if (inicio.isBefore(ahora.plus(ANTICIPACION_MINIMA))) {
            throw AppException.badRequest("La fecha debe ser al menos 2 horas después de ahora.");
        }
    }

    private void aplicar(Datos d) {
        this.lugarId = d.lugarId();
        this.titulo = d.titulo().trim();
        this.descripcion = d.descripcion().trim();
        this.inicio = d.inicio();
        this.duracionMin = d.duracionMin();
        this.cuposTotales = d.cuposTotales();
        this.precioPen = d.precioPen();
        this.puntoEncuentro = d.puntoEncuentro().trim();
        this.idiomas = new ArrayList<>(d.idiomas());
        this.categorias.clear();
        this.categorias.addAll(d.categorias());
    }
}
