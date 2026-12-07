package pe.turismomach.anfitriones.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.anfitriones.application.PerfilAnfitrionService;
import pe.turismomach.anfitriones.application.VerificacionService;
import pe.turismomach.anfitriones.dto.ActualizarAnfitrionRequest;
import pe.turismomach.anfitriones.dto.AnfitrionPublico;
import pe.turismomach.anfitriones.dto.AnfitrionTarjeta;
import pe.turismomach.anfitriones.dto.EnviarSolicitudRequest;
import pe.turismomach.anfitriones.dto.MiSolicitud;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;

import java.util.UUID;

@RestController
@RequestMapping("/api/anfitriones")
@RequiredArgsConstructor
@Tag(name = "Anfitriones")
public class AnfitrionesController {

    private final VerificacionService verificacion;
    private final PerfilAnfitrionService perfiles;

    @GetMapping
    @Operation(summary = "Anfitriones verificados, opcionalmente los que conocen un lugar (público)")
    public ApiResponse<PageResponse<AnfitrionTarjeta>> buscar(@RequestParam(required = false) @Nullable String lugar,
                                                             @RequestParam(defaultValue = "0") int pagina,
                                                             @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(perfiles.buscar(lugar, pagina, tamano));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Perfil público de un anfitrión (público)")
    public ApiResponse<AnfitrionPublico> perfil(@PathVariable UUID id) {
        return ApiResponse.ok(perfiles.publico(id));
    }

    @PostMapping(value = "/solicitud", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('anfitrion:solicitar')")
    @Operation(summary = "Pedir la verificación como anfitrión (DNI, selfie y presentación)")
    public ApiResponse<MiSolicitud> solicitar(@AuthenticationPrincipal UsuarioAutenticado yo,
                                              @Valid @ModelAttribute EnviarSolicitudRequest req) {
        return ApiResponse.ok("Recibimos tu solicitud. Te avisaremos cuando la revisemos.", verificacion.enviar(yo.id(), req));
    }

    @GetMapping("/solicitud/mia")
    @Operation(summary = "Estado de mi última solicitud (vacío si nunca pedí)")
    public ApiResponse<MiSolicitud> miSolicitud(@AuthenticationPrincipal UsuarioAutenticado yo) {
        return ApiResponse.ok(verificacion.ultimaDe(yo.id()).orElse(null));
    }

    @GetMapping("/yo")
    @PreAuthorize("hasRole('ANFITRION')")
    @Operation(summary = "Mi perfil de anfitrión")
    public ApiResponse<AnfitrionPublico> mio(@AuthenticationPrincipal UsuarioAutenticado yo) {
        return ApiResponse.ok(perfiles.mio(yo.id()));
    }

    @PutMapping("/yo")
    @PreAuthorize("hasRole('ANFITRION')")
    @Operation(summary = "Editar mi perfil de anfitrión")
    public ApiResponse<AnfitrionPublico> actualizar(@AuthenticationPrincipal UsuarioAutenticado yo,
                                                    @Valid @RequestBody ActualizarAnfitrionRequest req) {
        return ApiResponse.ok("Perfil actualizado.", perfiles.actualizar(yo.id(), req));
    }
}
