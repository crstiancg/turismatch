package pe.turismomach.resenas;

import java.util.UUID;

public record ResenaPublicada(UUID resenaId, UUID anfitrionId, UUID autorId, String ofertaTitulo, int estrellas) {}
