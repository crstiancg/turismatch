package pe.turismomach.identidad.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.Set;

public record RolesRequest(@NotEmpty(message = "La cuenta necesita al menos un rol.") Set<String> roles) {}
