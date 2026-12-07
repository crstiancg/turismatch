package pe.turismomach.moderacion.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;
import pe.turismomach.moderacion.domain.AccionModeracion;

/** @param nota motivo interno; si se suspende o cancela, también es el motivo que ve la persona */
public record ResolverReporteRequest(@NotNull AccionModeracion accion, @Nullable @Size(max = 500) String nota) {}
