package pe.turismomach.identidad.application;

import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.auditoria.Auditoria;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.seguridad.UsuarioAutenticado;
import pe.turismomach.identidad.CuentaSuspendida;
import pe.turismomach.identidad.GustosDePersona;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.identidad.domain.Cuenta;
import pe.turismomach.identidad.infrastructure.CuentaRepository;

import java.time.temporal.ChronoUnit;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
class IdentidadApiImpl implements IdentidadApi {

    private final TokensJwt jwt;
    private final CuentasEnCache cache;
    private final CuentaRepository cuentas;
    private final PerfilService perfiles;
    private final SesionService sesiones;
    private final Auditoria auditoria;
    private final ApplicationEventPublisher eventos;

    @Override
    public Optional<UsuarioAutenticado> autenticarToken(String accessToken) {
        return jwt.leer(accessToken).flatMap(datos -> cache.obtener(datos.cuentaId())
                .filter(CuentasEnCache.Entrada::activa)
                // Un token emitido antes de cambiar la contraseña o de una suspensión ya no vale.
                .filter(c -> !datos.emitidoEn().isBefore(c.credencialesCambiadasEn().truncatedTo(ChronoUnit.SECONDS)))
                .map(c -> new UsuarioAutenticado(c.id(), c.email(), c.roles(), c.permisos())));
    }

    @Override
    public Map<UUID, PersonaResumen> resumenes(Collection<UUID> cuentaIds) {
        return perfiles.resumenes(cuentaIds);
    }

    @Override
    public Optional<String> email(UUID cuentaId) {
        return cache.obtener(cuentaId).map(CuentasEnCache.Entrada::email);
    }

    @Override
    public List<UUID> buscarPorNombre(String texto) {
        return perfiles.idsConNombre(texto);
    }

    @Override
    public GustosDePersona gustos(UUID cuentaId) {
        return perfiles.gustosDePersona(cuentaId);
    }

    @Override
    public boolean tieneRol(UUID cuentaId, String rol) {
        return cache.obtener(cuentaId).map(c -> c.roles().contains(rol)).orElse(false);
    }

    @Override
    @Transactional
    public void asignarRol(UUID cuentaId, String rol, UUID actorId) {
        if (cuenta(cuentaId).agregarRol(rol)) {
            cache.olvidar(cuentaId);
            auditoria.registrar(actorId, "ROL_ASIGNADO", "CUENTA", cuentaId, rol);
        }
    }

    @Override
    @Transactional
    public void suspender(UUID cuentaId, String motivo, UUID actorId) {
        Cuenta cuenta = cuenta(cuentaId);
        if (!cuenta.estaActiva()) return;
        cuenta.suspender(motivo);
        sesiones.cerrarTodas(cuentaId);
        cache.olvidar(cuentaId);
        auditoria.registrar(actorId, "CUENTA_SUSPENDIDA", "CUENTA", cuentaId, motivo);
        eventos.publishEvent(new CuentaSuspendida(cuentaId, motivo));
    }

    @Override
    public long contarCuentas() {
        return cuentas.count();
    }

    @Override
    public long contarConRol(String rol) {
        return cuentas.contarConRol(rol);
    }

    private Cuenta cuenta(UUID id) {
        return cuentas.findById(id).orElseThrow(() -> AppException.notFound("Cuenta no encontrada."));
    }

}
