package pe.turismomach.anfitriones.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * Formulario multipart "Quiero ser anfitrión".
 *
 * @param motivo       solo lo ve el admin: experiencia, por qué quiere ser anfitrión
 * @param presentacion texto público del perfil (se puede editar después)
 */
public record EnviarSolicitudRequest(
        @NotNull(message = "Sube la foto de tu DNI.") MultipartFile dni,
        @NotNull(message = "Sube una selfie sosteniendo tu DNI.") MultipartFile selfie,
        @NotBlank(message = "Cuéntanos qué salidas quieres armar.") @Size(min = 30, max = 1000, message = "Escribe entre 30 y 1000 caracteres.") String motivo,
        @NotBlank(message = "Escribe tu presentación.") @Size(min = 30, max = 1000, message = "Escribe entre 30 y 1000 caracteres.") String presentacion,
        @NotEmpty(message = "Elige al menos un idioma.") List<String> idiomas
) {}
