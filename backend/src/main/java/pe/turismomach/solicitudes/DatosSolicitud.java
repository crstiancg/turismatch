package pe.turismomach.solicitudes;

import java.util.UUID;

/** Lo que viaja en cada evento de una solicitud: suficiente para avisar sin volver a consultar. */
public record DatosSolicitud(UUID solicitudId, UUID ofertaId, String ofertaTitulo, UUID viajeroId, UUID anfitrionId) {}
