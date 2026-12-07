package pe.turismomach.identidad.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import pe.turismomach.identidad.domain.TokenRefresco;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface TokenRefrescoRepository extends JpaRepository<TokenRefresco, UUID> {

    Optional<TokenRefresco> findByHash(String hash);

    /** ¿La sesión sigue abierta? (algún token de la familia sin revocar). */
    boolean existsByFamiliaAndRevocadoEnIsNull(UUID familia);

    @Modifying
    @Query("update TokenRefresco t set t.revocadoEn = :ahora where t.familia = :familia and t.revocadoEn is null")
    int revocarFamilia(UUID familia, Instant ahora);

    @Modifying
    @Query("update TokenRefresco t set t.revocadoEn = :ahora where t.cuentaId = :cuentaId and t.revocadoEn is null")
    int revocarTodos(UUID cuentaId, Instant ahora);

    @Modifying
    @Query("delete from TokenRefresco t where t.expiraEn < :limite")
    int borrarVencidos(Instant limite);
}
