package pe.turismomach.anfitriones.dto;

/** Si lo sigues y cuántos seguidores tiene ahora (para actualizar el botón y la cifra sin volver a pedir el perfil). */
public record EstadoSeguir(boolean sigues, long seguidores) {}
