package pe.turismomach.identidad.application;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.seguridad.Roles;
import pe.turismomach.identidad.domain.Cuenta;
import pe.turismomach.identidad.domain.Perfil;
import pe.turismomach.identidad.infrastructure.CuentaRepository;
import pe.turismomach.identidad.infrastructure.PerfilRepository;

import java.util.Set;

/**
 * Crea la primera cuenta ADMIN si todavía no hay ninguna, con los datos de
 * {@code app.identidad.admin-inicial} (en local: backend/config/application-dev.yml; en
 * producción: variables de entorno). Si el correo ya existe, solo le agrega el rol.
 */
@Component
@RequiredArgsConstructor
@Slf4j
class AdminInicial implements ApplicationRunner {

    private final CuentaRepository cuentas;
    private final PerfilRepository perfiles;
    private final PasswordEncoder passwordEncoder;
    private final IdentidadProperties props;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        IdentidadProperties.AdminInicial datos = props.adminInicial();
        if (cuentas.contarConRol(Roles.ADMIN) > 0) return;
        if (datos == null || datos.email() == null || datos.email().isBlank()
                || datos.password() == null || datos.password().isBlank()) {
            log.warn("No hay ninguna cuenta ADMIN. Configura app.identidad.admin-inicial (email, password, nombre) para crearla.");
            return;
        }
        String email = Cuenta.normalizarEmail(datos.email());
        cuentas.findByEmail(email).ifPresentOrElse(
                existente -> existente.agregarRol(Roles.ADMIN),
                () -> {
                    Cuenta admin = cuentas.save(new Cuenta(email, passwordEncoder.encode(datos.password()), Set.of(Roles.ADMIN)));
                    perfiles.save(new Perfil(admin.getId(), datos.nombre() == null || datos.nombre().isBlank() ? "Administración" : datos.nombre()));
                });
        log.info("Cuenta ADMIN inicial lista: {}", email);
    }
}
