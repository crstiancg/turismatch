package pe.turismomach.ofertas.application;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.lugares.LugarResumen;
import pe.turismomach.lugares.LugaresApi;
import pe.turismomach.ofertas.domain.Oferta;
import pe.turismomach.ofertas.domain.OfertaFoto;
import pe.turismomach.ofertas.dto.OfertaDetalle;
import pe.turismomach.ofertas.dto.OfertaFotoDto;
import pe.turismomach.ofertas.dto.OfertaTarjeta;
import pe.turismomach.ofertas.infrastructure.OfertaFotoRepository;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/** Arma tarjetas y detalles. Los listados piden lugares, personas y fotos en lote (sin N+1). */
@Component
@RequiredArgsConstructor
class VistaOfertas {

    private final LugaresApi lugares;
    private final IdentidadApi identidad;
    private final OfertaFotoRepository fotos;
    private final AlmacenamientoArchivos archivos;

    PageResponse<OfertaTarjeta> tarjetas(Page<Oferta> page) {
        List<Oferta> ofertas = page.getContent();
        Map<UUID, LugarResumen> lugaresPorId = lugares.resumenes(ofertas.stream().map(Oferta::getLugarId).toList());
        Map<UUID, PersonaResumen> personas = identidad.resumenes(ofertas.stream().map(Oferta::getAnfitrionId).toList());
        Map<UUID, String> portada = fotos.findByOfertaIdInOrderByOrdenAscCreatedAtAsc(ofertas.stream().map(Oferta::getId).toList())
                .stream().collect(Collectors.toMap(OfertaFoto::getOfertaId, f -> archivos.urlPublica(f.getClave()), (a, b) -> a));
        Instant ahora = Instant.now();
        return PageResponse.of(page.map(o -> {
            LugarResumen lugar = lugaresPorId.get(o.getLugarId());
            String foto = portada.getOrDefault(o.getId(), lugar == null ? null : lugar.fotoUrl());
            return new OfertaTarjeta(o.getId(), o.getTitulo(), o.getInicio(), o.getDuracionMin(), o.getPrecioPen(),
                    o.getCuposTotales(), o.cuposDisponibles(), o.getIdiomas(), List.copyOf(o.getCategorias()), o.getEstado(), finalizada(o, ahora),
                    lugar, personas.getOrDefault(o.getAnfitrionId(), PersonaResumen.desconocida(o.getAnfitrionId())), foto);
        }));
    }

    OfertaDetalle detalle(Oferta o) {
        LugarResumen lugar = lugares.resumenes(List.of(o.getLugarId())).get(o.getLugarId());
        List<OfertaFotoDto> lista = fotos.findByOfertaIdOrderByOrdenAscCreatedAtAsc(o.getId()).stream()
                .map(f -> new OfertaFotoDto(f.getId(), archivos.urlPublica(f.getClave()))).toList();
        return new OfertaDetalle(o.getId(), o.getTitulo(), o.getDescripcion(), o.getInicio(), o.getDuracionMin(), o.getPrecioPen(),
                o.getCuposTotales(), o.cuposDisponibles(), o.getPuntoEncuentro(), o.getIdiomas(), List.copyOf(o.getCategorias()), o.getEstado(),
                o.getMotivoCancelacion(), finalizada(o, Instant.now()), lugar, identidad.resumen(o.getAnfitrionId()), lista);
    }

    private static boolean finalizada(Oferta o, Instant ahora) {
        return o.getInicio().plusSeconds(o.getDuracionMin() * 60L).isBefore(ahora);
    }
}
