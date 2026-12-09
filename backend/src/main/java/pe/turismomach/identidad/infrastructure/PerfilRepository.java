package pe.turismomach.identidad.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import pe.turismomach.identidad.domain.Perfil;

import java.util.List;
import java.util.UUID;

public interface PerfilRepository extends JpaRepository<Perfil, UUID> {

    /** Las cuentas cuyo nombre contiene el texto, sin tildes ni mayúsculas ("maria" encuentra a "María"). */
    @Query(value = """
            select p.cuenta_id from perfil p
            where inmutable_unaccent(lower(p.nombre)) like '%' || inmutable_unaccent(lower(:texto)) || '%'
            limit 500""", nativeQuery = true)
    List<UUID> idsConNombre(String texto);
}
