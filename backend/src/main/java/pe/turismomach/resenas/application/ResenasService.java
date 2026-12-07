package pe.turismomach.resenas.application;

import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.identidad.IdentidadApi;
import pe.turismomach.identidad.PersonaResumen;
import pe.turismomach.resenas.ResenaPublicada;
import pe.turismomach.resenas.domain.Resena;
import pe.turismomach.resenas.dto.CrearResenaRequest;
import pe.turismomach.resenas.dto.ResenaDto;
import pe.turismomach.resenas.dto.ResumenResenas;
import pe.turismomach.resenas.infrastructure.ResenaRepository;
import pe.turismomach.solicitudes.SolicitudInfo;
import pe.turismomach.solicitudes.SolicitudesApi;

import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ResenasService {

    private final ResenaRepository resenas;
    private final SolicitudesApi solicitudes;
    private final IdentidadApi identidad;
    private final ApplicationEventPublisher eventos;

    /** Solo el viajero de una solicitud COMPLETADA, una vez. */
    @Transactional
    public ResenaDto crear(UUID autorId, CrearResenaRequest req) {
        SolicitudInfo s = solicitudes.info(req.solicitudId())
                .filter(info -> info.datos().viajeroId().equals(autorId))
                .orElseThrow(() -> AppException.notFound("No encontramos esa experiencia."));
        if (!s.completada()) throw AppException.conflict("Podrás dejar tu reseña cuando el anfitrión marque la experiencia como completada.");
        if (resenas.existsBySolicitudId(req.solicitudId())) throw AppException.conflict("Ya dejaste una reseña para esta experiencia.");
        Resena r = resenas.save(new Resena(req.solicitudId(), autorId, s.datos().anfitrionId(), s.datos().ofertaTitulo(),
                req.estrellas(), req.texto()));
        eventos.publishEvent(new ResenaPublicada(r.getId(), r.getAnfitrionId(), autorId, r.getOfertaTitulo(), r.getEstrellas()));
        return dto(r, identidad.resumen(autorId));
    }

    @Transactional(readOnly = true)
    public PageResponse<ResenaDto> deAnfitrion(UUID anfitrionId, int pagina, int tamano) {
        Page<Resena> page = resenas.findByAnfitrionIdAndOcultaFalse(anfitrionId,
                PageRequest.of(Math.max(pagina, 0), Math.clamp(tamano, 1, 50), Sort.by("createdAt").descending()));
        Map<UUID, PersonaResumen> autores = identidad.resumenes(page.map(Resena::getAutorId).toList());
        return PageResponse.of(page.map(r -> dto(r, autores.getOrDefault(r.getAutorId(), PersonaResumen.desconocida(r.getAutorId())))));
    }

    @Transactional(readOnly = true)
    public ResumenResenas resumen(UUID anfitrionId) {
        Object[] fila = resenas.promedio(anfitrionId).getFirst();
        double promedio = fila[0] == null ? 0 : Math.round(((Number) fila[0]).doubleValue() * 10) / 10.0;
        return new ResumenResenas(promedio, ((Number) fila[1]).longValue());
    }

    /** Resumen de varios anfitriones en una consulta (el feed muestra la valoración de cada uno). */
    @Transactional(readOnly = true)
    public Map<UUID, ResumenResenas> resumenes(Collection<UUID> anfitriones) {
        Map<UUID, ResumenResenas> resultado = new HashMap<>();
        anfitriones.forEach(id -> resultado.put(id, new ResumenResenas(0, 0)));
        if (anfitriones.isEmpty()) return resultado;
        for (Object[] fila : resenas.promedios(anfitriones)) {
            double promedio = Math.round(((Number) fila[1]).doubleValue() * 10) / 10.0;
            resultado.put((UUID) fila[0], new ResumenResenas(promedio, ((Number) fila[2]).longValue()));
        }
        return resultado;
    }

    /** Las mías (para saber en "Mis planes" qué experiencias ya reseñé). */
    @Transactional(readOnly = true)
    public List<ResenaDto> mias(UUID autorId) {
        PersonaResumen yo = identidad.resumen(autorId);
        return resenas.findByAutorIdOrderByCreatedAtDesc(autorId).stream().map(r -> dto(r, yo)).toList();
    }

    private static ResenaDto dto(Resena r, PersonaResumen autor) {
        return new ResenaDto(r.getId(), r.getSolicitudId(), autor, r.getOfertaTitulo(), r.getEstrellas(), r.getTexto(), r.getCreatedAt());
    }
}
