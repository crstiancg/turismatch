package pe.turismomach.identidad.application;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import pe.turismomach.identidad.domain.Cuenta;
import pe.turismomach.identidad.infrastructure.CuentaRepository;
import pe.turismomach.identidad.infrastructure.PermisosDeRoles;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/**
 * Lo que la seguridad necesita de una cuenta en cada petición, en caché un minuto para no ir a
 * la base en cada request. Todo cambio de estado, roles o contraseña llama a {@link #olvidar}.
 */
@Component
@RequiredArgsConstructor
class CuentasEnCache {

    record Entrada(UUID id, String email, boolean activa, Instant credencialesCambiadasEn,
                   Set<String> roles, Set<String> permisos) {}

    private final CuentaRepository cuentas;
    private final PermisosDeRoles permisosDeRoles;
    private final Cache<UUID, Optional<Entrada>> cache = Caffeine.newBuilder()
            .maximumSize(50_000)
            .expireAfterWrite(Duration.ofMinutes(1))
            .build();

    Optional<Entrada> obtener(UUID id) {
        return cache.get(id, this::cargar);
    }

    /**
     * Se invalida ya y otra vez al confirmar la transacción: si otra petición recarga la cuenta
     * mientras el cambio aún no está confirmado, guardaría los datos viejos por un minuto.
     */
    void olvidar(UUID id) {
        cache.invalidate(id);
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCompletion(int estado) {
                    cache.invalidate(id);
                }
            });
        }
    }

    private Optional<Entrada> cargar(UUID id) {
        return cuentas.findById(id).map(this::aEntrada);
    }

    private Entrada aEntrada(Cuenta c) {
        Set<String> roles = Set.copyOf(c.getRoles());
        return new Entrada(c.getId(), c.getEmail(), c.estaActiva(), c.getCredencialesCambiadasEn(),
                roles, Set.copyOf(permisosDeRoles.de(roles)));
    }
}
