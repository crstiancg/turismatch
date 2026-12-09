package pe.turismomach.publicaciones.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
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
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;
import pe.turismomach.publicaciones.application.PublicacionesService;
import pe.turismomach.publicaciones.dto.CrearPublicacionRequest;
import pe.turismomach.publicaciones.dto.EditarPublicacionRequest;
import pe.turismomach.publicaciones.dto.PortadaPublicacion;
import pe.turismomach.publicaciones.dto.PublicacionDetalle;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/publicaciones")
@RequiredArgsConstructor
@Tag(name = "Publicaciones")
public class PublicacionesController {

    private final PublicacionesService service;

    @GetMapping
    @Operation(summary = "Publicaciones del perfil de un anfitrión, de la más nueva a la más antigua (público)")
    public ApiResponse<PageResponse<PublicacionDetalle>> delAnfitrion(@RequestParam UUID anfitrion,
                                                                      @RequestParam(defaultValue = "0") int pagina,
                                                                      @RequestParam(defaultValue = "12") int tamano) {
        return ApiResponse.ok(service.delAnfitrion(anfitrion, pagina, tamano));
    }

    @GetMapping("/recientes")
    @Operation(summary = "Publicaciones de todos los anfitriones, de la más nueva a la más antigua, para el inicio (público)")
    public ApiResponse<PageResponse<PublicacionDetalle>> recientes(@RequestParam(defaultValue = "0") int pagina,
                                                                   @RequestParam(defaultValue = "8") int tamano) {
        return ApiResponse.ok(service.recientes(pagina, tamano));
    }

    @GetMapping("/portadas")
    @Operation(summary = "Las 4 fotos más nuevas de varios anfitriones a la vez, una por publicación (público, hasta 50)")
    public ApiResponse<Map<UUID, List<PortadaPublicacion>>> portadas(@RequestParam Set<UUID> anfitriones) {
        if (anfitriones.size() > 50) throw AppException.badRequest("Pide como máximo 50 anfitriones a la vez.");
        return ApiResponse.ok(service.portadas(anfitriones));
    }

    @GetMapping("/para-ti")
    @Operation(summary = "Publicaciones para mi inicio: las de los anfitriones que sigo suben")
    public ApiResponse<PageResponse<PublicacionDetalle>> paraTi(@AuthenticationPrincipal UsuarioAutenticado yo,
                                                                @RequestParam(defaultValue = "0") int pagina,
                                                                @RequestParam(defaultValue = "8") int tamano) {
        return ApiResponse.ok(service.paraTi(yo.id(), pagina, tamano));
    }

    @GetMapping("/siguiendo")
    @Operation(summary = "Publicaciones de los anfitriones que sigo, de la más nueva a la más antigua")
    public ApiResponse<PageResponse<PublicacionDetalle>> siguiendo(@AuthenticationPrincipal UsuarioAutenticado yo,
                                                                   @RequestParam(defaultValue = "0") int pagina,
                                                                   @RequestParam(defaultValue = "8") int tamano) {
        return ApiResponse.ok(service.siguiendo(yo.id(), pagina, tamano));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Una publicación (público)")
    public ApiResponse<PublicacionDetalle> detalle(@PathVariable UUID id) {
        return ApiResponse.ok(service.detalle(id));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('publicacion:crear')")
    @Operation(summary = "Compartir una publicación en mi perfil (de 1 a 10 fotos; texto y lugar opcionales)")
    public ApiResponse<PublicacionDetalle> crear(@AuthenticationPrincipal UsuarioAutenticado yo,
                                                 @Valid @ModelAttribute CrearPublicacionRequest req) {
        return ApiResponse.ok("Publicación compartida.", service.crear(yo.id(), req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('publicacion:crear')")
    @Operation(summary = "Cambiar el texto o el lugar de una publicación propia")
    public ApiResponse<PublicacionDetalle> editar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                                  @Valid @RequestBody EditarPublicacionRequest req) {
        return ApiResponse.ok("Publicación actualizada.", service.editar(yo.id(), id, req));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('publicacion:crear')")
    @Operation(summary = "Eliminar una publicación propia")
    public ApiResponse<Void> eliminar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        service.eliminar(yo.id(), id);
        return ApiResponse.ok("Publicación eliminada.");
    }
}
