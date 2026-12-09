package pe.turismomach.categorias;

import java.util.Collection;
import java.util.List;

/** Lo único del módulo categorías que pueden usar los demás módulos. */
public interface CategoriasApi {

    /**
     * Comprueba que los códigos existan y estén activos, y los devuelve sin repetir, en el orden recibido.
     * Una categoría escondida solo se acepta si ya estaba en {@code yaElegidas} (quien la tenía la conserva).
     *
     * @throws pe.turismomach.compartido.exception.AppException 400 si alguno no existe o está escondido
     */
    List<String> validar(Collection<String> codigos, Collection<String> yaElegidas);

    default List<String> validar(Collection<String> codigos) {
        return validar(codigos, List.of());
    }
}
