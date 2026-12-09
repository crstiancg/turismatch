package pe.turismomach.ofertas.api;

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
import pe.turismomach.ofertas.application.OfertasService;
import pe.turismomach.ofertas.dto.CancelarOfertaRequest;
import pe.turismomach.ofertas.dto.GuardarOfertaRequest;
import pe.turismomach.ofertas.dto.OfertaDetalle;
import pe.turismomach.ofertas.dto.OfertaTarjeta;

import java.time.Instant;
import java.util.UUID;

@RestController
@RequestMapping("/api/ofertas")
@RequiredArgsConstructor
@Tag(name = "Ofertas")
public class OfertasController {

    private final OfertasService service;

    @GetMapping
    @Operation(summary = "Próximas ofertas publicadas, por lugar, región, categoría, anfitrión, fechas o cercanía (público)")
    public ApiResponse<PageResponse<OfertaTarjeta>> buscar(@RequestParam(required = false) @Nullable String lugar,
                                                          @RequestParam(required = false) @Nullable String region,
                                                          @RequestParam(required = false) @Nullable String categoria,
                                                          @RequestParam(required = false) @Nullable UUID anfitrion,
                                                          @RequestParam(required = false) @Nullable Instant desde,
                                                          @RequestParam(required = false) @Nullable Instant hasta,
                                                          @RequestParam(required = false) @Nullable Double lat,
                                                          @RequestParam(required = false) @Nullable Double lng,
                                                          @RequestParam(required = false) @Nullable Double radioKm,
                                                          @RequestParam(defaultValue = "0") int pagina,
                                                          @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(service.buscar(new OfertasService.Busqueda(lugar, region, categoria, anfitrion, desde, hasta, lat, lng, radioKm), pagina, tamano));
    }

    @GetMapping("/para-ti")
    @Operation(summary = "Próximas salidas para mí: primero las que van con mis gustos y mi región")
    public ApiResponse<PageResponse<OfertaTarjeta>> paraTi(@AuthenticationPrincipal UsuarioAutenticado yo,
                                                          @RequestParam(defaultValue = "0") int pagina,
                                                          @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(service.paraTi(yo.id(), pagina, tamano));
    }

    @GetMapping("/siguiendo")
    @Operation(summary = "Próximas salidas de los anfitriones que sigo")
    public ApiResponse<PageResponse<OfertaTarjeta>> siguiendo(@AuthenticationPrincipal UsuarioAutenticado yo,
                                                             @RequestParam(defaultValue = "0") int pagina,
                                                             @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(service.siguiendo(yo.id(), pagina, tamano));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Detalle de una oferta (público; un borrador solo lo ve su anfitrión)")
    public ApiResponse<OfertaDetalle> detalle(@AuthenticationPrincipal @Nullable UsuarioAutenticado yo, @PathVariable UUID id) {
        return ApiResponse.ok(service.detalle(id, yo == null ? null : yo.id()));
    }

    @GetMapping("/mias")
    @PreAuthorize("hasAuthority('oferta:publicar')")
    @Operation(summary = "Mis ofertas (todas, de la más nueva a la más antigua)")
    public ApiResponse<PageResponse<OfertaTarjeta>> mias(@AuthenticationPrincipal UsuarioAutenticado yo,
                                                        @RequestParam(defaultValue = "0") int pagina,
                                                        @RequestParam(defaultValue = "20") int tamano) {
        return ApiResponse.ok(service.mias(yo.id(), pagina, tamano));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('oferta:publicar')")
    @Operation(summary = "Crear una oferta (queda en borrador)")
    public ApiResponse<OfertaDetalle> crear(@AuthenticationPrincipal UsuarioAutenticado yo,
                                            @Valid @RequestBody GuardarOfertaRequest req) {
        return ApiResponse.ok("Oferta guardada como borrador.", service.crear(yo.id(), req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('oferta:publicar')")
    @Operation(summary = "Editar una oferta propia")
    public ApiResponse<OfertaDetalle> actualizar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                                 @Valid @RequestBody GuardarOfertaRequest req) {
        return ApiResponse.ok("Cambios guardados.", service.actualizar(yo.id(), id, req));
    }

    @PostMapping("/{id}/publicar")
    @PreAuthorize("hasAuthority('oferta:publicar')")
    @Operation(summary = "Publicar una oferta propia")
    public ApiResponse<OfertaDetalle> publicar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id) {
        return ApiResponse.ok("Oferta publicada.", service.publicar(yo.id(), id));
    }

    @PostMapping("/{id}/cancelar")
    @PreAuthorize("hasAuthority('oferta:publicar')")
    @Operation(summary = "Cancelar una oferta propia (avisa a quienes se unieron)")
    public ApiResponse<OfertaDetalle> cancelar(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                               @Valid @RequestBody CancelarOfertaRequest req) {
        return ApiResponse.ok("Oferta cancelada.", service.cancelar(yo.id(), id, req.motivo()));
    }

    @PostMapping(value = "/{id}/fotos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('oferta:publicar')")
    @Operation(summary = "Agregar una foto a una oferta propia")
    public ApiResponse<OfertaDetalle> agregarFoto(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                                  @RequestPart("foto") MultipartFile foto) {
        return ApiResponse.ok("Foto agregada.", service.agregarFoto(yo.id(), id, foto));
    }

    @DeleteMapping("/{id}/fotos/{fotoId}")
    @PreAuthorize("hasAuthority('oferta:publicar')")
    @Operation(summary = "Quitar una foto de una oferta propia")
    public ApiResponse<OfertaDetalle> eliminarFoto(@AuthenticationPrincipal UsuarioAutenticado yo, @PathVariable UUID id,
                                                   @PathVariable UUID fotoId) {
        return ApiResponse.ok("Foto eliminada.", service.eliminarFoto(yo.id(), id, fotoId));
    }
}
