package pe.turismomach.categorias.api;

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
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.categorias.application.CategoriasService;
import pe.turismomach.categorias.dto.CategoriaDto;
import pe.turismomach.categorias.dto.GuardarCategoriaRequest;
import pe.turismomach.compartido.response.ApiResponse;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;

import java.util.List;

@RestController
@RequestMapping("/api/admin/categorias")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('categoria:gestionar')")
@Tag(name = "Admin: categorías")
public class AdminCategoriasController {

    private final CategoriasService service;

    @GetMapping
    @Operation(summary = "Todas las categorías (también las escondidas)")
    public ApiResponse<List<CategoriaDto>> todas() {
        return ApiResponse.ok(service.todas());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Crear una categoría (el código sale del nombre)")
    public ApiResponse<CategoriaDto> crear(@AuthenticationPrincipal UsuarioAutenticado yo,
                                           @Valid @RequestBody GuardarCategoriaRequest req) {
        return ApiResponse.ok("Categoría creada.", service.crear(req, yo.id()));
    }

    @PutMapping("/{codigo}")
    @Operation(summary = "Editar una categoría (nombre, color, orden o esconderla)")
    public ApiResponse<CategoriaDto> actualizar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable String codigo,
                                                @Valid @RequestBody GuardarCategoriaRequest req) {
        return ApiResponse.ok("Cambios guardados.", service.actualizar(codigo, req, yo.id()));
    }

    @PostMapping(value = "/{codigo}/foto", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Subir o cambiar la foto de una categoría (JPG, PNG o WebP, hasta 8 MB)")
    public ApiResponse<CategoriaDto> foto(@PathVariable String codigo, @RequestPart("foto") MultipartFile foto) {
        return ApiResponse.ok("Foto actualizada.", service.cambiarFoto(codigo, foto));
    }

    @DeleteMapping("/{codigo}/foto")
    @Operation(summary = "Quitar la foto de una categoría")
    public ApiResponse<CategoriaDto> quitarFoto(@PathVariable String codigo) {
        return ApiResponse.ok("Foto eliminada.", service.quitarFoto(codigo));
    }
}
