package pe.turismomach.identidad.application;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

/**
 * @param jwtSecret      Base64 de al menos 32 bytes (HS256)
 * @param accessTtl      vida del access token (15 min)
 * @param refreshTtl     vida del refresh token (30 días)
 * @param cookieSegura   true en producción (HTTPS): la cookie del refresh lleva el flag Secure
 * @param frontendUrl    para armar enlaces en los correos (restablecer contraseña)
 * @param adminInicial   cuenta ADMIN que se crea al arrancar si no existe ninguna
 */
@ConfigurationProperties(prefix = "app.identidad")
public record IdentidadProperties(
        String jwtSecret,
        Duration accessTtl,
        Duration refreshTtl,
        boolean cookieSegura,
        String frontendUrl,
        AdminInicial adminInicial
) {
    public record AdminInicial(String email, String password, String nombre) {}
}
