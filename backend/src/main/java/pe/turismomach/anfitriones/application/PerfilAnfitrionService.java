package pe.turismomach.anfitriones.application;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.anfitriones.domain.Anfitrion;
import pe.turismomach.anfitriones.dto.ActualizarAnfitrionRequest;
import pe.turismomach.anfitriones.dto.AnfitrionPublico;
import pe.turismomach.anfitriones.dto.AnfitrionTarjeta;
import pe.turismomach.anfitriones.infrastructure.AnfitrionRepository;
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

/** Perfil público del anfitrión: verlo, buscarlo por lugar y editarlo. */
@Service
@RequiredArgsConstructor
public class PerfilAnfitrionService {

    private final AnfitrionRepository anfitriones;
    private final IdentidadApi identidad;
    private final LugaresApi lugares;
    private final CategoriasApi categorias;

    @Transactional(readOnly = true)
    public AnfitrionPublico publico(UUID cuentaId) {
        Anfitrion a = anfitriones.findById(cuentaId).filter(Anfitrion::isActivo)
                .orElseThrow(() -> AppException.notFound("Este anfitrión no existe o ya no está disponible."));
        return publico(a);
    }

    @Transactional(readOnly = true)
    public AnfitrionPublico mio(UUID cuentaId) {
        return publico(anfitriones.findById(cuentaId)
                .orElseThrow(() -> AppException.notFound("Aún no tienes perfil de anfitrión.")));
    }

    @Transactional(readOnly = true)
    public PageResponse<AnfitrionTarjeta> buscar(String lugarSlug, int pagina, int tamano) {
        PageRequest pr = PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 50), Sort.by("verificadoEn"));
        Page<Anfitrion> page;
        if (lugarSlug == null || lugarSlug.isBlank()) {
            page = anfitriones.findByActivoTrue(pr);
        } else {
            UUID lugarId = lugares.idPorSlug(lugarSlug).orElseThrow(() -> AppException.notFound("No encontramos ese lugar."));
            page = anfitriones.activosQueConocen(lugarId, pr);
        }
        Map<UUID, PersonaResumen> personas = identidad.resumenes(page.map(Anfitrion::getCuentaId).toList());
        return PageResponse.of(page.map(a -> {
            PersonaResumen p = personas.getOrDefault(a.getCuentaId(), PersonaResumen.desconocida(a.getCuentaId()));
            return new AnfitrionTarjeta(a.getCuentaId(), p.nombre(), p.fotoUrl(), a.getPresentacion(), a.getIdiomas(),
                    List.copyOf(a.getCategorias()), a.getVerificadoEn());
        }));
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
        return publico(a);
    }

    @ApplicationModuleListener
    void alSuspender(CuentaSuspendida evento) {
        anfitriones.findById(evento.cuentaId()).ifPresent(a -> a.activar(false));
    }

    @ApplicationModuleListener
    void alReactivar(CuentaReactivada evento) {
        anfitriones.findById(evento.cuentaId()).ifPresent(a -> a.activar(true));
    }

    private AnfitrionPublico publico(Anfitrion a) {
        PersonaResumen p = identidad.resumen(a.getCuentaId());
        List<LugarResumen> conoce = lugares.resumenes(a.getLugares()).values().stream()
                .sorted(Comparator.comparing(LugarResumen::nombre)).toList();
        return new AnfitrionPublico(a.getCuentaId(), p.nombre(), p.fotoUrl(), a.getPresentacion(), a.getIdiomas(),
                List.copyOf(a.getCategorias()), conoce, a.getVerificadoEn());
    }
}
