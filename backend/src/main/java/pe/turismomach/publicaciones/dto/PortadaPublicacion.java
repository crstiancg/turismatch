package pe.turismomach.publicaciones.dto;

import java.util.UUID;

/** Una foto de muestra del trabajo de un anfitrión: la primera de una de sus publicaciones. */
public record PortadaPublicacion(UUID publicacionId, String fotoUrl) {}
