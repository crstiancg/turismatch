package pe.turismomach.identidad.application;

import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.auditoria.Auditoria;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.Roles;
import pe.turismomach.identidad.CuentaReactivada;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.identidad.domain.Cuenta;
import pe.turismomach.identidad.dto.RolConPermisos;
import pe.turismomach.identidad.dto.UsuarioAdmin;
import pe.turismomach.identidad.infrastructure.ConsultaUsuariosAdmin;
import pe.turismomach.identidad.infrastructure.CuentaRepository;
import pe.turismomach.identidad.infrastructure.PermisosDeRoles;

import java.util.List;
import java.util.Set;
import java.util.UUID;

/** Panel admin: buscar cuentas, suspender, reactivar y cambiar roles. Todo queda en la auditoría. */
@Service
@RequiredArgsConstructor
public class AdminUsuariosService {

    private final ConsultaUsuariosAdmin consulta;
    private final CuentaRepository cuentas;
    private final PermisosDeRoles permisosDeRoles;
    private final CuentasEnCache cache;
    private final IdentidadApi identidad;
    private final Auditoria auditoria;
    private final ApplicationEventPublisher eventos;

    @Transactional(readOnly = true)
    public PageResponse<UsuarioAdmin> buscar(String texto, String rol, String estado, int pagina, int tamano) {
        int tam = Math.clamp(tamano, 1, 100);
        int pag = Math.max(pagina, 0);
        ConsultaUsuariosAdmin.Pagina resultado = consulta.buscar(texto, rol, estado, pag, tam);
        List<UsuarioAdmin> filas = resultado.filas().stream()
                .map(f -> new UsuarioAdmin(f.id(), f.email(), f.nombre(), f.estado(), f.roles(), f.creadaEn(), f.ultimoAccesoEn()))
                .toList();
        int totalPaginas = (int) Math.ceil((double) resultado.total() / tam);
        return new PageResponse<>(filas, pag, tam, resultado.total(), totalPaginas, pag + 1 >= totalPaginas);
    }

    @Transactional
    public void suspender(UUID cuentaId, String motivo, UUID actorId) {
        if (cuentaId.equals(actorId)) throw AppException.badRequest("No puedes suspender tu propia cuenta.");
        identidad.suspender(cuentaId, motivo, actorId);
    }

    @Transactional
    public void reactivar(UUID cuentaId, UUID actorId) {
        Cuenta cuenta = cuenta(cuentaId);
        if (cuenta.estaActiva()) return;
        cuenta.reactivar();
        cache.olvidar(cuentaId);
        auditoria.registrar(actorId, "CUENTA_REACTIVADA", "CUENTA", cuentaId, null);
        eventos.publishEvent(new CuentaReactivada(cuentaId));
    }

    @Transactional
    public void cambiarRoles(UUID cuentaId, Set<String> roles, UUID actorId) {
        if (!Roles.TODOS.containsAll(roles)) throw AppException.badRequest("Rol desconocido. Usa: " + Roles.TODOS);
        if (cuentaId.equals(actorId) && !roles.contains(Roles.ADMIN)) {
            throw AppException.badRequest("No puedes quitarte el rol de administrador a ti mismo.");
        }
        Cuenta cuenta = cuenta(cuentaId);
        cuenta.asignarRoles(roles);
        cache.olvidar(cuentaId);
        auditoria.registrar(actorId, "ROLES_CAMBIADOS", "CUENTA", cuentaId, String.join(",", roles.stream().sorted().toList()));
    }

    @Transactional(readOnly = true)
    public List<RolConPermisos> roles() {
        return permisosDeRoles.catalogo().entrySet().stream()
                .map(e -> new RolConPermisos(e.getKey(), e.getValue()))
                .toList();
    }

    private Cuenta cuenta(UUID id) {
        return cuentas.findById(id).orElseThrow(() -> AppException.notFound("Cuenta no encontrada."));
    }
}
