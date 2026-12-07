package pe.turismomach.identidad.dto;

import org.jspecify.annotations.Nullable;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record UsuarioAdmin(UUID id, String email, String nombre, String estado, List<String> roles,
                           Instant creadaEn, @Nullable Instant ultimoAccesoEn) {}
