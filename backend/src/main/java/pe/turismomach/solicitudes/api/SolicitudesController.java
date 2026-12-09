package pe.turismomach.solicitudes.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;
import pe.turismomach.solicitudes.application.SolicitudesService;
import pe.turismomach.solicitudes.domain.EstadoSolicitud;
import pe.turismomach.solicitudes.dto.CrearSolicitudRequest;
import pe.turismomach.solicitudes.dto.GrupoSalida;
import pe.turismomach.solicitudes.dto.MotivoRequest;
import pe.turismomach.solicitudes.dto.SolicitudVista;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/solicitudes")
@RequiredArgsConstructor
@Tag(name = "Solicitudes")
public class SolicitudesController {

    private final SolicitudesService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('solicitud:crear')")
    @Operation(summary = "Pedir unirme a una oferta")
    public ApiResponse<SolicitudVista> crear(@AuthenticationPrincipal UsuarioAutenticado yo, @Valid @RequestBody CrearSolicitudRequest req) {
        return ApiResponse.ok("Solicitud enviada. Te avisaremos cuando el anfitrión responda.", service.crear(yo.id(), req));
    }

    @GetMapping("/mias")
    @Operation(summary = "Mis planes: las solicitudes que envié")
    public ApiResponse<PageResponse<SolicitudVista>> mias(@AuthenticationPrincipal UsuarioAutenticado yo,
                                                         @RequestParam(required = false) @Nullable List<EstadoSolicitud> estado,
                                                         @RequestParam(defaultValue = "0") int pagina,
                                                         @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(service.mias(yo.id(), estado, pagina, tamano));
    }

    @GetMapping("/oferta/{ofertaId}/grupo")
    @Operation(summary = "Quiénes van a una salida y cómo va mi pedido")
    public ApiResponse<GrupoSalida> grupo(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID ofertaId) {
        return ApiResponse.ok(service.grupo(yo.id(), ofertaId));
    }

    @PostMapping("/{id}/cancelar")
    @Operation(summary = "Cancelar mi solicitud (antes de que empiece la experiencia)")
    public ApiResponse<SolicitudVista> cancelar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                                @Valid @RequestBody MotivoRequest req) {
        return ApiResponse.ok("Solicitud cancelada.", service.cancelar(yo.id(), id, req.motivo()));
    }

    @GetMapping("/recibidas")
    @PreAuthorize("hasAuthority('solicitud:responder')")
    @Operation(summary = "Bandeja del anfitrión: solicitudes a mis ofertas")
    public ApiResponse<PageResponse<SolicitudVista>> recibidas(@AuthenticationPrincipal UsuarioAutenticado yo,
                                                              @RequestParam(required = false) @Nullable List<EstadoSolicitud> estado,
                                                              @RequestParam(defaultValue = "0") int pagina,
                                                              @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(service.recibidas(yo.id(), estado, pagina, tamano));
    }

    @PostMapping("/{id}/aceptar")
    @PreAuthorize("hasAuthority('solicitud:responder')")
    @Operation(summary = "Aceptar (reserva los cupos y abre el chat)")
    public ApiResponse<SolicitudVista> aceptar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        return ApiResponse.ok("Solicitud aceptada.", service.aceptar(yo.id(), id));
    }

    @PostMapping("/{id}/rechazar")
    @PreAuthorize("hasAuthority('solicitud:responder')")
    @Operation(summary = "Rechazar con un motivo opcional")
    public ApiResponse<SolicitudVista> rechazar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                                @Valid @RequestBody MotivoRequest req) {
        return ApiResponse.ok("Solicitud rechazada.", service.rechazar(yo.id(), id, req.motivo()));
    }

    @PostMapping("/{id}/completar")
    @PreAuthorize("hasAuthority('solicitud:responder')")
    @Operation(summary = "Marcar como completada (habilita la reseña del viajero)")
    public ApiResponse<SolicitudVista> completar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        return ApiResponse.ok("Salida marcada como completada.", service.completar(yo.id(), id));
    }
}
