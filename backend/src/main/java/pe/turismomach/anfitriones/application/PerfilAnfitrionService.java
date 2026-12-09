package pe.turismomach.anfitriones.application;

import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.anfitriones.domain.Anfitrion;
import pe.turismomach.anfitriones.dto.ActualizarAnfitrionRequest;
import pe.turismomach.anfitriones.dto.AnfitrionPublico;
import pe.turismomach.anfitriones.dto.AnfitrionTarjeta;
import pe.turismomach.anfitriones.dto.Cercania;
import pe.turismomach.anfitriones.infrastructure.AnfitrionRepository;
import pe.turismomach.anfitriones.infrastructure.ConsultaAnfitriones;
import pe.turismomach.anfitriones.infrastructure.Seguidores;
import pe.turismomach.categorias.CategoriasApi;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.texto.Idiomas;
import pe.turismomach.identidad.CuentaReactivada;
import pe.turismomach.identidad.CuentaSuspendida;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.lugares.LugarResumen;
import pe.turismomach.lugares.LugaresApi;

import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Perfil público del anfitrión: verlo, buscarlo (por nombre, lugar y zona) y editarlo. */
@Service
@RequiredArgsConstructor
public class PerfilAnfitrionService {

    private final AnfitrionRepository anfitriones;
    private final IdentidadApi identidad;
    private final LugaresApi lugares;
    private final CategoriasApi categorias;
    private final ConsultaAnfitriones consulta;
    private final Seguidores seguidores;

    /** El perfil público; {@code quienMira} (nulo sin sesión) sirve para saber si ya lo sigue. */
    @Transactional(readOnly = true)
    public AnfitrionPublico publico(UUID cuentaId, @Nullable UUID quienMira) {
        Anfitrion a = anfitriones.findById(cuentaId).filter(Anfitrion::isActivo)
                .orElseThrow(() -> AppException.notFound("Este anfitrión no existe o ya no está disponible."));
        return publico(a, quienMira);
    }

    @Transactional(readOnly = true)
    public AnfitrionPublico mio(UUID cuentaId) {
        return publico(anfitriones.findById(cuentaId)
                .orElseThrow(() -> AppException.notFound("Aún no tienes perfil de anfitrión.")), cuentaId);
    }

    /**
     * Buscar anfitriones por nombre (sin tildes) y, si se pide, por un lugar que conocen o una categoría. Con sesión, primero los de la
     * zona de quien busca: los que viven en su región y luego los que conocen lugares de ella (ver {@link ConsultaAnfitriones}).
     */
    @Transactional(readOnly = true)
    public PageResponse<AnfitrionTarjeta> buscar(@Nullable String texto, @Nullable String lugarSlug, @Nullable String categoria,
                                                 @Nullable UUID quienBusca, int pagina, int tamano) {
        int pag = Math.max(pagina, 0);
        int tam = Math.clamp(tamano, 1, 50);
        UUID lugarId = lugarSlug == null || lugarSlug.isBlank() ? null
                : lugares.idPorSlug(lugarSlug).orElseThrow(() -> AppException.notFound("No encontramos ese lugar."));
        List<UUID> conNombre = texto == null || texto.isBlank() ? null : identidad.buscarPorNombre(texto);
        String region = quienBusca == null ? null : identidad.gustos(quienBusca).region();
        List<UUID> lugaresDeLaRegion = region == null ? List.of() : lugares.idsEnRegion(region);

        ConsultaAnfitriones.Pagina resultado = consulta.buscar(
                new ConsultaAnfitriones.Filtro(conNombre, lugarId, categoria == null || categoria.isBlank() ? null : categoria,
                        region, lugaresDeLaRegion), pag, tam);
        List<UUID> ids = resultado.filas().stream().map(ConsultaAnfitriones.Fila::id).toList();
        Map<UUID, Anfitrion> porId = anfitriones.findAllById(ids).stream()
                .collect(Collectors.toMap(Anfitrion::getCuentaId, Function.identity()));
        Map<UUID, PersonaResumen> personas = identidad.resumenes(ids);
        Map<UUID, Long> cuantos = seguidores.contar(ids);
        Set<UUID> sigue = quienBusca == null ? Set.of() : seguidores.seguidosEntre(quienBusca, ids);

        List<AnfitrionTarjeta> tarjetas = resultado.filas().stream().filter(f -> porId.containsKey(f.id())).map(f -> {
            Anfitrion a = porId.get(f.id());
            PersonaResumen p = personas.getOrDefault(f.id(), PersonaResumen.desconocida(f.id()));
            Cercania cercania = region == null ? null
                    : f.grupo() == 0 ? Cercania.VIVE_EN_TU_REGION : f.grupo() == 1 ? Cercania.CONOCE_TU_REGION : null;
            return new AnfitrionTarjeta(a.getCuentaId(), p.nombre(), p.fotoUrl(), a.getPresentacion(), a.getIdiomas(),
                    List.copyOf(a.getCategorias()), a.getVerificadoEn(), a.getRegion(), cercania,
                    cuantos.getOrDefault(f.id(), 0L), sigue.contains(f.id()));
        }).toList();
        return PageResponse.of(new PageImpl<>(tarjetas, PageRequest.of(pag, tam), resultado.total()));
    }

    @Transactional
    public AnfitrionPublico actualizar(UUID cuentaId, ActualizarAnfitrionRequest req) {
        Anfitrion a = anfitriones.findById(cuentaId)
                .orElseThrow(() -> AppException.forbidden("Solo los anfitriones verificados tienen este perfil."));
        List<String> idiomas = Idiomas.normalizar(req.idiomas());
        if (idiomas.isEmpty()) throw AppException.badRequest("Elige al menos un idioma válido.");
        Set<UUID> lugarIds = new LinkedHashSet<>(req.lugarIds());
        if (lugares.resumenes(lugarIds).size() != lugarIds.size()) {
            throw AppException.badRequest("Alguno de los lugares elegidos no existe.");
        }
        List<String> categoriasElegidas = categorias.validar(req.categorias(), a.getCategorias());
        a.actualizar(req.presentacion(), idiomas, categoriasElegidas, lugarIds);
        return publico(a, cuentaId);
    }

    @ApplicationModuleListener
    void alSuspender(CuentaSuspendida evento) {
        anfitriones.findById(evento.cuentaId()).ifPresent(a -> a.activar(false));
    }

    @ApplicationModuleListener
    void alReactivar(CuentaReactivada evento) {
        anfitriones.findById(evento.cuentaId()).ifPresent(a -> a.activar(true));
    }

    private AnfitrionPublico publico(Anfitrion a, @Nullable UUID quienMira) {
        PersonaResumen p = identidad.resumen(a.getCuentaId());
        List<LugarResumen> conoce = lugares.resumenes(a.getLugares()).values().stream()
                .sorted(Comparator.comparing(LugarResumen::nombre)).toList();
        long cuantos = seguidores.contar(List.of(a.getCuentaId())).getOrDefault(a.getCuentaId(), 0L);
        boolean sigue = quienMira != null && seguidores.sigue(a.getCuentaId(), quienMira);
        return new AnfitrionPublico(a.getCuentaId(), p.nombre(), p.fotoUrl(), a.getPresentacion(), a.getIdiomas(),
                List.copyOf(a.getCategorias()), conoce, a.getVerificadoEn(), a.getRegion(), cuantos, sigue);
    }
}
