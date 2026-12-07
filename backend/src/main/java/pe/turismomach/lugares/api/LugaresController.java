package pe.turismomach.lugares.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.Nullable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.lugares.application.CatalogoLugaresService;
import pe.turismomach.lugares.domain.Categoria;
import pe.turismomach.lugares.dto.LugarDetalle;
import pe.turismomach.lugares.dto.LugarTarjeta;
import pe.turismomach.lugares.dto.RegionDto;

import java.util.List;

/** Catálogo público: se ve sin cuenta. */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Lugares")
public class LugaresController {

    private final CatalogoLugaresService catalogo;

    @GetMapping("/lugares")
    @Operation(summary = "Buscar lugares publicados por texto, ciudad, categoría o cercanía (lat, lng, radioKm)")
    public ApiResponse<PageResponse<LugarTarjeta>> buscar(@RequestParam(required = false) @Nullable String texto,
                                                         @RequestParam(required = false) @Nullable String ciudad,
                                                         @RequestParam(required = false) @Nullable Categoria categoria,
                                                         @RequestParam(required = false) @Nullable Double lat,
                                                         @RequestParam(required = false) @Nullable Double lng,
                                                         @RequestParam(required = false) @Nullable Double radioKm,
                                                         @RequestParam(defaultValue = "0") int pagina,
                                                         @RequestParam(defaultValue = "20") int tamano) {
        var busqueda = new CatalogoLugaresService.Busqueda(texto, ciudad, categoria, lat, lng, radioKm);
        return ApiResponse.ok(catalogo.buscar(busqueda, pagina, tamano));
    }

    @GetMapping("/lugares/mapa")
    @Operation(summary = "Todos los lugares publicados, para el mapa")
    public ApiResponse<List<LugarTarjeta>> mapa() {
        return ApiResponse.ok(catalogo.mapa());
    }

    @GetMapping("/lugares/{slug}")
    @Operation(summary = "Detalle de un lugar publicado")
    public ApiResponse<LugarDetalle> detalle(@PathVariable String slug) {
        return ApiResponse.ok(catalogo.detalle(slug));
    }

    @GetMapping("/regiones")
    @Operation(summary = "Regiones con sus ciudades")
    public ApiResponse<List<RegionDto>> regiones() {
        return ApiResponse.ok(catalogo.regiones());
    }
}
