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
@Table(name = "region")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Region extends BaseEntity {

    @Id
    private UUID id;

    @Column(nullable = false, length = 80)
    private String nombre;

    @Column(nullable = false, length = 100, unique = true)
    private String slug;

    public Region(String nombre, String slug) {
        this.id = UUID.randomUUID();
        this.nombre = nombre.trim();
        this.slug = slug;
    }
}
