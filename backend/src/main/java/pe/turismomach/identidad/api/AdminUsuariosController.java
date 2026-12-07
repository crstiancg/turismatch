package pe.turismomach.identidad.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.Nullable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;
import pe.turismomach.identidad.application.AdminUsuariosService;
import pe.turismomach.identidad.dto.RolConPermisos;
import pe.turismomach.identidad.dto.RolesRequest;
import pe.turismomach.identidad.dto.SuspenderRequest;
import pe.turismomach.identidad.dto.UsuarioAdmin;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('usuario:gestionar')")
@Tag(name = "Admin: usuarios")
public class AdminUsuariosController {

    private final AdminUsuariosService service;

    @GetMapping("/usuarios")
    @Operation(summary = "Buscar cuentas por nombre o correo, rol y estado")
    public ApiResponse<PageResponse<UsuarioAdmin>> buscar(@RequestParam(required = false) @Nullable String texto,
                                                          @RequestParam(required = false) @Nullable String rol,
                                                          @RequestParam(required = false) @Nullable String estado,
                                                          @RequestParam(defaultValue = "0") int pagina,
                                                          @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(service.buscar(texto, rol, estado, pagina, tamano));
    }

    @PostMapping("/usuarios/{id}/suspender")
    @Operation(summary = "Suspender una cuenta (cierra sus sesiones)")
    public ApiResponse<Void> suspender(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                       @Valid @RequestBody SuspenderRequest req) {
        service.suspender(id, req.motivo(), yo.id());
        return ApiResponse.ok("Cuenta suspendida.");
    }

    @PostMapping("/usuarios/{id}/reactivar")
    @Operation(summary = "Reactivar una cuenta suspendida")
    public ApiResponse<Void> reactivar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        service.reactivar(id, yo.id());
        return ApiResponse.ok("Cuenta reactivada.");
    }

    @PutMapping("/usuarios/{id}/roles")
    @Operation(summary = "Cambiar los roles de una cuenta")
    public ApiResponse<Void> roles(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                   @Valid @RequestBody RolesRequest req) {
        service.cambiarRoles(id, req.roles(), yo.id());
        return ApiResponse.ok("Roles actualizados.");
    }

    @GetMapping("/roles")
    @Operation(summary = "Roles y sus permisos")
    public ApiResponse<List<RolConPermisos>> catalogoRoles() {
        return ApiResponse.ok(service.roles());
    }
}
