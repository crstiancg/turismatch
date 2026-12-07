package pe.turismomach.identidad.dto;

import java.util.List;

public record RolConPermisos(String rol, List<String> permisos) {}
