package pe.turismomach.categorias.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.turismomach.categorias.domain.Categoria;

import java.util.List;

public interface CategoriaRepository extends JpaRepository<Categoria, String> {

    List<Categoria> findAllByOrderByOrdenAscNombreAsc();

    List<Categoria> findByActivaTrueOrderByOrdenAscNombreAsc();
}
