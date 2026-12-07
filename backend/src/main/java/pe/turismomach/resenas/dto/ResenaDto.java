package pe.turismomach.resenas.dto;

import org.jspecify.annotations.Nullable;
import pe.turismomach.identidad.PersonaResumen;

import java.time.Instant;
import java.util.UUID;

public record ResenaDto(UUID id, UUID solicitudId, PersonaResumen autor, String ofertaTitulo, int estrellas,
                        @Nullable String texto, Instant creadaEn) {}
