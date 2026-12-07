package pe.turismomach.sistema.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.sistema.application.EstadoSistemaService;
import pe.turismomach.sistema.dto.EstadoSistemaResponse;

@RestController
@RequestMapping("/api/sistema")
@RequiredArgsConstructor
@Tag(name = "Sistema")
public class SistemaController {

    private final EstadoSistemaService service;

    @GetMapping("/estado")
    @Operation(summary = "Estado de la API, la base de datos y el almacenamiento (público)")
    public ApiResponse<EstadoSistemaResponse> estado() {
        return ApiResponse.ok(service.estado());
    }
}
