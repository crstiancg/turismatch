package pe.turismomach.lugares.api;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;
import pe.turismomach.lugares.application.AdminLugaresService;
import pe.turismomach.lugares.domain.Categoria;
import pe.turismomach.lugares.domain.EstadoLugar;
import pe.turismomach.lugares.dto.CiudadDto;
import pe.turismomach.lugares.dto.CrearCiudadRequest;
import pe.turismomach.lugares.dto.CrearRegionRequest;
import pe.turismomach.lugares.dto.GuardarLugarRequest;
import pe.turismomach.lugares.dto.LugarDetalle;
import pe.turismomach.lugares.dto.LugarTarjeta;
import pe.turismomach.lugares.dto.OrdenFotosRequest;
import pe.turismomach.lugares.dto.RegionDto;

import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('lugar:gestionar')")
@Tag(name = "Admin: lugares")
public class AdminLugaresController {

    private final AdminLugaresService service;

    @GetMapping("/lugares")
    @Operation(summary = "Todos los lugares (borradores incluidos)")
    public ApiResponse<PageResponse<LugarTarjeta>> buscar(@RequestParam(required = false) @Nullable String texto,
                                                         @RequestParam(required = false) @Nullable EstadoLugar estado,
                                                         @RequestParam(required = false) @Nullable Categoria categoria,
                                                         @RequestParam(defaultValue = "0") int pagina,
                                                         @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(service.buscar(texto, estado, categoria, pagina, tamano));
    }

    @GetMapping("/lugares/{id}")
    @Operation(summary = "Detalle de un lugar (también borradores)")
    public ApiResponse<LugarDetalle> detalle(@PathVariable UUID id) {
        return ApiResponse.ok(service.detalle(id));
    }

    @PostMapping("/lugares")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Crear un lugar (queda en borrador)")
    public ApiResponse<LugarDetalle> crear(@AuthenticationPrincipal UsuarioAutenticado yo,
                                           @Valid @RequestBody GuardarLugarRequest req) {
        return ApiResponse.ok("Lugar creado.", service.crear(req, yo.id()));
    }

    @PutMapping("/lugares/{id}")
    @Operation(summary = "Editar un lugar")
    public ApiResponse<LugarDetalle> actualizar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                                @Valid @RequestBody GuardarLugarRequest req) {
        return ApiResponse.ok("Cambios guardados.", service.actualizar(id, req, yo.id()));
    }

    @PostMapping("/lugares/{id}/publicar")
    @Operation(summary = "Publicar un lugar")
    public ApiResponse<LugarDetalle> publicar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        return ApiResponse.ok("Lugar publicado.", service.publicar(id, true, yo.id()));
    }

    @PostMapping("/lugares/{id}/despublicar")
    @Operation(summary = "Pasar un lugar a borrador")
    public ApiResponse<LugarDetalle> despublicar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        return ApiResponse.ok("El lugar volvió a borrador.", service.publicar(id, false, yo.id()));
    }

    @DeleteMapping("/lugares/{id}")
    @Operation(summary = "Eliminar un lugar en borrador")
    public ApiResponse<Void> eliminar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        service.eliminar(id, yo.id());
        return ApiResponse.ok("Lugar eliminado.");
    }

    @PostMapping(value = "/lugares/{id}/fotos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Agregar una foto (JPG, PNG o WebP, hasta 8 MB)")
    public ApiResponse<LugarDetalle> agregarFoto(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                                 @RequestPart("foto") MultipartFile foto,
                                                 @RequestParam(required = false) @Nullable String credito) {
        return ApiResponse.ok("Foto agregada.", service.agregarFoto(id, foto, credito, yo.id()));
    }

    @DeleteMapping("/lugares/{id}/fotos/{fotoId}")
    @Operation(summary = "Eliminar una foto")
    public ApiResponse<LugarDetalle> eliminarFoto(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                                  @PathVariable UUID fotoId) {
        return ApiResponse.ok("Foto eliminada.", service.eliminarFoto(id, fotoId, yo.id()));
    }

    @PutMapping("/lugares/{id}/fotos/orden")
    @Operation(summary = "Ordenar las fotos (la primera es la portada)")
    public ApiResponse<LugarDetalle> ordenarFotos(@PathVariable UUID id, @Valid @RequestBody OrdenFotosRequest req) {
        return ApiResponse.ok(service.ordenarFotos(id, req.fotoIds()));
    }

    @PostMapping("/regiones")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Crear una región")
    public ApiResponse<RegionDto> crearRegion(@AuthenticationPrincipal UsuarioAutenticado yo,
                                              @Valid @RequestBody CrearRegionRequest req) {
        return ApiResponse.ok("Región creada.", service.crearRegion(req, yo.id()));
    }

    @PostMapping("/ciudades")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Crear una ciudad dentro de una región")
    public ApiResponse<CiudadDto> crearCiudad(@AuthenticationPrincipal UsuarioAutenticado yo,
                                              @Valid @RequestBody CrearCiudadRequest req) {
        return ApiResponse.ok("Ciudad creada.", service.crearCiudad(req, yo.id()));
    }
}
