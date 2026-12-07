package pe.turismomach.identidad.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.identidad.application.PerfilService;
import pe.turismomach.identidad.dto.PerfilPublico;

import java.util.UUID;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
@Tag(name = "Usuarios")
public class UsuariosController {

    private final PerfilService perfiles;

    @GetMapping("/{id}")
    @Operation(summary = "Perfil público de una persona (público)")
    public ApiResponse<PerfilPublico> perfil(@PathVariable UUID id) {
        return ApiResponse.ok(perfiles.publico(id));
    }
}
