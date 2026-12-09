package pe.turismomach.anfitriones.domain;

import jakarta.persistence.Column;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Convert;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embedded;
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

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "solicitud_verificacion")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SolicitudVerificacion extends BaseEntity {

    @Id
    private UUID id;

    @Column(name = "cuenta_id", nullable = false)
    private UUID cuentaId;

    @Column(name = "dni_clave", length = 200)
    private String dniClave;

    @Column(name = "selfie_clave", length = 200)
    private String selfieClave;

    @Column(nullable = false, length = 1000)
    private String motivo;

    @Column(nullable = false, length = 1000)
    private String presentacion;

    @Convert(converter = ListaTextoConverter.class)
    @Column(nullable = false, length = 60)
    private List<String> idiomas = List.of();

    /** Solo para el equipo. Null en las solicitudes anteriores a V17. */
    @Embedded
    private DatosPersonales datos;

    /** Las salidas que quiere armar (códigos de categorías); pasan a su perfil al aprobarla. */
    @ElementCollection
    @CollectionTable(name = "solicitud_verificacion_categoria", joinColumns = @JoinColumn(name = "solicitud_id"))
    @Column(name = "categoria", length = 40)
    @BatchSize(size = 50)
    private Set<String> categorias = new LinkedHashSet<>();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoVerificacion estado;

    @Column(length = 500)
    private String observacion;

    @Column(name = "revisado_por")
    private UUID revisadoPor;

    @Column(name = "revisado_en")
    private Instant revisadoEn;

    public SolicitudVerificacion(UUID cuentaId, DatosPersonales datos, String dniClave, String selfieClave, String motivo,
                                 String presentacion, List<String> idiomas, List<String> categorias) {
        this.id = UUID.randomUUID();
        this.cuentaId = cuentaId;
        this.dniClave = dniClave;
        this.selfieClave = selfieClave;
        this.motivo = motivo.trim();
        this.presentacion = presentacion.trim();
        this.idiomas = new ArrayList<>(idiomas);
        this.datos = datos;
        this.categorias.addAll(categorias);
        this.estado = EstadoVerificacion.PENDIENTE;
    }

    public void aprobar(UUID adminId) {
        decidir(EstadoVerificacion.APROBADA, adminId, null);
    }

    public void rechazar(UUID adminId, String observacion) {
        decidir(EstadoVerificacion.RECHAZADA, adminId, observacion.trim());
    }

    public boolean tieneDocumentos() {
        return dniClave != null || selfieClave != null;
    }

    /** Retención limitada: tras la decisión, los documentos se borran y aquí quedan en null. */
    public void olvidarDocumentos() {
        dniClave = null;
        selfieClave = null;
    }

    private void decidir(EstadoVerificacion nuevo, UUID adminId, String obs) {
        if (estado != EstadoVerificacion.PENDIENTE) throw AppException.conflict("Esta solicitud ya fue revisada.");
        estado = nuevo;
        revisadoPor = adminId;
        revisadoEn = Instant.now();
        observacion = obs;
    }
}
