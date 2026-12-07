package pe.turismomach;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

/**
 * Falla si un módulo usa clases internas de otro o si hay dependencias circulares.
 * Si este test se rompe, no lo "arregles" abriendo paquetes: expón lo necesario en la
 * API pública del módulo (su paquete raíz) o comunícalo por un evento.
 */
class ModularityTests {

    static final ApplicationModules MODULOS = ApplicationModules.of(TurismomachApplication.class);

    @Test
    void losModulosRespetanSusLimites() {
        MODULOS.verify();
    }
}
