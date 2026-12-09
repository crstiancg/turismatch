package pe.turismomach.categorias.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.categorias.application.CategoriasService;
import pe.turismomach.categorias.dto.CategoriaDto;
import pe.turismomach.compartido.response.ApiResponse;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
@RequiredArgsConstructor
@Tag(name = "Categorías")
public class CategoriasController {

    private final CategoriasService service;

    @GetMapping
    @Operation(summary = "Categorías para elegir (público): solo las activas, en el orden del panel")
    public ApiResponse<List<CategoriaDto>> activas() {
        return ApiResponse.ok(service.activas());
    }
}
