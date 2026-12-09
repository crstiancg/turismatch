package pe.turismomach.anfitriones.dto;

import pe.turismomach.anfitriones.domain.TipoDocumento;

import java.time.LocalDate;

/** Los datos personales de quien pide ser anfitrión, tal como los ve el equipo (con la edad ya calculada). */
public record DatosSolicitante(String nombres, String apellidos, TipoDocumento tipoDocumento, String numeroDocumento,
                               LocalDate fechaNacimiento, int edad, String celular, String region, String ciudad) {}
