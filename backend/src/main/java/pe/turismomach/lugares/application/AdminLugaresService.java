package pe.turismomach.lugares.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.compartido.almacenamiento.ImagenSubida;
import pe.turismomach.compartido.auditoria.Auditoria;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.response.PageResponse;
import pe.turismomach.compartido.texto.Slugs;
import pe.turismomach.lugares.domain.Categoria;
import pe.turismomach.lugares.domain.Ciudad;
import pe.turismomach.lugares.domain.EstadoLugar;
import pe.turismomach.lugares.domain.Lugar;
import pe.turismomach.lugares.domain.LugarFoto;
import pe.turismomach.lugares.domain.Region;
import pe.turismomach.lugares.dto.CiudadDto;
import pe.turismomach.lugares.dto.CrearCiudadRequest;
import pe.turismomach.lugares.dto.CrearRegionRequest;
import pe.turismomach.lugares.dto.GuardarLugarRequest;
import pe.turismomach.lugares.dto.LugarDetalle;
import pe.turismomach.lugares.dto.LugarTarjeta;
import pe.turismomach.lugares.dto.RegionDto;
import pe.turismomach.lugares.infrastructure.CiudadRepository;
import pe.turismomach.lugares.infrastructure.ConsultaLugares;
import pe.turismomach.lugares.infrastructure.LugarFotoRepository;
import pe.turismomach.lugares.infrastructure.LugarRepository;
import pe.turismomach.lugares.infrastructure.RegionRepository;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.DateTimeException;
import java.time.ZoneId;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.stream.Collectors;

/** Gestión del catálogo (solo admin). Cada cambio queda en la auditoría. */
@Service
@RequiredArgsConstructor
public class AdminLugaresService {

    private static final int MAXIMO_FOTOS = 12;

    private final LugarRepository lugares;
    private final LugarFotoRepository fotos;
    private final CiudadRepository ciudades;
    private final RegionRepository regiones;
    private final CatalogoLugaresService catalogo;
    private final VistaLugares vista;
    private final AlmacenamientoArchivos archivos;
    private final Auditoria auditoria;

    @Transactional(readOnly = true)
    public PageResponse<LugarTarjeta> buscar(String texto, EstadoLugar estado, Categoria categoria, int pagina, int tamano) {
        var filtro = new ConsultaLugares.Filtro(texto, null, categoria == null ? null : categoria.name(), null, null, null,
                estado == null ? null : estado.name());
        return catalogo.paginar(filtro, pagina, tamano);
    }

    @Transactional(readOnly = true)
    public LugarDetalle detalle(UUID id) {
        return vista.detalle(lugar(id));
    }

    @Transactional
    public LugarDetalle crear(GuardarLugarRequest req, UUID actorId) {
        Lugar lugar = lugares.save(new Lugar(slugLibre(Slugs.de(req.nombre()), lugares::existsBySlug), datos(req)));
        auditoria.registrar(actorId, "LUGAR_CREADO", "LUGAR", lugar.getId(), lugar.getNombre());
        return vista.detalle(lugar);
    }

    @Transactional
    public LugarDetalle actualizar(UUID id, GuardarLugarRequest req, UUID actorId) {
        Lugar lugar = lugar(id);
        lugar.actualizar(datos(req));
        auditoria.registrar(actorId, "LUGAR_EDITADO", "LUGAR", id, lugar.getNombre());
        return vista.detalle(lugar);
    }

    @Transactional
    public LugarDetalle publicar(UUID id, boolean publicar, UUID actorId) {
        Lugar lugar = lugar(id);
        if (publicar) lugar.publicar();
        else lugar.despublicar();
        auditoria.registrar(actorId, publicar ? "LUGAR_PUBLICADO" : "LUGAR_DESPUBLICADO", "LUGAR", id, lugar.getNombre());
        return vista.detalle(lugar);
    }

    @Transactional
    public void eliminar(UUID id, UUID actorId) {
        Lugar lugar = lugar(id);
        lugar.verificarQueSePuedeBorrar();
        List<LugarFoto> suyas = fotos.findByLugarIdOrderByOrdenAscCreatedAtAsc(id);
        lugares.delete(lugar);
        // Si otro módulo lo referencia (una oferta), la clave foránea falla aquí, antes de borrar archivos.
        lugares.flush();
        suyas.forEach(f -> archivos.eliminarPublico(f.getClave()));
        auditoria.registrar(actorId, "LUGAR_ELIMINADO", "LUGAR", id, lugar.getNombre());
    }

