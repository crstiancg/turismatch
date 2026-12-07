package pe.turismomach.compartido.correo;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * @param proveedor {@code log} (desarrollo: escribe el correo en el log) o {@code resend}
 * @param remitente p. ej. {@code turismomach <no-reply@tudominio.pe>}
 */
@ConfigurationProperties(prefix = "app.correo")
public record CorreoProperties(String proveedor, String remitente, String resendApiKey) {}
