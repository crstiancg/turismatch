package pe.turismomach.resenas.dto;

/** @param promedio con un decimal; 0 si aún no hay reseñas */
public record ResumenResenas(double promedio, long total) {}
