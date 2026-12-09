package pe.turismomach.compartido.seguridad;

/**
 * Permisos del sistema (tabla {@code permiso}). En los controllers se usan como texto en
 * {@code @PreAuthorize("hasAuthority('oferta:publicar')")}; estas constantes son para el código.
 */
public final class Permisos {

    public static final String LUGAR_GESTIONAR = "lugar:gestionar";
    public static final String OFERTA_PUBLICAR = "oferta:publicar";
    public static final String ANFITRION_SOLICITAR = "anfitrion:solicitar";
    public static final String ANFITRION_VERIFICAR = "anfitrion:verificar";
    public static final String SOLICITUD_CREAR = "solicitud:crear";
    public static final String SOLICITUD_RESPONDER = "solicitud:responder";
    public static final String CHAT_USAR = "chat:usar";
    public static final String RESENA_CREAR = "resena:crear";
    public static final String REPORTE_CREAR = "reporte:crear";
    public static final String REPORTE_RESOLVER = "reporte:resolver";
    public static final String USUARIO_GESTIONAR = "usuario:gestionar";
    public static final String PUBLICACION_CREAR = "publicacion:crear";
    public static final String CATEGORIA_GESTIONAR = "categoria:gestionar";

    private Permisos() {}
}
