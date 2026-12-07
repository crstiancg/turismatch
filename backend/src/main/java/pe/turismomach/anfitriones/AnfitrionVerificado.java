package pe.turismomach.anfitriones;

import java.util.UUID;

/** El admin aprobó la verificación: la cuenta ya tiene el rol ANFITRION y su perfil. */
public record AnfitrionVerificado(UUID cuentaId) {}
