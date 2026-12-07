package pe.turismomach.identidad.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.turismomach.identidad.domain.TokenRestablecer;

import java.util.Optional;
import java.util.UUID;

public interface TokenRestablecerRepository extends JpaRepository<TokenRestablecer, UUID> {

    Optional<TokenRestablecer> findByHash(String hash);
}
