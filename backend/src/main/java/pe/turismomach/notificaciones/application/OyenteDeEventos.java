package pe.turismomach.notificaciones.application;

import lombok.RequiredArgsConstructor;
import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.stereotype.Component;
import pe.turismomach.anfitriones.AnfitrionVerificado;
import pe.turismomach.anfitriones.VerificacionRechazada;
import pe.turismomach.chat.MensajeEnviado;
import pe.turismomach.identidad.CuentaRegistrada;
import pe.turismomach.notificaciones.domain.TipoNotificacion;
import pe.turismomach.notificaciones.infrastructure.NotificacionRepository;
import pe.turismomach.resenas.ResenaPublicada;
import pe.turismomach.solicitudes.DatosSolicitud;
import pe.turismomach.solicitudes.SolicitudAceptada;
import pe.turismomach.solicitudes.SolicitudCancelada;
import pe.turismomach.solicitudes.SolicitudCompletada;
import pe.turismomach.solicitudes.SolicitudCreada;
import pe.turismomach.solicitudes.SolicitudRechazada;

/**
 * Traduce eventos de otros módulos en avisos y correos. Cada listener corre después del commit
 * del módulo que publicó, en su propia transacción; si falla, Spring Modulith lo reintenta.
 */
@Component
@RequiredArgsConstructor
class OyenteDeEventos {

    private final NotificacionesService avisos;
    private final Correos correos;
    private final NotificacionRepository repositorio;

    @ApplicationModuleListener
    void alRegistrarse(CuentaRegistrada e) {
        avisos.avisar(e.cuentaId(), TipoNotificacion.BIENVENIDA, null, e.nombre());
        correos.bienvenida(e.cuentaId(), e.nombre());
    }

    @ApplicationModuleListener
    void alVerificar(AnfitrionVerificado e) {
        avisos.avisar(e.cuentaId(), TipoNotificacion.VERIFICACION_APROBADA, null, null);
        correos.verificacionAprobada(e.cuentaId());
    }

    @ApplicationModuleListener
    void alRechazarVerificacion(VerificacionRechazada e) {
        avisos.avisar(e.cuentaId(), TipoNotificacion.VERIFICACION_RECHAZADA, null, e.observacion());
        correos.verificacionRechazada(e.cuentaId(), e.observacion());
    }

    @ApplicationModuleListener
    void alRecibirSolicitud(SolicitudCreada e) {
        DatosSolicitud d = e.datos();
        avisos.avisar(d.anfitrionId(), TipoNotificacion.SOLICITUD_RECIBIDA, d.solicitudId(), d.ofertaTitulo());
        correos.solicitudRecibida(d);
    }

    @ApplicationModuleListener
    void alAceptar(SolicitudAceptada e) {
        DatosSolicitud d = e.datos();
        avisos.avisar(d.viajeroId(), TipoNotificacion.SOLICITUD_ACEPTADA, d.solicitudId(), d.ofertaTitulo());
        correos.solicitudAceptada(d);
    }

    @ApplicationModuleListener
    void alRechazar(SolicitudRechazada e) {
        DatosSolicitud d = e.datos();
        avisos.avisar(d.viajeroId(), TipoNotificacion.SOLICITUD_RECHAZADA, d.solicitudId(), d.ofertaTitulo());
    }

    @ApplicationModuleListener
    void alCancelar(SolicitudCancelada e) {
        DatosSolicitud d = e.datos();
        if (e.porOferta()) {
            avisos.avisar(d.viajeroId(), TipoNotificacion.SOLICITUD_CANCELADA_POR_OFERTA, d.solicitudId(), d.ofertaTitulo());
            correos.ofertaCancelada(d, e.motivo());
        } else {
            avisos.avisar(d.anfitrionId(), TipoNotificacion.SOLICITUD_CANCELADA_POR_VIAJERO, d.solicitudId(), d.ofertaTitulo());
        }
    }

    /** Un aviso por conversación hasta que lo lea: no uno por cada mensaje. */
    @ApplicationModuleListener
    void alRecibirMensaje(MensajeEnviado e) {
        if (repositorio.existsByCuentaIdAndTipoAndReferenciaIdAndLeidaEnIsNull(e.destinatarioId(), TipoNotificacion.MENSAJE_NUEVO, e.conversacionId())) return;
        avisos.avisar(e.destinatarioId(), TipoNotificacion.MENSAJE_NUEVO, e.conversacionId(), e.ofertaTitulo());
    }

    @ApplicationModuleListener
    void alRecibirResena(ResenaPublicada e) {
        avisos.avisar(e.anfitrionId(), TipoNotificacion.RESENA_RECIBIDA, e.resenaId(), e.ofertaTitulo());
    }

    @ApplicationModuleListener
    void alCompletar(SolicitudCompletada e) {
        DatosSolicitud d = e.datos();
        avisos.avisar(d.viajeroId(), TipoNotificacion.SOLICITUD_COMPLETADA, d.solicitudId(), d.ofertaTitulo());
    }
}
