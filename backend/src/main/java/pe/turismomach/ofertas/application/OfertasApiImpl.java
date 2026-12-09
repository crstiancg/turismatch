package pe.turismomach.ofertas.application;

import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.compartido.auditoria.Auditoria;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.lugares.LugarResumen;
import pe.turismomach.lugares.LugaresApi;
import pe.turismomach.ofertas.OfertaCancelada;
import pe.turismomach.ofertas.OfertaResumen;
import pe.turismomach.ofertas.OfertasApi;
import pe.turismomach.ofertas.domain.EstadoOferta;
import pe.turismomach.ofertas.domain.Oferta;
import pe.turismomach.ofertas.domain.OfertaFoto;
import pe.turismomach.ofertas.infrastructure.OfertaFotoRepository;
import pe.turismomach.ofertas.infrastructure.OfertaRepository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
class OfertasApiImpl implements OfertasApi {

    private final OfertaRepository ofertas;
    private final OfertaFotoRepository fotos;
    private final AlmacenamientoArchivos archivos;
    private final LugaresApi lugares;
    private final Auditoria auditoria;
    private final ApplicationEventPublisher eventos;

    @Override
    @Transactional(readOnly = true)
    public Optional<OfertaResumen> resumen(UUID ofertaId) {
        return Optional.ofNullable(resumenes(List.of(ofertaId)).get(ofertaId));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<UUID, OfertaResumen> resumenes(Collection<UUID> ofertaIds) {
        List<Oferta> lista = ofertas.findAllById(Set.copyOf(ofertaIds));
        Map<UUID, LugarResumen> lugaresPorId = lugares.resumenes(lista.stream().map(Oferta::getLugarId).toList());
        Map<UUID, String> portada = fotos.findByOfertaIdInOrderByOrdenAscCreatedAtAsc(lista.stream().map(Oferta::getId).toList())
                .stream().collect(Collectors.toMap(OfertaFoto::getOfertaId, f -> archivos.urlPublica(f.getClave()), (a, b) -> a));
        return lista.stream().map(o -> {
            LugarResumen l = lugaresPorId.get(o.getLugarId());
            return new OfertaResumen(o.getId(), o.getTitulo(), o.getAnfitrionId(), o.getLugarId(),
                    l == null ? "" : l.nombre(), l == null ? "America/Lima" : l.zonaHoraria(),
                    o.getInicio(), o.getDuracionMin(), o.getEstado().name(), o.cuposDisponibles(),
                    portada.getOrDefault(o.getId(), l == null ? null : l.fotoUrl()));
        }).collect(Collectors.toMap(OfertaResumen::id, Function.identity()));
    }

    @Override
    @Transactional
    public boolean reservarCupos(UUID ofertaId, int personas) {
        if (personas < 1) throw new IllegalArgumentException("personas debe ser >= 1");
        return ofertas.reservar(ofertaId, personas, Instant.now()) == 1;
    }

    @Override
    @Transactional
    public void liberarCupos(UUID ofertaId, int personas) {
        ofertas.liberar(ofertaId, personas);
    }

    @Override
    @Transactional
    public void cancelarPorModeracion(UUID ofertaId, String motivo, UUID adminId) {
        Oferta o = ofertas.findById(ofertaId).orElseThrow(() -> AppException.notFound("Oferta no encontrada."));
        if (o.getEstado() == EstadoOferta.CANCELADA) return;
        o.cancelarPorModeracion(motivo);
        auditoria.registrar(adminId, "OFERTA_CANCELADA_MODERACION", "OFERTA", ofertaId, motivo);
        eventos.publishEvent(new OfertaCancelada(o.getId(), o.getAnfitrionId(), o.getTitulo(), motivo));
    }

    @Override
    @Transactional(readOnly = true)
    public long contarPublicadasFuturas() {
        return ofertas.countByEstadoAndInicioAfter(EstadoOferta.PUBLICADA, Instant.now());
    }
}
