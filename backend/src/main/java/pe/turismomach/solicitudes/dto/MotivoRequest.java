package pe.turismomach.solicitudes.dto;

import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;

public record MotivoRequest(@Nullable @Size(max = 300) String motivo) {}
