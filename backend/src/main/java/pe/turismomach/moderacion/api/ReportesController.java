package pe.turismomach.moderacion.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;
import pe.turismomach.moderacion.application.ModeracionService;
import pe.turismomach.moderacion.domain.EstadoReporte;
import pe.turismomach.moderacion.dto.CrearReporteRequest;
import pe.turismomach.moderacion.dto.ReporteAdmin;
import pe.turismomach.moderacion.dto.ResolverReporteRequest;

import java.util.UUID;

@RestController
@RequiredArgsConstructor
@Tag(name = "Moderación")
public class ReportesController {

    private final ModeracionService service;

    @PostMapping("/api/reportes")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('reporte:crear')")
    @Operation(summary = "Reportar a una persona, una oferta, una reseña o un mensaje")
    public ApiResponse<Void> reportar(@AuthenticationPrincipal UsuarioAutenticado yo, @Valid @RequestBody CrearReporteRequest req) {
        service.reportar(yo.id(), req);
        return ApiResponse.ok("Gracias por avisarnos. Lo revisaremos pronto.");
    }

    @GetMapping("/api/admin/reportes")
    @PreAuthorize("hasAuthority('reporte:resolver')")
    @Operation(summary = "Cola de reportes (por defecto, los pendientes, del más antiguo al más nuevo)")
    public ApiResponse<PageResponse<ReporteAdmin>> cola(@RequestParam(defaultValue = "PENDIENTE") EstadoReporte estado,
                                                       @RequestParam(defaultValue = "0") int pagina,
                                                       @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(service.cola(estado, pagina, tamano));
    }

    @PostMapping("/api/admin/reportes/{id}/resolver")
    @PreAuthorize("hasAuthority('reporte:resolver')")
    @Operation(summary = "Resolver un reporte con una acción (queda en la auditoría)")
    public ApiResponse<Void> resolver(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                      @Valid @RequestBody ResolverReporteRequest req) {
        service.resolver(id, req.accion(), req.nota(), yo.id());
        return ApiResponse.ok("Reporte resuelto.");
    }
}
