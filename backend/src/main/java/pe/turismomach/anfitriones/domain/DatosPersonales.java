package pe.turismomach.anfitriones.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;

import java.time.LocalDate;

/**
 * Quién es, de verdad, la persona que pide ser anfitrión. Solo lo ve el equipo, para cotejarlo con el documento y
 * poder contactarla. Las solicitudes anteriores a V17 no lo tienen.
 *
 * @param region slug de un departamento del Perú ({@link pe.turismomach.compartido.domain.RegionesPeru})
 */
@Embeddable
public record DatosPersonales(
        @Column(name = "nombres", length = 80) String nombres,
        @Column(name = "apellidos", length = 80) String apellidos,
        @Enumerated(EnumType.STRING) @Column(name = "tipo_documento", length = 10) TipoDocumento tipoDocumento,
        @Column(name = "numero_documento", length = 20) String numeroDocumento,
        @Column(name = "fecha_nacimiento") LocalDate fechaNacimiento,
        @Column(name = "celular", length = 20) String celular,
        @Column(name = "region", length = 40) String region,
        @Column(name = "ciudad", length = 80) String ciudad
) {}
