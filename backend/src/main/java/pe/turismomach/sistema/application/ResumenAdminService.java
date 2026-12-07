package pe.turismomach.sistema.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import pe.turismomach.anfitriones.AnfitrionesApi;
import pe.turismomach.chat.ChatApi;
import pe.turismomach.compartido.auditoria.Auditoria;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.seguridad.Roles;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.lugares.LugaresApi;
import pe.turismomach.moderacion.ModeracionApi;
import pe.turismomach.ofertas.OfertasApi;
import pe.turismomach.resenas.ResenasApi;
import pe.turismomach.sistema.dto.EntradaAuditoria;
import pe.turismomach.sistema.dto.ResumenAdmin;
import pe.turismomach.solicitudes.SolicitudesApi;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

/** Tablero del admin: solo lee las APIs públicas de cada módulo. */
@Service
@RequiredArgsConstructor
public class ResumenAdminService {

    private final IdentidadApi identidad;
    private final AnfitrionesApi anfitriones;
    private final LugaresApi lugares;
    private final OfertasApi ofertas;
    private final SolicitudesApi solicitudes;
    private final ChatApi chat;
    private final ResenasApi resenas;
    private final ModeracionApi moderacion;
    private final Auditoria auditoria;

    public ResumenAdmin resumen() {
        return new ResumenAdmin(identidad.contarCuentas(), identidad.contarConRol(Roles.VIAJERO),
                anfitriones.contarAnfitriones(), identidad.contarConRol(Roles.ADMIN), anfitriones.contarVerificacionesPendientes(),
                lugares.contarPublicados(), ofertas.contarPublicadasFuturas(), solicitudes.contarPorEstado(),
                chat.contarConversaciones(), resenas.contarResenas(), moderacion.contarReportesPendientes());
    }

    public PageResponse<EntradaAuditoria> auditoria(int pagina, int tamano) {
        int tam = Math.clamp(tamano, 1, 100);
        int pag = Math.max(pagina, 0);
        List<Auditoria.Entrada> entradas = auditoria.recientes(pag, tam);
        Map<UUID, PersonaResumen> actores = identidad.resumenes(entradas.stream().map(Auditoria.Entrada::actorId)
                .filter(Objects::nonNull).distinct().toList());
        long total = auditoria.total();
        int totalPaginas = (int) Math.ceil((double) total / tam);
        return new PageResponse<>(entradas.stream().map(e -> new EntradaAuditoria(e.id(),
                        e.actorId() == null ? null : actores.get(e.actorId()), e.accion(), e.objetivoTipo(), e.objetivoId(),
                        e.detalle(), e.creadaEn())).toList(),
                pag, tam, total, totalPaginas, pag + 1 >= totalPaginas);
    }
}
