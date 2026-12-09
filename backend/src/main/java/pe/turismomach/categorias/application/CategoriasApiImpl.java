package pe.turismomach.categorias.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.categorias.CategoriasApi;
import pe.turismomach.categorias.domain.Categoria;
import pe.turismomach.categorias.infrastructure.CategoriaRepository;
import pe.turismomach.compartido.exception.AppException;

import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
class CategoriasApiImpl implements CategoriasApi {

    private final CategoriaRepository categorias;

    @Override
    @Transactional(readOnly = true)
    public List<String> validar(Collection<String> codigos, Collection<String> yaElegidas) {
        Set<String> pedidas = codigos.stream().map(String::trim).filter(c -> !c.isEmpty())
                .collect(Collectors.toCollection(LinkedHashSet::new));
        if (pedidas.isEmpty()) return List.of();
        Map<String, Categoria> existentes = categorias.findAllById(pedidas).stream()
                .collect(Collectors.toMap(Categoria::getCodigo, Function.identity()));
        for (String codigo : pedidas) {
            Categoria c = existentes.get(codigo);
            if (c == null || (!c.isActiva() && !yaElegidas.contains(codigo))) {
                throw AppException.badRequest("Elige categorías de la lista.");
            }
        }
        return List.copyOf(pedidas);
    }
}
