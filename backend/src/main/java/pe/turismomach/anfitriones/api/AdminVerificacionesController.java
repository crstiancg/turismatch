package pe.turismomach.anfitriones.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.anfitriones.application.VerificacionService;
import pe.turismomach.anfitriones.domain.EstadoVerificacion;
import pe.turismomach.anfitriones.dto.RechazarRequest;
import pe.turismomach.anfitriones.dto.VerificacionAdmin;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;

import java.util.UUID;

@RestController
@RequestMapping("/api/admin/verificaciones")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('anfitrion:verificar')")
@Tag(name = "Admin: verificaciones")
public class AdminVerificacionesController {

    private final VerificacionService service;

    @GetMapping
    @Operation(summary = "Cola de verificaciones (por defecto, las pendientes, de la más antigua a la más nueva)")
    public ApiResponse<PageResponse<VerificacionAdmin>> cola(@RequestParam(defaultValue = "PENDIENTE") EstadoVerificacion estado,
                                                            @RequestParam(defaultValue = "0") int pagina,
                                                            @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(service.cola(estado, pagina, tamano));
    }

    @GetMapping("/{id}/dni")
    @Operation(summary = "Foto del DNI (privada; cada consulta queda en la auditoría)")
    public ResponseEntity<InputStreamResource> dni(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        return entregar(service.documento(id, false, yo.id()));
    }

    @GetMapping("/{id}/selfie")
    @Operation(summary = "Selfie con el DNI (privada; cada consulta queda en la auditoría)")
    public ResponseEntity<InputStreamResource> selfie(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        return entregar(service.documento(id, true, yo.id()));
    }

    @PostMapping("/{id}/aprobar")
    @Operation(summary = "Aprobar: la cuenta pasa a ser anfitrión")
    public ApiResponse<Void> aprobar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        service.aprobar(id, yo.id());
        return ApiResponse.ok("Anfitrión verificado.");
    }

    @PostMapping("/{id}/rechazar")
    @Operation(summary = "Rechazar con una observación para la persona")
    public ApiResponse<Void> rechazar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                      @Valid @RequestBody RechazarRequest req) {
        service.rechazar(id, req.observacion(), yo.id());
        return ApiResponse.ok("Solicitud rechazada.");
    }

    private static ResponseEntity<InputStreamResource> entregar(AlmacenamientoArchivos.ArchivoPrivado archivo) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .contentType(MediaType.parseMediaType(archivo.contentType()))
                .contentLength(archivo.tamano())
                .header("X-Content-Type-Options", "nosniff")
                .body(new InputStreamResource(archivo.contenido()));
    }
}
