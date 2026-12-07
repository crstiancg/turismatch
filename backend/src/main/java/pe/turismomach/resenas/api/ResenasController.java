package pe.turismomach.resenas.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;
import pe.turismomach.resenas.application.ResenasService;
import pe.turismomach.resenas.dto.CrearResenaRequest;
import pe.turismomach.resenas.dto.ResenaDto;
import pe.turismomach.resenas.dto.ResumenResenas;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/resenas")
@RequiredArgsConstructor
@Tag(name = "Reseñas")
public class ResenasController {

    private final ResenasService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('resena:crear')")
    @Operation(summary = "Reseñar una experiencia completada")
    public ApiResponse<ResenaDto> crear(@AuthenticationPrincipal UsuarioAutenticado yo, @Valid @RequestBody CrearResenaRequest req) {
        return ApiResponse.ok("¡Gracias por tu reseña!", service.crear(yo.id(), req));
    }

    @GetMapping("/mias")
    @Operation(summary = "Las reseñas que escribí")
    public ApiResponse<List<ResenaDto>> mias(@AuthenticationPrincipal UsuarioAutenticado yo) {
        return ApiResponse.ok(service.mias(yo.id()));
    }

    @GetMapping("/anfitrion/{id}")
    @Operation(summary = "Reseñas visibles de un anfitrión (público)")
    public ApiResponse<PageResponse<ResenaDto>> deAnfitrion(@PathVariable UUID id,
                                                           @RequestParam(defaultValue = "0") int pagina,
                                                           @RequestParam(defaultValue = "10") int tamano) {
        return ApiResponse.ok(service.deAnfitrion(id, pagina, tamano));
    }

    @GetMapping("/resumenes")
    @Operation(summary = "Promedio y cantidad de reseñas de varios anfitriones a la vez (público, hasta 50)")
    public ApiResponse<Map<UUID, ResumenResenas>> resumenes(@RequestParam Set<UUID> anfitriones) {
        if (anfitriones.size() > 50) throw AppException.badRequest("Pide como máximo 50 anfitriones a la vez.");
        return ApiResponse.ok(service.resumenes(anfitriones));
    }

    @GetMapping("/anfitrion/{id}/resumen")
    @Operation(summary = "Promedio y cantidad de reseñas de un anfitrión (público)")
    public ApiResponse<ResumenResenas> resumen(@PathVariable UUID id) {
        return ApiResponse.ok(service.resumen(id));
    }
}
