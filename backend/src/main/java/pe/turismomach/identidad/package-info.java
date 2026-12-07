/**
 * Identidad: cuentas, inicio de sesión (JWT + refresh rotado), roles, permisos y perfil público.
 * Otros módulos usan solo {@link pe.turismomach.identidad.IdentidadApi} y sus eventos.
 */
@ApplicationModule(displayName = "Identidad")
package pe.turismomach.identidad;

import org.springframework.modulith.ApplicationModule;
