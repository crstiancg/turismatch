package pe.turismomach.lugares.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.lugares.LugarResumen;
import pe.turismomach.lugares.LugaresApi;
import pe.turismomach.lugares.domain.EstadoLugar;
import pe.turismomach.lugares.domain.Lugar;
import pe.turismomach.lugares.infrastructure.ConsultaLugares;
import pe.turismomach.lugares.infrastructure.LugarRepository;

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
class LugaresApiImpl implements LugaresApi {

    private final ConsultaLugares consulta;
    private final LugarRepository lugares;
    private final VistaLugares vista;

    @Override
    @Transactional(readOnly = true)
    public Optional<LugarResumen> publicado(UUID lugarId) {
        return consulta.porIds(List.of(lugarId)).stream()
                .filter(f -> EstadoLugar.PUBLICADO.name().equals(f.estado()))
                .findFirst()
                .map(vista::resumen);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<UUID, LugarResumen> resumenes(Collection<UUID> lugarIds) {
        return consulta.porIds(Set.copyOf(lugarIds)).stream()
                .map(vista::resumen)
                .collect(Collectors.toMap(LugarResumen::id, Function.identity()));
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<UUID> idPorSlug(String slug) {
        return lugares.findBySlugAndEstado(slug, EstadoLugar.PUBLICADO).map(Lugar::getId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UUID> idsCerca(double lat, double lng, double radioKm) {
        return consulta.idsCerca(lat, lng, radioKm);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UUID> idsEnRegion(String regionSlug) {
        return consulta.idsEnRegion(regionSlug);
    }

    @Override
    @Transactional(readOnly = true)
    public long contarPublicados() {
        return lugares.countByEstado(EstadoLugar.PUBLICADO);
    }
}
