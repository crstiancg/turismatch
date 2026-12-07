package pe.turismomach.compartido.correo;

/**
 * Envía correos sin que los módulos sepan con qué proveedor. En desarrollo el correo se escribe
 * en el log ({@code app.correo.proveedor=log}); en producción va por Resend.
 */
public interface EnvioCorreo {

    void enviar(String para, String asunto, String texto);
}
