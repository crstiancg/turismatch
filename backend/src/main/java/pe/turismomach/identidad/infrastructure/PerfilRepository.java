package pe.turismomach.identidad.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.turismomach.identidad.domain.Perfil;

import java.util.UUID;

public interface PerfilRepository extends JpaRepository<Perfil, UUID> {}
