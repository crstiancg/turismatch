package pe.turismomach.identidad.domain;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import pe.turismomach.compartido.domain.BaseEntity;

import java.time.Duration;
import java.time.Instant;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/** Credenciales y estado de acceso de una persona. El perfil público vive en {@link Perfil}. */
@Entity
@Table(name = "cuenta")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Cuenta extends BaseEntity {

    public static final int MAXIMO_INTENTOS = 5;
    public static final Duration BLOQUEO = Duration.ofMinutes(15);

    @Id
    private UUID id;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoCuenta estado;

    @Column(name = "motivo_suspension", length = 300)
    private String motivoSuspension;

    @Column(name = "intentos_fallidos", nullable = false)
    private int intentosFallidos;

    @Column(name = "bloqueada_hasta")
    private Instant bloqueadaHasta;

    @Column(name = "credenciales_cambiadas_en", nullable = false)
    private Instant credencialesCambiadasEn;

    @Column(name = "ultimo_acceso_en")
    private Instant ultimoAccesoEn;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "cuenta_rol", joinColumns = @JoinColumn(name = "cuenta_id"))
    @Column(name = "rol", length = 30)
    private Set<String> roles = new HashSet<>();

    public Cuenta(String email, String passwordHash, Set<String> roles) {
        this.id = UUID.randomUUID();
        this.email = normalizarEmail(email);
        this.passwordHash = passwordHash;
        this.estado = EstadoCuenta.ACTIVA;
        this.credencialesCambiadasEn = Instant.now();
        this.roles = new HashSet<>(roles);
    }

    public static String normalizarEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public boolean estaActiva() {
        return estado == EstadoCuenta.ACTIVA;
    }

    public boolean estaBloqueada(Instant ahora) {
        return bloqueadaHasta != null && bloqueadaHasta.isAfter(ahora);
    }

    /** Registra un intento fallido; al quinto, bloquea la cuenta 15 minutos. */
    public void registrarIntentoFallido(Instant ahora) {
        intentosFallidos++;
        if (intentosFallidos >= MAXIMO_INTENTOS) {
            bloqueadaHasta = ahora.plus(BLOQUEO);
            intentosFallidos = 0;
        }
    }

    public void registrarAcceso(Instant ahora) {
        intentosFallidos = 0;
        bloqueadaHasta = null;
        ultimoAccesoEn = ahora;
    }

    /** Cambia la contraseña e invalida todos los access tokens emitidos antes de este momento. */
    public void cambiarPassword(String nuevoHash) {
        this.passwordHash = nuevoHash;
        this.credencialesCambiadasEn = Instant.now();
        this.intentosFallidos = 0;
        this.bloqueadaHasta = null;
    }

    public void suspender(String motivo) {
        this.estado = EstadoCuenta.SUSPENDIDA;
        this.motivoSuspension = motivo;
        this.credencialesCambiadasEn = Instant.now();
    }

    public void reactivar() {
        this.estado = EstadoCuenta.ACTIVA;
        this.motivoSuspension = null;
    }

    public void asignarRoles(Set<String> nuevos) {
        roles.clear();
        roles.addAll(nuevos);
    }

    public boolean agregarRol(String rol) {
        return roles.add(rol);
    }
}
