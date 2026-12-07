package pe.turismomach.moderacion.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;
import pe.turismomach.moderacion.domain.MotivoReporte;
import pe.turismomach.moderacion.domain.TipoReporte;

import java.util.UUID;

public record CrearReporteRequest(@NotNull TipoReporte tipo, @NotNull UUID objetivoId,
                                  @NotNull(message = "Elige un motivo.") MotivoReporte motivo,
                                  @Nullable @Size(max = 1000) String detalle) {}
