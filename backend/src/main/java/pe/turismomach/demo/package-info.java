/**
 * Datos de demostración para el desarrollo local: fotos reales de los lugares (Wikimedia Commons),
 * anfitriones y viajeros ficticios, experiencias, solicitudes, chats, reseñas y un reporte.
 * <p>
 * Solo corre con el perfil {@code dev} y escribe con SQL directo: es una herramienta de desarrollo,
 * no lógica de negocio, y ningún módulo depende de ella. El contenido está en {@code backend/datos-demo/}.
 */
@ApplicationModule(displayName = "demo")
package pe.turismomach.demo;

import org.springframework.modulith.ApplicationModule;
