package pe.turismomach.solicitudes.dto;

import pe.turismomach.identidad.PersonaResumen;

/** Alguien que ya va a la salida y con cuántas personas en total (ella incluida). */
public record IntegranteSalida(PersonaResumen persona, int personas) {}
