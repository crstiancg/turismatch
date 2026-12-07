package pe.turismomach.ofertas;

import java.util.UUID;

/** El anfitrión (o la moderación) canceló una oferta: sus solicitudes vivas se cancelan. */
public record OfertaCancelada(UUID ofertaId, UUID anfitrionId, String titulo, String motivo) {}
