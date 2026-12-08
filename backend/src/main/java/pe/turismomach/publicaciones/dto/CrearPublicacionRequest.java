package pe.turismomach.publicaciones.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;
import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.publicaciones.domain.Publicacion;

import java.util.List;
import java.util.UUID;

/**
 * Formulario multipart "Nueva publicación".
 *
 * @param fotos   de 1 a 10, en el orden en que se verán (la primera es la portada)
 * @param texto   pie de foto opcional
 * @param lugarId lugar del catálogo donde se tomaron, opcional
 */
public record CrearPublicacionRequest(
        @NotEmpty(message = "Elige al menos una foto.")
        @Size(max = Publicacion.MAXIMO_FOTOS, message = "Una publicación puede tener hasta 10 fotos.") List<MultipartFile> fotos,
        @Nullable @Size(max = Publicacion.MAXIMO_TEXTO, message = "El texto puede tener hasta 2200 caracteres.") String texto,
        @Nullable UUID lugarId
) {}
