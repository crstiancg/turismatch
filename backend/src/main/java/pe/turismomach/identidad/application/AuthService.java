package pe.turismomach.identidad.application;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.correo.EnvioCorreo;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.seguridad.Roles;
import pe.turismomach.identidad.CuentaRegistrada;
import pe.turismomach.identidad.domain.Cuenta;
import pe.turismomach.identidad.domain.Perfil;
import pe.turismomach.identidad.domain.TokenRestablecer;
import pe.turismomach.identidad.dto.CambiarPasswordRequest;
import pe.turismomach.identidad.dto.LoginRequest;
import pe.turismomach.identidad.dto.RegistroRequest;
import pe.turismomach.identidad.dto.RestablecerPasswordRequest;
import pe.turismomach.identidad.infrastructure.CuentaRepository;
import pe.turismomach.identidad.infrastructure.PerfilRepository;
import pe.turismomach.identidad.infrastructure.TokenRestablecerRepository;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

/** Registro, inicio de sesión y contraseñas. */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private static final String CREDENCIALES_INVALIDAS = "Correo o contraseña incorrectos.";

    private final CuentaRepository cuentas;
    private final PerfilRepository perfiles;
    private final TokenRestablecerRepository restablecer;
    private final PasswordEncoder passwordEncoder;
    private final SesionService sesiones;
    private final CuentasEnCache cache;
    private final EnvioCorreo correo;
    private final IdentidadProperties props;
    private final ApplicationEventPublisher eventos;

    @Transactional
    public SesionService.Emitida registrar(RegistroRequest req) {
        String email = Cuenta.normalizarEmail(req.email());
        if (cuentas.existsByEmail(email)) {
            throw AppException.conflict("Ese correo ya tiene una cuenta. ¿Quieres iniciar sesión?");
        }
        Cuenta cuenta = cuentas.save(new Cuenta(email, passwordEncoder.encode(req.password()), Set.of(Roles.VIAJERO)));
        perfiles.save(new Perfil(cuenta.getId(), req.nombre()));
        cuenta.registrarAcceso(Instant.now());
        eventos.publishEvent(new CuentaRegistrada(cuenta.getId(), req.nombre().trim()));
        return sesiones.iniciar(cuenta);
    }

    /** Los intentos fallidos se guardan aunque el login termine en error (noRollbackFor). */
    @Transactional(noRollbackFor = AppException.class)
    public SesionService.Emitida iniciarSesion(LoginRequest req) {
        Instant ahora = Instant.now();
        Cuenta cuenta = cuentas.findByEmail(Cuenta.normalizarEmail(req.email()))
                .orElseThrow(() -> AppException.unauthorized(CREDENCIALES_INVALIDAS));
        if (cuenta.estaBloqueada(ahora)) {
            throw AppException.unauthorized("Demasiados intentos fallidos. Espera 15 minutos e inténtalo de nuevo.");
        }
        if (!passwordEncoder.matches(req.password(), cuenta.getPasswordHash())) {
            cuenta.registrarIntentoFallido(ahora);
            throw AppException.unauthorized(CREDENCIALES_INVALIDAS);
        }
        if (!cuenta.estaActiva()) {
            throw AppException.forbidden("Tu cuenta está suspendida. Escríbenos si crees que es un error.");
        }
        cuenta.registrarAcceso(ahora);
        return sesiones.iniciar(cuenta);
    }

    /** Siempre responde lo mismo, exista o no la cuenta: no revela qué correos están registrados. */
    @Transactional
    public void solicitarRestablecimiento(String email) {
        cuentas.findByEmail(Cuenta.normalizarEmail(email)).filter(Cuenta::estaActiva).ifPresent(cuenta -> {
            String token = Hashes.tokenAleatorio();
            restablecer.save(new TokenRestablecer(cuenta.getId(), Hashes.sha256(token)));
            String enlace = props.frontendUrl().replaceAll("/+$", "") + "/es/restablecer?token=" + token;
            correo.enviar(cuenta.getEmail(), "Restablece tu contraseña de turismomach", """
                    Hola:

                    Recibimos un pedido para restablecer tu contraseña. Abre este enlace (vale 30 minutos):
                    %s

                    Si no fuiste tú, ignora este correo: tu contraseña no cambia.
                    """.formatted(enlace));
        });
    }

    @Transactional
    public void restablecer(RestablecerPasswordRequest req) {
        Instant ahora = Instant.now();
        TokenRestablecer token = restablecer.findByHash(Hashes.sha256(req.token()))
                .filter(t -> t.usable(ahora))
                .orElseThrow(() -> AppException.badRequest("El enlace ya no es válido. Pide uno nuevo."));
        Cuenta cuenta = cuentas.findById(token.getCuentaId())
                .orElseThrow(() -> AppException.badRequest("El enlace ya no es válido. Pide uno nuevo."));
        token.usar(ahora);
        cambiarPassword(cuenta, req.nuevaPassword());
    }

    @Transactional
    public SesionService.Emitida cambiarPassword(UUID cuentaId, CambiarPasswordRequest req) {
        Cuenta cuenta = cuentas.findById(cuentaId).orElseThrow(() -> AppException.notFound("Cuenta no encontrada."));
        if (!passwordEncoder.matches(req.actual(), cuenta.getPasswordHash())) {
            throw AppException.badRequest("Tu contraseña actual no es correcta.");
        }
        cambiarPassword(cuenta, req.nueva());
        // Cierra todas las sesiones (incluidas las de otros dispositivos) y abre una nueva aquí.
        return sesiones.iniciar(cuenta);
    }

    private void cambiarPassword(Cuenta cuenta, String nueva) {
        cuenta.cambiarPassword(passwordEncoder.encode(nueva));
        sesiones.cerrarTodas(cuenta.getId());
        cache.olvidar(cuenta.getId());
    }
}
