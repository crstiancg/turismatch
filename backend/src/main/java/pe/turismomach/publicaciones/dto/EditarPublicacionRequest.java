package pe.turismomach.publicaciones.dto;

import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;
import pe.turismomach.publicaciones.domain.Publicacion;

import java.util.UUID;

/** Lo que se puede cambiar después de publicar, como en Instagram: el texto y el lugar (las fotos no). */
public record EditarPublicacionRequest(
        @Nullable @Size(max = Publicacion.MAXIMO_TEXTO, message = "El texto puede tener hasta 2200 caracteres.") String texto,
        @Nullable UUID lugarId
) {}
