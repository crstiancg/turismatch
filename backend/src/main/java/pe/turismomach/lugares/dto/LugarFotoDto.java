package pe.turismomach.lugares.dto;

import org.jspecify.annotations.Nullable;

import java.util.UUID;

public record LugarFotoDto(UUID id, String url, @Nullable String credito, int orden) {}
