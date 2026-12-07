package pe.turismomach.lugares.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.lugares.domain.Categoria;
import pe.turismomach.lugares.domain.EstadoLugar;
import pe.turismomach.lugares.dto.CiudadDto;
import pe.turismomach.lugares.dto.LugarDetalle;
import pe.turismomach.lugares.dto.LugarTarjeta;
import pe.turismomach.lugares.dto.RegionDto;
import pe.turismomach.lugares.infrastructure.CiudadRepository;
import pe.turismomach.lugares.infrastructure.ConsultaLugares;
import pe.turismomach.lugares.infrastructure.LugarRepository;
import pe.turismomach.lugares.infrastructure.RegionRepository;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/** Lecturas públicas del catálogo: solo lugares publicados. */
@Service
@RequiredArgsConstructor
public class CatalogoLugaresService {

    private static final double RADIO_POR_DEFECTO_KM = 50;

    private final ConsultaLugares consulta;
    private final LugarRepository lugares;
    private final RegionRepository regiones;
    private final CiudadRepository ciudades;
    private final VistaLugares vista;

    public record Busqueda(String texto, String ciudad, Categoria categoria, Double lat, Double lng, Double radioKm) {}

    @Transactional(readOnly = true)
    public PageResponse<LugarTarjeta> buscar(Busqueda b, int pagina, int tamano) {
        if ((b.lat() == null) != (b.lng() == null)) {
            throw AppException.badRequest("Para buscar cerca envía latitud y longitud.");
        }
        Double radio = b.lat() == null ? null : (b.radioKm() == null ? RADIO_POR_DEFECTO_KM : Math.clamp(b.radioKm(), 1, 500));
        var filtro = new ConsultaLugares.Filtro(b.texto(), b.ciudad(), b.categoria() == null ? null : b.categoria().name(),
                b.lat(), b.lng(), radio, EstadoLugar.PUBLICADO.name());
        return paginar(filtro, pagina, tamano);
    }

    @Transactional(readOnly = true)
    public List<LugarTarjeta> mapa() {
        return consulta.paraMapa().stream().map(vista::tarjeta).toList();
    }

    @Transactional(readOnly = true)
    public LugarDetalle detalle(String slug) {
        return lugares.findBySlugAndEstado(slug, EstadoLugar.PUBLICADO).map(vista::detalle)
                .orElseThrow(() -> AppException.notFound("No encontramos ese lugar."));
    }

    @Transactional(readOnly = true)
    public List<RegionDto> regiones() {
        Map<UUID, List<CiudadDto>> porRegion = ciudades.findAllByOrderByNombre().stream()
                .collect(Collectors.groupingBy(c -> c.getRegionId(), Collectors.mapping(
                        c -> new CiudadDto(c.getId(), c.getNombre(), c.getSlug(), c.getZonaHoraria()), Collectors.toList())));
        return regiones.findAllByOrderByNombre().stream()
                .map(r -> new RegionDto(r.getId(), r.getNombre(), r.getSlug(), porRegion.getOrDefault(r.getId(), List.of())))
                .toList();
    }

    /** Usado también por el panel admin (mismo armado de página). */
    PageResponse<LugarTarjeta> paginar(ConsultaLugares.Filtro filtro, int pagina, int tamano) {
        int tam = Math.clamp(tamano, 1, 50);
        int pag = Math.max(pagina, 0);
        ConsultaLugares.Pagina p = consulta.buscar(filtro, pag, tam);
        int totalPaginas = (int) Math.ceil((double) p.total() / tam);
        return new PageResponse<>(p.filas().stream().map(vista::tarjeta).toList(), pag, tam, p.total(), totalPaginas,
                pag + 1 >= totalPaginas);
    }
}
