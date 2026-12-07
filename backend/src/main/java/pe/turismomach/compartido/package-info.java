/**
 * Tipos comunes a todos los módulos: entidad base, respuestas, errores y almacenamiento de
 * archivos. Es un módulo abierto: cualquier módulo puede usar cualquiera de sus clases.
 * Aquí no va lógica de negocio.
 */
@ApplicationModule(type = ApplicationModule.Type.OPEN)
package pe.turismomach.compartido;

import org.springframework.modulith.ApplicationModule;
