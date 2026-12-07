package pe.turismomach.identidad.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import pe.turismomach.identidad.domain.Cuenta;

import java.util.Optional;
import java.util.UUID;

public interface CuentaRepository extends JpaRepository<Cuenta, UUID> {

    Optional<Cuenta> findByEmail(String email);

    boolean existsByEmail(String email);

    @Query("select count(c) from Cuenta c where :rol member of c.roles")
    long contarConRol(String rol);
}
