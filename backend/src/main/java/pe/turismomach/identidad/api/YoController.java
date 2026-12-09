package pe.turismomach.identidad.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;
import pe.turismomach.identidad.application.PerfilService;
import pe.turismomach.identidad.dto.ActualizarPerfilRequest;
import pe.turismomach.identidad.dto.CuentaActual;
import pe.turismomach.identidad.dto.GuardarGustosRequest;
import pe.turismomach.identidad.dto.Gustos;
import pe.turismomach.identidad.dto.PerfilPublico;

/** Lo de la persona que tiene la sesión abierta. */
@RestController
@RequestMapping("/api/yo")
@RequiredArgsConstructor
@Tag(name = "Mi cuenta")
public class YoController {

    private final PerfilService perfiles;

    @GetMapping
    @Operation(summary = "Mi cuenta: datos, roles y permisos")
    public ApiResponse<CuentaActual> yo(@AuthenticationPrincipal UsuarioAutenticado yo) {
        return ApiResponse.ok(perfiles.cuentaActual(yo.id()));
    }

    @GetMapping("/perfil")
    @Operation(summary = "Mi perfil público")
    public ApiResponse<PerfilPublico> perfil(@AuthenticationPrincipal UsuarioAutenticado yo) {
        return ApiResponse.ok(perfiles.publico(yo.id()));
    }

    @PutMapping("/perfil")
    @Operation(summary = "Editar mi perfil")
    public ApiResponse<PerfilPublico> actualizar(@AuthenticationPrincipal UsuarioAutenticado yo,
                                                 @Valid @RequestBody ActualizarPerfilRequest req) {
        return ApiResponse.ok("Perfil actualizado.", perfiles.actualizar(yo.id(), req));
    }

    @GetMapping("/gustos")
    @Operation(summary = "De dónde soy y qué me gusta")
    public ApiResponse<Gustos> gustos(@AuthenticationPrincipal UsuarioAutenticado yo) {
        return ApiResponse.ok(perfiles.gustos(yo.id()));
    }

    @PutMapping("/gustos")
    @Operation(summary = "Guardar de dónde soy y qué me gusta (responde las preguntas de bienvenida)")
    public ApiResponse<Gustos> guardarGustos(@AuthenticationPrincipal UsuarioAutenticado yo,
                                             @Valid @RequestBody GuardarGustosRequest req) {
        return ApiResponse.ok("Listo, ya sabemos qué te gusta.", perfiles.guardarGustos(yo.id(), req));
    }

    @PostMapping(value = "/foto", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Subir o cambiar mi foto (JPG, PNG o WebP, hasta 8 MB)")
    public ApiResponse<PerfilPublico> foto(@AuthenticationPrincipal UsuarioAutenticado yo,
                                           @RequestPart("foto") MultipartFile foto) {
        return ApiResponse.ok("Foto actualizada.", perfiles.cambiarFoto(yo.id(), foto));
    }

    @DeleteMapping("/foto")
    @Operation(summary = "Quitar mi foto")
    public ApiResponse<PerfilPublico> quitarFoto(@AuthenticationPrincipal UsuarioAutenticado yo) {
        return ApiResponse.ok("Foto eliminada.", perfiles.quitarFoto(yo.id()));
    }
}
