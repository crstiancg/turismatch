package pe.turismomach.compartido.seguridad;

import java.util.List;

/** Roles del sistema. Sus permisos viven en la base (tabla rol_permiso). Ver vault: Roles y permisos. */
public final class Roles {

    public static final String VIAJERO = "VIAJERO";
    public static final String ANFITRION = "ANFITRION";
    public static final String ADMIN = "ADMIN";

    public static final List<String> TODOS = List.of(VIAJERO, ANFITRION, ADMIN);

    private Roles() {}
}
