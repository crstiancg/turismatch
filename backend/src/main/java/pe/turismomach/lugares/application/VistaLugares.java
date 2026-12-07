package pe.turismomach.lugares.application;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.lugares.LugarResumen;
import pe.turismomach.lugares.domain.Categoria;
import pe.turismomach.lugares.domain.Ciudad;
import pe.turismomach.lugares.domain.EstadoLugar;
import pe.turismomach.lugares.domain.Lugar;
import pe.turismomach.lugares.domain.LugarFoto;
import pe.turismomach.lugares.domain.Region;
import pe.turismomach.lugares.dto.LugarDetalle;
import pe.turismomach.lugares.dto.LugarFotoDto;
import pe.turismomach.lugares.dto.LugarTarjeta;
import pe.turismomach.lugares.infrastructure.CiudadRepository;
import pe.turismomach.lugares.infrastructure.ConsultaLugares;
import pe.turismomach.lugares.infrastructure.LugarFotoRepository;
import pe.turismomach.lugares.infrastructure.RegionRepository;

/** Convierte entidades y filas en DTOs, con una sola regla para armar las URLs de las fotos. */
@Component
@RequiredArgsConstructor
class VistaLugares {

    private final AlmacenamientoArchivos archivos;
    private final LugarFotoRepository fotos;
    private final CiudadRepository ciudades;
    private final RegionRepository regiones;

    LugarTarjeta tarjeta(ConsultaLugares.Fila f) {
        Double distancia = f.distanciaKm() == null ? null : Math.round(f.distanciaKm() * 10) / 10.0;
        return new LugarTarjeta(f.id(), f.slug(), f.nombre(), f.resumen(), Categoria.valueOf(f.categoria()),
                EstadoLugar.valueOf(f.estado()), f.ciudad(), f.region(), f.latitud(), f.longitud(), f.altitudM(),
                url(f.fotoClave()), distancia);
    }

    LugarResumen resumen(ConsultaLugares.Fila f) {
        return new LugarResumen(f.id(), f.slug(), f.nombre(), f.ciudad(), f.zonaHoraria(), url(f.fotoClave()),
                f.latitud(), f.longitud());
    }

    LugarDetalle detalle(Lugar l) {
        Ciudad ciudad = ciudades.findById(l.getCiudadId()).orElseThrow();
        Region region = regiones.findById(ciudad.getRegionId()).orElseThrow();
        var listaFotos = fotos.findByLugarIdOrderByOrdenAscCreatedAtAsc(l.getId()).stream().map(this::foto).toList();
        return new LugarDetalle(l.getId(), l.getSlug(), l.getNombre(), l.getResumen(), l.getDescripcion(), l.getCategoria(),
                l.getEstado(), ciudad.getId(), ciudad.getNombre(), ciudad.getZonaHoraria(), region.getNombre(),
                l.getLatitud(), l.getLongitud(), l.getAltitudM(), l.getComoLlegar(), l.getClima(), l.getConsejos(), listaFotos);
    }

    LugarFotoDto foto(LugarFoto f) {
        return new LugarFotoDto(f.getId(), archivos.urlPublica(f.getClave()), f.getCredito(), f.getOrden());
    }

    private String url(String clave) {
        return clave == null ? null : archivos.urlPublica(clave);
    }
}
