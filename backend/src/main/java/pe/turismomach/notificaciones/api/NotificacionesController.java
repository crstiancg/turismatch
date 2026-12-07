package pe.turismomach.notificaciones.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;
import pe.turismomach.notificaciones.application.NotificacionesService;
import pe.turismomach.notificaciones.dto.ContadorNoLeidas;
import pe.turismomach.notificaciones.dto.NotificacionDto;

import java.util.UUID;

@RestController
@RequestMapping("/api/notificaciones")
@RequiredArgsConstructor
@Tag(name = "Notificaciones")
public class NotificacionesController {

    private final NotificacionesService service;

    @GetMapping
    @Operation(summary = "Mis avisos, del más nuevo al más antiguo")
    public ApiResponse<PageResponse<NotificacionDto>> listar(@AuthenticationPrincipal UsuarioAutenticado yo,
                                                            @RequestParam(defaultValue = "0") int pagina,
                                                            @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(service.listar(yo.id(), pagina, tamano));
    }

    @GetMapping("/no-leidas")
    @Operation(summary = "Cuántos avisos sin leer tengo (para la campanita)")
    public ApiResponse<ContadorNoLeidas> noLeidas(@AuthenticationPrincipal UsuarioAutenticado yo) {
        return ApiResponse.ok(new ContadorNoLeidas(service.noLeidas(yo.id())));
    }

    @PostMapping("/{id}/leer")
    @Operation(summary = "Marcar un aviso como leído")
    public ApiResponse<Void> leer(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        service.marcarLeida(yo.id(), id);
        return ApiResponse.ok("Listo.");
    }

    @PostMapping("/leer-todas")
    @Operation(summary = "Marcar todos mis avisos como leídos")
    public ApiResponse<Void> leerTodas(@AuthenticationPrincipal UsuarioAutenticado yo) {
        service.marcarTodasLeidas(yo.id());
        return ApiResponse.ok("Listo.");
    }
}
