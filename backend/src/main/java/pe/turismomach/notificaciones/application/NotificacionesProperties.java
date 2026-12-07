package pe.turismomach.notificaciones.application;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** @param frontendUrl base de los enlaces de los correos */
@ConfigurationProperties(prefix = "app.notificaciones")
public record NotificacionesProperties(String frontendUrl) {}
