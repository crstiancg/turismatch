package pe.turismomach.identidad.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.categorias.CategoriasApi;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.compartido.almacenamiento.ImagenSubida;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.seguridad.Roles;
import pe.turismomach.compartido.texto.Idiomas;
import pe.turismomach.identidad.GustosDePersona;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.identidad.domain.Cuenta;
import pe.turismomach.identidad.domain.Perfil;
import pe.turismomach.identidad.dto.ActualizarPerfilRequest;
import pe.turismomach.compartido.domain.RegionesPeru;
import pe.turismomach.identidad.dto.CuentaActual;
import pe.turismomach.identidad.dto.GuardarGustosRequest;
import pe.turismomach.identidad.dto.Gustos;
import pe.turismomach.identidad.dto.PerfilPublico;
import pe.turismomach.identidad.infrastructure.CuentaRepository;
import pe.turismomach.identidad.infrastructure.PerfilRepository;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.Collection;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PerfilService {

    private final PerfilRepository perfiles;
    private final CuentaRepository cuentas;
    private final CuentasEnCache cache;
    private final AlmacenamientoArchivos archivos;
    private final CategoriasApi categorias;

    private static final Set<String> PAISES = Set.of(Locale.getISOCountries());

    @Transactional(readOnly = true)
    public CuentaActual cuentaActual(UUID cuentaId) {
        CuentasEnCache.Entrada c = cache.obtener(cuentaId).orElseThrow(() -> AppException.notFound("Cuenta no encontrada."));
        Perfil p = perfil(cuentaId);
        // El equipo (admin) no pasa por las preguntas de bienvenida: entra directo al panel.
        boolean bienvenidaPendiente = p.bienvenidaPendiente() && !c.roles().contains(Roles.ADMIN);
        return new CuentaActual(c.id(), c.email(), p.getNombre(), url(p.getFotoClave()),
                c.roles().stream().sorted().toList(), c.permisos().stream().sorted().toList(), bienvenidaPendiente);
    }

    @Transactional(readOnly = true)
    public PerfilPublico publico(UUID cuentaId) {
        Cuenta cuenta = cuentas.findById(cuentaId).filter(Cuenta::estaActiva)
                .orElseThrow(() -> AppException.notFound("Esta persona no existe o ya no está disponible."));
        Perfil p = perfil(cuentaId);
        return new PerfilPublico(cuentaId, p.getNombre(), url(p.getFotoClave()), p.getBio(), p.getIdiomas(),
                p.getCiudad(), p.getPais(), p.getRegion(), List.copyOf(p.getIntereses()),
                cuenta.getRoles().contains(Roles.ANFITRION), cuenta.getCreatedAt());
    }

    @Transactional
    public PerfilPublico actualizar(UUID cuentaId, ActualizarPerfilRequest req) {
        perfil(cuentaId).actualizar(req.nombre(), req.bio(), Idiomas.normalizar(req.idiomas()), req.ciudad());
        return publico(cuentaId);
    }

    @Transactional(readOnly = true)
    public Gustos gustos(UUID cuentaId) {
        Perfil p = perfil(cuentaId);
        return new Gustos(p.getPais(), p.getRegion(), List.copyOf(p.getIntereses()));
    }

    @Transactional(readOnly = true)
    public GustosDePersona gustosDePersona(UUID cuentaId) {
        return perfiles.findById(cuentaId)
                .map(p -> new GustosDePersona(List.copyOf(p.getIntereses()), p.getRegion()))
                .orElse(GustosDePersona.NINGUNO);
    }

    /** Guarda de dónde es y qué le gusta. La primera vez, cierra las preguntas de bienvenida. */
    @Transactional
    public Gustos guardarGustos(UUID cuentaId, GuardarGustosRequest req) {
        if (!PAISES.contains(req.pais())) throw AppException.badRequest("Elige un país de la lista.");
        String region = req.region() == null || req.region().isBlank() ? null : req.region().trim();
        if ("PE".equals(req.pais()) && (region == null || !RegionesPeru.SLUGS.contains(region))) {
            throw AppException.badRequest("Elige tu región.");
        }
        Perfil p = perfil(cuentaId);
        List<String> intereses = categorias.validar(req.intereses(), p.getIntereses());
        if (intereses.size() < 3) throw AppException.badRequest("Elige al menos 3 cosas que te gusten.");
        p.cambiarGustos(req.pais(), region, intereses, Instant.now());
        return gustos(cuentaId);
    }

    @Transactional
    public PerfilPublico cambiarFoto(UUID cuentaId, MultipartFile foto) {
        String extension = ImagenSubida.validar(foto);
        String clave;
        try {
            clave = archivos.guardarPublico("perfiles", extension, ImagenSubida.contentType(extension), foto.getInputStream(), foto.getSize());
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        String anterior = perfil(cuentaId).cambiarFoto(clave);
        if (anterior != null) archivos.eliminarPublico(anterior);
        return publico(cuentaId);
    }

    @Transactional
    public PerfilPublico quitarFoto(UUID cuentaId) {
        String anterior = perfil(cuentaId).cambiarFoto(null);
        if (anterior != null) archivos.eliminarPublico(anterior);
        return publico(cuentaId);
    }

    @Transactional(readOnly = true)
    public Map<UUID, PersonaResumen> resumenes(Collection<UUID> ids) {
        if (ids.isEmpty()) return Map.of();
        return perfiles.findAllById(ids).stream()
                .map(p -> new PersonaResumen(p.getCuentaId(), p.getNombre(), url(p.getFotoClave())))
                .collect(Collectors.toMap(PersonaResumen::id, Function.identity()));
    }

    @Transactional(readOnly = true)
    public List<UUID> idsConNombre(String texto) {
        return texto.isBlank() ? List.of() : perfiles.idsConNombre(texto.trim());
    }

    private Perfil perfil(UUID cuentaId) {
        return perfiles.findById(cuentaId).orElseThrow(() -> AppException.notFound("Perfil no encontrado."));
    }

    private String url(String clave) {
        return clave == null ? null : archivos.urlPublica(clave);
    }
}
