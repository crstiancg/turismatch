package pe.turismomach.lugares.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import pe.turismomach.compartido.domain.BaseEntity;

import java.util.UUID;

@Entity
@Table(name = "ciudad")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Ciudad extends BaseEntity {

    @Id
    private UUID id;

    @Column(name = "region_id", nullable = false)
    private UUID regionId;

    @Column(nullable = false, length = 80)
    private String nombre;

    @Column(nullable = false, length = 100, unique = true)
    private String slug;

    @Column(name = "zona_horaria", nullable = false, length = 40)
    private String zonaHoraria;

    public Ciudad(UUID regionId, String nombre, String slug, String zonaHoraria) {
        this.id = UUID.randomUUID();
        this.regionId = regionId;
        this.nombre = nombre.trim();
        this.slug = slug;
        this.zonaHoraria = zonaHoraria;
    }
}
