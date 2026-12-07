package pe.turismomach.identidad.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.compartido.almacenamiento.ImagenSubida;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.seguridad.Roles;
import pe.turismomach.compartido.texto.Idiomas;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.identidad.domain.Cuenta;
import pe.turismomach.identidad.domain.Perfil;
import pe.turismomach.identidad.dto.ActualizarPerfilRequest;
import pe.turismomach.identidad.dto.CuentaActual;
import pe.turismomach.identidad.dto.PerfilPublico;
import pe.turismomach.identidad.infrastructure.CuentaRepository;
import pe.turismomach.identidad.infrastructure.PerfilRepository;

import java.io.IOException;
import java.io.UncheckedIOException;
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

    @Transactional(readOnly = true)
    public CuentaActual cuentaActual(UUID cuentaId) {
        CuentasEnCache.Entrada c = cache.obtener(cuentaId).orElseThrow(() -> AppException.notFound("Cuenta no encontrada."));
        Perfil p = perfil(cuentaId);
        return new CuentaActual(c.id(), c.email(), p.getNombre(), url(p.getFotoClave()),
                c.roles().stream().sorted().toList(), c.permisos().stream().sorted().toList());
    }

    @Transactional(readOnly = true)
    public PerfilPublico publico(UUID cuentaId) {
        Cuenta cuenta = cuentas.findById(cuentaId).filter(Cuenta::estaActiva)
                .orElseThrow(() -> AppException.notFound("Esta persona no existe o ya no está disponible."));
        Perfil p = perfil(cuentaId);
        return new PerfilPublico(cuentaId, p.getNombre(), url(p.getFotoClave()), p.getBio(), p.getIdiomas(),
                p.getCiudad(), cuenta.getRoles().contains(Roles.ANFITRION), cuenta.getCreatedAt());
    }

    @Transactional
    public PerfilPublico actualizar(UUID cuentaId, ActualizarPerfilRequest req) {
        perfil(cuentaId).actualizar(req.nombre(), req.bio(), Idiomas.normalizar(req.idiomas()), req.ciudad());
        return publico(cuentaId);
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

    private Perfil perfil(UUID cuentaId) {
        return perfiles.findById(cuentaId).orElseThrow(() -> AppException.notFound("Perfil no encontrado."));
    }

    private String url(String clave) {
        return clave == null ? null : archivos.urlPublica(clave);
    }
}
