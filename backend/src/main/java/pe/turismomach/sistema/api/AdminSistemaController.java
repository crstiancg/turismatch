package pe.turismomach.sistema.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.sistema.application.ResumenAdminService;
import pe.turismomach.sistema.dto.EntradaAuditoria;
import pe.turismomach.sistema.dto.ResumenAdmin;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin: tablero")
public class AdminSistemaController {

    private final ResumenAdminService service;

    @GetMapping("/resumen")
    @Operation(summary = "Cifras del tablero")
    public ApiResponse<ResumenAdmin> resumen() {
        return ApiResponse.ok(service.resumen());
    }

    @GetMapping("/auditoria")
    @Operation(summary = "Acciones del equipo, las más recientes primero")
    public ApiResponse<PageResponse<EntradaAuditoria>> auditoria(@RequestParam(defaultValue = "0") int pagina,
                                                                @RequestParam(defaultValue = "30") int tamano) {
        return ApiResponse.ok(service.auditoria(pagina, tamano));
    }
}
