package pe.turismomach.identidad.application;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.identidad.domain.Cuenta;
import pe.turismomach.identidad.domain.TokenRefresco;
import pe.turismomach.identidad.dto.SesionResponse;
import pe.turismomach.identidad.infrastructure.CuentaRepository;
import pe.turismomach.identidad.infrastructure.TokenRefrescoRepository;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

/**
 * Emisión y renovación de sesiones. El refresh token rota en cada uso dentro de su familia; si
 * vuelve a aparecer uno ya revocado (fuera de un margen de 30 s para pestañas simultáneas), se
 * asume robo y se cierra la familia entera.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SesionService {

    static final Duration MARGEN_CONCURRENCIA = Duration.ofSeconds(30);

    private final TokensJwt jwt;
    private final TokenRefrescoRepository tokens;
    private final CuentaRepository cuentas;
    private final PerfilService perfiles;
    private final IdentidadProperties props;

    /** Sesión emitida: el refresh (si hay) se pone en una cookie, el resto va en el cuerpo. */
    public record Emitida(SesionResponse respuesta, Optional<String> refresh) {}

    @Transactional
    public Emitida iniciar(Cuenta cuenta) {
        return emitir(cuenta.getId(), UUID.randomUUID());
    }

    @Transactional(noRollbackFor = AppException.class)
    public Emitida renovar(String refresh) {
        Instant ahora = Instant.now();
        TokenRefresco actual = tokens.findByHash(Hashes.sha256(refresh))
                .orElseThrow(() -> AppException.unauthorized("Tu sesión expiró. Vuelve a iniciar sesión."));
        if (actual.expirado(ahora)) throw AppException.unauthorized("Tu sesión expiró. Vuelve a iniciar sesión.");

        Cuenta cuenta = cuentas.findById(actual.getCuentaId()).filter(Cuenta::estaActiva)
                .orElseThrow(() -> AppException.unauthorized("Tu cuenta no está activa."));

        if (actual.revocado()) {
            // Otra pestaña acaba de renovar con la misma cookie: se da acceso sin rotar de nuevo.
            // Solo si la sesión sigue abierta: tras un logout, un cambio de contraseña o una
            // suspensión toda la familia está revocada y el margen no aplica.
            if (actual.revocadoDentroDe(MARGEN_CONCURRENCIA, ahora) && tokens.existsByFamiliaAndRevocadoEnIsNull(actual.getFamilia())) {
                return new Emitida(respuesta(cuenta.getId()), Optional.empty());
            }
            log.warn("Reuso de refresh token revocado (cuenta {}): se cierra la familia {}", cuenta.getId(), actual.getFamilia());
            tokens.revocarFamilia(actual.getFamilia(), ahora);
            throw AppException.unauthorized("Por seguridad cerramos tu sesión. Vuelve a iniciar sesión.");
        }

        actual.revocar(ahora);
        return emitir(cuenta.getId(), actual.getFamilia());
    }

    @Transactional
    public void cerrar(String refresh) {
        tokens.findByHash(Hashes.sha256(refresh))
                .ifPresent(t -> tokens.revocarFamilia(t.getFamilia(), Instant.now()));
    }

    @Transactional
    public void cerrarTodas(UUID cuentaId) {
        tokens.revocarTodos(cuentaId, Instant.now());
    }

    /** Limpieza diaria de refresh tokens vencidos hace más de 7 días. */
    @Scheduled(cron = "0 30 4 * * *")
    @Transactional
    public void limpiarVencidos() {
        int borrados = tokens.borrarVencidos(Instant.now().minus(Duration.ofDays(7)));
        if (borrados > 0) log.info("Refresh tokens vencidos borrados: {}", borrados);
    }

    private Emitida emitir(UUID cuentaId, UUID familia) {
        String refresh = Hashes.tokenAleatorio();
        tokens.save(new TokenRefresco(cuentaId, familia, Hashes.sha256(refresh), props.refreshTtl()));
        return new Emitida(respuesta(cuentaId), Optional.of(refresh));
    }

    private SesionResponse respuesta(UUID cuentaId) {
        TokensJwt.Emitido access = jwt.emitir(cuentaId);
        return new SesionResponse(access.token(), access.expiraEn(), perfiles.cuentaActual(cuentaId));
    }
}
