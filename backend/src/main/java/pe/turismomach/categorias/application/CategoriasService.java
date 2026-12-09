package pe.turismomach.categorias.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import pe.turismomach.categorias.domain.Categoria;
import pe.turismomach.categorias.dto.CategoriaDto;
import pe.turismomach.categorias.dto.GuardarCategoriaRequest;
import pe.turismomach.categorias.infrastructure.CategoriaRepository;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.compartido.almacenamiento.ImagenSubida;
import pe.turismomach.compartido.auditoria.Auditoria;
import pe.turismomach.compartido.exception.AppException;
import pe.turismomach.compartido.texto.Slugs;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.UUID;

/** La lista de categorías: la pública (solo activas) y la gestión desde el panel. */
@Service
@RequiredArgsConstructor
public class CategoriasService {

    private final CategoriaRepository categorias;
    private final AlmacenamientoArchivos archivos;
    private final Auditoria auditoria;

    @Transactional(readOnly = true)
    public List<CategoriaDto> activas() {
        return categorias.findByActivaTrueOrderByOrdenAscNombreAsc().stream().map(this::dto).toList();
    }

    @Transactional(readOnly = true)
    public List<CategoriaDto> todas() {
        return categorias.findAllByOrderByOrdenAscNombreAsc().stream().map(this::dto).toList();
    }

    @Transactional
    public CategoriaDto crear(GuardarCategoriaRequest req, UUID actorId) {
        String codigo = Slugs.de(req.nombre());
        if (codigo.length() > 40) codigo = codigo.substring(0, 40).replaceAll("-+$", "");
        if (codigo.isEmpty()) throw AppException.badRequest("El nombre necesita al menos una letra o un número.");
        if (categorias.existsById(codigo)) throw AppException.conflict("Ya hay una categoría con ese nombre.");
        Categoria categoria = categorias.save(new Categoria(codigo, datos(req)));
        auditoria.registrar(actorId, "CATEGORIA_CREADA", "CATEGORIA", codigo, categoria.getNombre());
        return dto(categoria);
    }

    @Transactional
    public CategoriaDto actualizar(String codigo, GuardarCategoriaRequest req, UUID actorId) {
        Categoria categoria = categoria(codigo);
        categoria.actualizar(datos(req));
        auditoria.registrar(actorId, "CATEGORIA_EDITADA", "CATEGORIA", codigo, categoria.getNombre());
        return dto(categoria);
    }

    @Transactional
    public CategoriaDto cambiarFoto(String codigo, MultipartFile foto) {
        Categoria categoria = categoria(codigo);
        String extension = ImagenSubida.validar(foto);
        String clave;
        try {
            clave = archivos.guardarPublico("categorias", extension, ImagenSubida.contentType(extension),
                    foto.getInputStream(), foto.getSize());
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        String anterior = categoria.cambiarFoto(clave);
        if (anterior != null) archivos.eliminarPublico(anterior);
        return dto(categoria);
    }

    @Transactional
    public CategoriaDto quitarFoto(String codigo) {
        Categoria categoria = categoria(codigo);
        String anterior = categoria.cambiarFoto(null);
        if (anterior != null) archivos.eliminarPublico(anterior);
        return dto(categoria);
    }

    private Categoria categoria(String codigo) {
        return categorias.findById(codigo).orElseThrow(() -> AppException.notFound("Categoría no encontrada."));
    }

    private static Categoria.Datos datos(GuardarCategoriaRequest r) {
        return new Categoria.Datos(r.nombre(), r.nombreEn(), r.detalle(), r.detalleEn(), r.color(), r.orden(), r.activa());
    }

    private CategoriaDto dto(Categoria c) {
        return new CategoriaDto(c.getCodigo(), c.getNombre(), c.getNombreEn(), c.getDetalle(), c.getDetalleEn(),
                c.getColor(), c.getFotoClave() == null ? null : archivos.urlPublica(c.getFotoClave()), c.getOrden(),
                c.isActiva());
    }
}
