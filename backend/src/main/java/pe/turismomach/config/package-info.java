/**
 * Configuración transversal: seguridad (JWT, CORS, rate limit), OpenAPI y JPA.
 * Ningún módulo de negocio depende de este paquete; este paquete sí puede depender de ellos
 * (p. ej. la seguridad leerá las cuentas de {@code identidad} en el paso 1).
 */
@ApplicationModule(displayName = "Configuración")
package pe.turismomach.config;

import org.springframework.modulith.ApplicationModule;
