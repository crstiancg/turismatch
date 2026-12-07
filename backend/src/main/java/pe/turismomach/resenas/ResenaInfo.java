package pe.turismomach.resenas;

import org.jspecify.annotations.Nullable;

import java.util.UUID;

public record ResenaInfo(UUID id, UUID autorId, UUID anfitrionId, int estrellas, @Nullable String texto, boolean oculta) {}
