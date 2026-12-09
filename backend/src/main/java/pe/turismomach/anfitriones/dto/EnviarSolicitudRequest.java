package pe.turismomach.anfitriones.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.anfitriones.domain.TipoDocumento;

import java.time.LocalDate;
import java.util.List;

/**
 * Formulario multipart "Quiero ser anfitrión". Los datos personales y el motivo solo los ve el equipo; la presentación,
 * los idiomas y las categorías pasan al perfil público al aprobarla.
 *
 * @param motivo       solo lo ve el admin: experiencia, por qué quiere ser anfitrión
 * @param presentacion texto público del perfil (se puede editar después)
 * @param region       slug del departamento del Perú donde vive
 * @param categorias   las salidas que quiere armar (de 1 a 6 códigos de categorías)
 */
public record EnviarSolicitudRequest(
        @NotBlank(message = "Escribe tus nombres.") @Size(max = 80, message = "Máximo 80 caracteres.") @Pattern(regexp = SOLO_LETRAS, message = "Escribe solo letras, como en tu documento.") String nombres,
        @NotBlank(message = "Escribe tus apellidos.") @Size(max = 80, message = "Máximo 80 caracteres.") @Pattern(regexp = SOLO_LETRAS, message = "Escribe solo letras, como en tu documento.") String apellidos,
        @NotNull(message = "Elige tu tipo de documento.") TipoDocumento tipoDocumento,
        @NotBlank(message = "Escribe el número de tu documento.") @Size(max = 20, message = "Máximo 20 caracteres.") String numeroDocumento,
        @NotNull(message = "Escribe tu fecha de nacimiento.") @Past(message = "Revisa tu fecha de nacimiento.") LocalDate fechaNacimiento,
        @NotBlank(message = "Escribe tu celular.")
        @Pattern(regexp = "^\\+?[0-9 ]{9,18}$", message = "Escribe tu celular solo con números (puede empezar con +).") String celular,
        @NotBlank(message = "Elige la región donde vives.") String region,
        @NotBlank(message = "Escribe tu ciudad o distrito.") @Size(max = 80, message = "Máximo 80 caracteres.") @Pattern(regexp = SOLO_LETRAS, message = "Escribe solo letras, como en tu documento.") String ciudad,
        @NotEmpty(message = "Elige al menos un tipo de salida.") @Size(max = 6, message = "Elige hasta 6 tipos de salida.") List<String> categorias,
        @NotNull(message = "Sube la foto de tu DNI.") MultipartFile dni,
        @NotNull(message = "Sube una selfie sosteniendo tu DNI.") MultipartFile selfie,
        @NotBlank(message = "Cuéntanos qué salidas quieres armar.") @Size(min = 30, max = 1000, message = "Escribe entre 30 y 1000 caracteres.") String motivo,
        @NotBlank(message = "Escribe tu presentación.") @Size(min = 30, max = 1000, message = "Escribe entre 30 y 1000 caracteres.") String presentacion,
        @NotEmpty(message = "Elige al menos un idioma.") List<String> idiomas
) {

    /** Letras (con tildes y ñ), espacios, apóstrofo, punto y guion: sin números. */
    public static final String SOLO_LETRAS = "^[\\p{L} '.-]+$";
}