    @Transactional
    public LugarDetalle agregarFoto(UUID id, MultipartFile archivo, String credito, UUID actorId) {
        Lugar lugar = lugar(id);
        int cantidad = fotos.countByLugarId(id);
        if (cantidad >= MAXIMO_FOTOS) throw AppException.badRequest("Un lugar puede tener hasta " + MAXIMO_FOTOS + " fotos.");
        String extension = ImagenSubida.validar(archivo);
        String clave;
        try {
            clave = archivos.guardarPublico("lugares", extension, ImagenSubida.contentType(extension),
                    archivo.getInputStream(), archivo.getSize());
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        fotos.save(new LugarFoto(id, clave, credito, cantidad));
        auditoria.registrar(actorId, "LUGAR_FOTO_AGREGADA", "LUGAR", id, null);
        return vista.detalle(lugar);
    }

    @Transactional
    public LugarDetalle eliminarFoto(UUID id, UUID fotoId, UUID actorId) {
        Lugar lugar = lugar(id);
        LugarFoto foto = fotos.findById(fotoId).filter(f -> f.getLugarId().equals(id))
                .orElseThrow(() -> AppException.notFound("Foto no encontrada."));
        fotos.delete(foto);
        archivos.eliminarPublico(foto.getClave());
        auditoria.registrar(actorId, "LUGAR_FOTO_ELIMINADA", "LUGAR", id, null);
        return vista.detalle(lugar);
    }

    @Transactional
    public LugarDetalle ordenarFotos(UUID id, List<UUID> orden) {
        Lugar lugar = lugar(id);
        Map<UUID, LugarFoto> actuales = fotos.findByLugarIdOrderByOrdenAscCreatedAtAsc(id).stream()
                .collect(Collectors.toMap(LugarFoto::getId, Function.identity()));
        if (orden.size() != actuales.size() || !new HashSet<>(orden).equals(actuales.keySet())) {
            throw AppException.badRequest("Envía todas las fotos del lugar, cada una una sola vez.");
        }
        for (int i = 0; i < orden.size(); i++) actuales.get(orden.get(i)).moverA(i);
        fotos.flush();
        return vista.detalle(lugar);
    }

    @Transactional
    public RegionDto crearRegion(CrearRegionRequest req, UUID actorId) {
        Region region = regiones.save(new Region(req.nombre(), slugLibre(Slugs.de(req.nombre()), regiones::existsBySlug)));
        auditoria.registrar(actorId, "REGION_CREADA", "REGION", region.getId(), region.getNombre());
        return new RegionDto(region.getId(), region.getNombre(), region.getSlug(), List.of());
    }

    @Transactional
    public CiudadDto crearCiudad(CrearCiudadRequest req, UUID actorId) {
        if (!regiones.existsById(req.regionId())) throw AppException.notFound("Región no encontrada.");
        String zona = req.zonaHoraria() == null || req.zonaHoraria().isBlank() ? "America/Lima" : req.zonaHoraria().trim();
        try {
            ZoneId.of(zona);
        } catch (DateTimeException e) {
            throw AppException.badRequest("Zona horaria no válida. Usa el formato America/Lima.");
        }
        Ciudad ciudad = ciudades.save(new Ciudad(req.regionId(), req.nombre(),
                slugLibre(Slugs.de(req.nombre()), ciudades::existsBySlug), zona));
        auditoria.registrar(actorId, "CIUDAD_CREADA", "CIUDAD", ciudad.getId(), ciudad.getNombre());
        return new CiudadDto(ciudad.getId(), ciudad.getNombre(), ciudad.getSlug(), ciudad.getZonaHoraria());
    }

    private Lugar.Datos datos(GuardarLugarRequest r) {
        if (!ciudades.existsById(r.ciudadId())) throw AppException.badRequest("La ciudad elegida no existe.");
        return new Lugar.Datos(r.ciudadId(), r.nombre(), r.resumen(), r.descripcion(), r.categoria(), r.latitud(),
                r.longitud(), r.altitudM(), r.comoLlegar(), r.clima(), r.consejos());
    }

    private Lugar lugar(UUID id) {
        return lugares.findById(id).orElseThrow(() -> AppException.notFound("Lugar no encontrado."));
    }

    /** "uros", "uros-2", "uros-3"… El slug no cambia al editar el nombre: los enlaces compartidos siguen sirviendo. */
    static String slugLibre(String base, Predicate<String> ocupado) {
        String raiz = base.isBlank() ? "lugar" : base;
        String slug = raiz;
        for (int n = 2; ocupado.test(slug); n++) slug = raiz + "-" + n;
        return slug;
    }
}
