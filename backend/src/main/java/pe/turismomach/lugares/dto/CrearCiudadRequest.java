package pe.turismomach.lugares.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;

import java.util.UUID;

/** @param zonaHoraria IANA, p. ej. America/Lima (por defecto). */
public record CrearCiudadRequest(@NotNull UUID regionId,
                                 @NotBlank(message = "Escribe el nombre.") @Size(max = 80) String nombre,
                                 @Nullable @Size(max = 40) String zonaHoraria) {}
