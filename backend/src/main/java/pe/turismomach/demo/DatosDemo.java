package pe.turismomach.demo;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import pe.turismomach.compartido.almacenamiento.AlmacenamientoArchivos;
import pe.turismomach.demo.ContenidoDemo.Anfitrion;
import pe.turismomach.demo.ContenidoDemo.Archivo;
import pe.turismomach.demo.ContenidoDemo.Foto;
import pe.turismomach.demo.ContenidoDemo.Oferta;
import pe.turismomach.demo.ContenidoDemo.PublicacionDemo;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Carga los datos demo al arrancar con el perfil {@code dev}, o {@code demo} en el entorno que se le muestra
 * al cliente (ADR-0013):
 * <ol>
 *   <li>Fotos reales de cada lugar que aún no tenga (solo la primera vez).</li>
 *   <li>Personas, experiencias pasadas y futuras, solicitudes, chats, reseñas, avisos, verificaciones
 *       pendientes y un reporte (solo si no existen; la marca es la cuenta {@code rosa@demo…}). Si ya existen,
 *       solo los anfitriones que se agregaron después a {@code demo.json}, con sus experiencias.</li>
 *   <li>Si con el tiempo quedan pocas experiencias futuras, programa más.</li>
 *   <li>Publicaciones en el perfil de cada anfitrión que aún no tenga ninguna.</li>
 *   <li>Retratos (personas generadas con IA) como foto de perfil de cada persona demo que aún no tenga.</li>
 * </ol>
 * Las cuentas demo usan la misma contraseña que el ADMIN inicial. Para recargar todo desde cero,
 * ver la nota del vault {@code 03-Modulos/demo.md}.
 */
@Component
@Profile({"dev", "demo"})
@Order(100)
@Slf4j
class DatosDemo implements ApplicationRunner {

    static final String DOMINIO = "@demo.turismomach.local";
    private static final ZoneId LIMA = ZoneId.of("America/Lima");
    private static final int MINIMO_FUTURAS = 12;

    private final JdbcTemplate jdbc;
    private final TransactionTemplate tx;
    private final PasswordEncoder encoder;
    private final AlmacenamientoArchivos archivos;
    private final Path carpeta;
    private final boolean activo;
    private final String password;
    private final JsonMapper json = JsonMapper.builder().build();

    DatosDemo(JdbcTemplate jdbc, PlatformTransactionManager transacciones, PasswordEncoder encoder,
              AlmacenamientoArchivos archivos,
              @Value("${app.demo.carpeta:./datos-demo}") String carpeta,
              @Value("${app.demo.activo:true}") boolean activo,
              @Value("${app.identidad.admin-inicial.password:}") String password) {
        this.jdbc = jdbc;
        this.tx = new TransactionTemplate(transacciones);
        this.encoder = encoder;
        this.archivos = archivos;
        this.carpeta = Path.of(carpeta);
        this.activo = activo;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!activo) return;
        if (!Files.isRegularFile(carpeta.resolve("demo.json"))) {
            log.info("Datos demo: no encontré {}; no se cargan.", carpeta.toAbsolutePath().resolve("demo.json"));
            return;
        }
        if (password.isBlank()) {
            log.warn("Datos demo: falta app.identidad.admin-inicial.password (las cuentas demo usan la misma contraseña).");
            return;
        }
        try {
            Archivo contenido = json.readValue(carpeta.resolve("demo.json").toFile(), Archivo.class);
            Map<String, List<Foto>> fotos = json.readValue(carpeta.resolve("creditos.json").toFile(), new TypeReference<>() { });
            int fotosNuevas = fotosDeLugares(fotos);
            boolean cargado = Boolean.TRUE.equals(tx.execute(s -> {
                if (idDe("rosa") != null) return false;
                new Carga(contenido, fotos).todo();
                return true;
            }));
            Integer anfitrionesNuevos = cargado ? 0 : tx.execute(s -> new Carga(contenido, fotos).anfitrionesQueFaltan());
            Integer programadas = tx.execute(s -> programarFuturas(contenido, fotos));
            Integer publicaciones = tx.execute(s -> publicaciones(fotos));
            Integer retratos = tx.execute(s -> fotosDePerfil(contenido));
            Integer gustos = tx.execute(s -> gustos(contenido));
            Integer categorias = tx.execute(s -> fotosDeCategorias());
            log.info("Datos demo listos: {} fotos de lugares nuevas, personas {}, {} anfitriones agregados, {} experiencias futuras nuevas, {} publicaciones nuevas, {} fotos de perfil nuevas, {} personas con gustos, {} fotos de categorías. Ingreso: sofia{} (viajera) y rosa{} (anfitriona), con la contraseña del ADMIN inicial.",
                    fotosNuevas, cargado ? "cargadas" : "ya estaban", anfitrionesNuevos, programadas, publicaciones, retratos, gustos, categorias, DOMINIO, DOMINIO);
        } catch (RuntimeException e) {
            log.warn("No se pudieron cargar los datos demo: {}", e.getMessage(), e);
        }
    }

    // ---------------------------------------------------------------- gustos y categorías

    /** Foto de cada categoría sembrada en V16 (de las fotos demo), si el admin aún no le puso una. */
    private static final Map<String, String> FOTO_DE_CATEGORIA = Map.ofEntries(
            Map.entry("montana", "laguna-69-1.jpg"), Map.entry("playa", "reserva-nacional-de-paracas-1.jpg"),
            Map.entry("gastronomia", "publicaciones/ceviche-1.jpg"), Map.entry("cultura", "machu-picchu-1.jpg"),
            Map.entry("fiestas", "publicaciones/diablada-1.jpg"), Map.entry("naturaleza", "islas-ballestas-1.jpg"),
            Map.entry("aventura", "oasis-de-huacachina-1.jpg"), Map.entry("fotografia", "publicaciones/atardecer-4.jpg"),
            Map.entry("arte", "publicaciones/ceramica-5.jpg"), Map.entry("relax", "llachon-1.jpg"),
            Map.entry("deporte", "publicaciones/kayak-0.jpg"), Map.entry("noche", "barranco-1.jpg"),
            Map.entry("comunidades", "isla-taquile-1.jpg"), Map.entry("selva", "reserva-nacional-pacaya-samiria-1.jpg"));

    /**
     * Las solicitudes demo para ser anfitrión (camila y diego), con los datos personales y las categorías que el
     * formulario pide desde V17. Los DNI son de mentira a propósito (00000001…), para no usar el de nadie.
     */
    private void completarVerificaciones() {
        record Datos(String usuario, String nombres, String apellidos, String dni, String nacimiento, String celular,
                     String region, String ciudad, List<String> categorias) {
        }
        for (Datos d : List.of(
                new Datos("camila", "Camila", "Rojas Vega", "00000001", "1999-03-21", "+51900000001", "cusco", "Cusco",
                        List.of("arte", "comunidades", "cultura")),
                new Datos("diego", "Diego", "Vargas Ruiz", "00000002", "1994-11-02", "+51900000002", "puno", "Puno",
                        List.of("gastronomia", "cultura")))) {
            UUID id = idDe(d.usuario());
            if (id == null) continue;
            jdbc.update("""
                    update solicitud_verificacion
                    set nombres = ?, apellidos = ?, tipo_documento = 'DNI', numero_documento = ?, fecha_nacimiento = ?,
                        celular = ?, region = ?, ciudad = ?
                    where cuenta_id = ? and estado = 'PENDIENTE' and nombres is null""",
                    d.nombres(), d.apellidos(), d.dni(), java.sql.Date.valueOf(d.nacimiento()), d.celular(), d.region(),
                    d.ciudad(), id);
            for (UUID solicitud : jdbc.queryForList("""
                    select v.id from solicitud_verificacion v
                    where v.cuenta_id = ? and v.estado = 'PENDIENTE'
                      and not exists (select 1 from solicitud_verificacion_categoria c where c.solicitud_id = v.id)""",
                    UUID.class, id)) {
                for (String c : d.categorias()) {
                    jdbc.update("insert into solicitud_verificacion_categoria (solicitud_id, categoria) values (?, ?)", solicitud, c);
                }
            }
        }
    }

    private int fotosDeCategorias() {
        int nuevas = 0;
        for (var e : FOTO_DE_CATEGORIA.entrySet()) {
            if (!Files.isRegularFile(carpeta.resolve("fotos").resolve(e.getValue()))
                    || contar("select count(*) from categoria where codigo = ? and foto_clave is null", e.getKey()) == 0) continue;
            jdbc.update("update categoria set foto_clave = ? where codigo = ?", guardar("categorias", e.getValue()), e.getKey());
            nuevas++;
        }
        return nuevas;
    }

    /**
     * Gustos de las personas demo que aún no respondieron la bienvenida (así no se la pide al entrar), categorías de
     * los anfitriones que no tengan, y las de sus salidas (las del anfitrión, hasta 3). Funciona también sobre una
     * base cargada antes de que existieran las categorías.
     */
    private int gustos(Archivo contenido) {
        int personas = 0;
        for (Anfitrion a : contenido.anfitriones()) {
            UUID id = idDe(a.usuario());
            if (id == null) continue;
            if (marcarGustos(id, "PE", a.region(), a.categorias())) personas++;
            jdbc.update("update anfitrion set region = ? where cuenta_id = ? and region is null", a.region(), id);
            if (contar("select count(*) from anfitrion_categoria where cuenta_id = ?", id) == 0) {
                for (String c : a.categorias()) {
                    jdbc.update("insert into anfitrion_categoria (cuenta_id, categoria) values (?, ?)", id, c);
                }
            }
            List<String> deSalida = a.categorias().subList(0, Math.min(3, a.categorias().size()));
            for (UUID oferta : jdbc.queryForList("""
                    select o.id from oferta o
                    where o.anfitrion_id = ? and not exists (select 1 from oferta_categoria oc where oc.oferta_id = o.id)""",
                    UUID.class, id)) {
                for (String c : deSalida) {
                    jdbc.update("insert into oferta_categoria (oferta_id, categoria) values (?, ?)", oferta, c);
                }
            }
        }
        for (ContenidoDemo.Viajero v : contenido.viajeros()) {
            UUID id = idDe(v.usuario());
            if (id != null && marcarGustos(id, v.pais(), v.region(), v.intereses())) personas++;
        }
        seguirAlgunos(contenido);
        completarVerificaciones();
        return personas;
    }

    /** Sofía sigue a los dos primeros anfitriones, para que «Siguiendo» no salga vacío en la demo. Solo la primera vez. */
    private void seguirAlgunos(Archivo contenido) {
        UUID sofia = idDe("sofia");
        if (sofia == null || contar("select count(*) from anfitrion_seguidor where seguidor_id = ?", sofia) > 0) return;
        contenido.anfitriones().stream().limit(2).map(a -> idDe(a.usuario())).filter(java.util.Objects::nonNull)
                .forEach(anfitrion -> jdbc.update("""
                        insert into anfitrion_seguidor (anfitrion_id, seguidor_id) select ?, ?
                        where exists (select 1 from anfitrion where cuenta_id = ?) on conflict do nothing""",
                        anfitrion, sofia, anfitrion));
    }

    private boolean marcarGustos(UUID cuentaId, String pais, String region, List<String> intereses) {
        if (contar("select count(*) from perfil where cuenta_id = ? and bienvenida_en is null", cuentaId) == 0) return false;
        jdbc.update("update perfil set pais = ?, region = ?, bienvenida_en = now() where cuenta_id = ?", pais, region, cuentaId);
        jdbc.update("delete from perfil_interes where cuenta_id = ?", cuentaId);
        for (String c : intereses) {
            jdbc.update("insert into perfil_interes (cuenta_id, categoria) values (?, ?)", cuentaId, c);
        }
        return true;
    }

    // ---------------------------------------------------------------- fotos de perfil

    /**
     * Retrato de cada persona demo que aún no tenga foto ({@code fotos/personas/<usuario>.jpg}). Son personas que no
     * existen, generadas con IA (ver {@code fotos/personas/LEEME.md}); si alguien cambió o quitó la foto a mano, se
     * respeta lo que tenga, salvo que quede sin foto.
     */
    private int fotosDePerfil(Archivo contenido) {
        List<String> usuarios = new ArrayList<>();
        contenido.anfitriones().forEach(a -> usuarios.add(a.usuario()));
        contenido.viajeros().forEach(v -> usuarios.add(v.usuario()));
        int nuevas = 0;
        for (String usuario : usuarios) {
            String archivo = "personas/" + usuario + ".jpg";
            UUID cuenta = idDe(usuario);
            if (cuenta == null || !Files.isRegularFile(carpeta.resolve("fotos").resolve(archivo))
                    || contar("select count(*) from perfil where cuenta_id = ? and foto_clave is not null", cuenta) > 0) continue;
            jdbc.update("update perfil set foto_clave = ? where cuenta_id = ?", guardar("perfiles", archivo), cuenta);
            nuevas++;
        }
        return nuevas;
    }

    // ---------------------------------------------------------------- fotos de lugares

    private int fotosDeLugares(Map<String, List<Foto>> fotos) {
        int nuevas = 0;
        for (var entrada : fotos.entrySet()) {
            UUID lugar = lugarId(entrada.getKey());
            if (lugar == null || contar("select count(*) from lugar_foto where lugar_id = ?", lugar) > 0) continue;
            int orden = 0;
            for (Foto f : entrada.getValue()) {
                String clave = guardar("lugares", f);
                jdbc.update("insert into lugar_foto (id, lugar_id, clave, credito, orden, created_at) values (?, ?, ?, ?, ?, now())",
                        UUID.randomUUID(), lugar, clave, f.credito(), orden++);
                nuevas++;
            }
        }
        return nuevas;
    }

    // ---------------------------------------------------------------- experiencias futuras

    private int programarFuturas(Archivo contenido, Map<String, List<Foto>> fotos) {
        long futuras = contar("""
                select count(*) from oferta o join cuenta c on c.id = o.anfitrion_id
                where c.email like ? and o.estado = 'PUBLICADA' and o.inicio > now()""", "%" + DOMINIO);
        if (futuras >= MINIMO_FUTURAS) return 0;
        LocalDate hoy = LocalDate.now(LIMA);
        int creadas = 0;
        for (Anfitrion a : contenido.anfitriones()) {
            UUID anfitrion = idDe(a.usuario());
            if (anfitrion == null) continue;
            for (int j = 0; j < a.ofertas().size(); j++) {
                Oferta o = a.ofertas().get(j);
                UUID lugar = lugarId(o.lugar());
                if (lugar == null) continue;
                insertarOferta(anfitrion, lugar, o, hoy.plusDays(3 + (creadas * 2L) % 15), fotos.get(o.lugar()), j + 1);
                creadas++;
            }
        }
        return creadas;
    }

    // ---------------------------------------------------------------- publicaciones de los anfitriones

    /**
     * Las publicaciones de {@code publicaciones.json}, de cada anfitrión que todavía no tiene ninguna (no pisa las
     * creadas a mano, y suma las de los anfitriones que se agregan después). Las fotos son de Wikimedia Commons: el
     * crédito va al final del texto, como se acostumbra en Instagram.
     */
    private int publicaciones(Map<String, List<Foto>> fotosDeLugares) {
        Path archivo = carpeta.resolve("publicaciones.json");
        if (!Files.isRegularFile(archivo)) return 0;
        Map<String, List<PublicacionDemo>> porAnfitrion = json.readValue(archivo.toFile(), new TypeReference<>() { });
        Map<String, Foto> creditos = creditosPorArchivo(fotosDeLugares);
        Instant ahora = Instant.now();
        int creadas = 0;
        for (var entrada : porAnfitrion.entrySet()) {
            UUID anfitrion = idDe(entrada.getKey());
            if (anfitrion == null || contar("select count(*) from publicacion where anfitrion_id = ?", anfitrion) > 0) continue;
            for (PublicacionDemo p : entrada.getValue()) {
                // A distintas horas del día, no todas a la misma.
                Instant cuando = ahora.minus(Duration.ofDays(p.dias())).minus(Duration.ofMinutes(37L + (creadas * 97L) % 600));
                List<Foto> fotos = p.fotos().stream()
                        .map(f -> creditos.getOrDefault(f, new Foto(f, "Autor desconocido", "CC BY-SA 4.0", ""))).toList();
                UUID id = UUID.randomUUID();
                jdbc.update("""
                        insert into publicacion (id, anfitrion_id, texto, lugar_id, oculta, created_at, updated_at, version)
                        values (?, ?, ?, ?, false, ?, ?, 0)""",
                        id, anfitrion, conCredito(p.texto(), fotos), p.lugar() == null ? null : lugarId(p.lugar()), ts(cuando), ts(cuando));
                int orden = 0;
                for (Foto f : fotos) {
                    jdbc.update("insert into publicacion_foto (id, publicacion_id, clave, orden, created_at) values (?, ?, ?, ?, ?)",
                            UUID.randomUUID(), id, guardar("publicaciones", f), orden++, ts(cuando));
                }
                creadas++;
            }
        }
        return creadas;
    }

    /** Archivo (relativo a {@code fotos/}) → su crédito: las fotos de lugares y las de {@code creditos-publicaciones.json}. */
    private Map<String, Foto> creditosPorArchivo(Map<String, List<Foto>> fotosDeLugares) {
        Map<String, Foto> porArchivo = new LinkedHashMap<>();
        fotosDeLugares.values().forEach(lista -> lista.forEach(f -> porArchivo.put(f.archivo(), f)));
        Path archivo = carpeta.resolve("creditos-publicaciones.json");
        if (Files.isRegularFile(archivo)) {
            Map<String, Foto> propias = json.readValue(archivo.toFile(), new TypeReference<>() { });
            propias.forEach((nombre, f) -> porArchivo.put("publicaciones/" + nombre,
                    new Foto("publicaciones/" + nombre, f.autor(), f.licencia(), f.fuente())));
        }
        return porArchivo;
    }

    private static String conCredito(String texto, List<Foto> fotos) {
        List<String> autores = fotos.stream().map(f -> f.autor() + " (" + f.licencia() + ")").distinct().toList();
        return texto + "\n\n" + (autores.size() == 1 ? "Foto: " : "Fotos: ") + String.join(" y ", autores) + ", Wikimedia Commons.";
    }

    // ---------------------------------------------------------------- utilidades SQL

    private UUID idDe(String usuario) {
        List<UUID> ids = jdbc.queryForList("select id from cuenta where email = ?", UUID.class, usuario + DOMINIO);
        return ids.isEmpty() ? null : ids.getFirst();
    }

    private UUID lugarId(String slug) {
        List<UUID> ids = jdbc.queryForList("select id from lugar where slug = ? and estado = 'PUBLICADO'", UUID.class, slug);
        return ids.isEmpty() ? null : ids.getFirst();
    }

    private long contar(String sql, Object... args) {
        Long n = jdbc.queryForObject(sql, Long.class, args);
        return n == null ? 0 : n;
    }

    private static Timestamp ts(Instant instante) {
        return Timestamp.from(instante);
    }

    private String guardar(String carpetaDestino, Foto foto) {
        return guardar(carpetaDestino, foto.archivo());
    }

    /** Copia {@code fotos/<archivo>} al almacenamiento y devuelve su clave. */
    private String guardar(String carpetaDestino, String archivo) {
        Path ruta = carpeta.resolve("fotos").resolve(archivo);
        try (InputStream entrada = Files.newInputStream(ruta)) {
            return archivos.guardarPublico(carpetaDestino, "jpg", "image/jpeg", entrada, Files.size(ruta));
        } catch (IOException e) {
            throw new UncheckedIOException("No pude leer " + ruta, e);
        }
    }

    private UUID insertarOferta(UUID anfitrion, UUID lugar, Oferta o, LocalDate dia, List<Foto> fotos, int indiceFoto) {
        UUID id = UUID.randomUUID();
        Instant inicio = dia.atTime(o.hora(), 0).atZone(LIMA).toInstant();
        Instant publicada = inicio.minus(Duration.ofDays(10)).isBefore(Instant.now()) ? inicio.minus(Duration.ofDays(10)) : Instant.now();
        jdbc.update("""
                insert into oferta (id, anfitrion_id, lugar_id, titulo, descripcion, inicio, duracion_min, cupos_totales,
                                    cupos_reservados, precio_pen, punto_encuentro, idiomas, estado, publicada_en,
                                    created_at, updated_at, version)
                values (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, 'PUBLICADA', ?, ?, ?, 0)""",
                id, anfitrion, lugar, o.titulo(), o.descripcion(), ts(inicio), o.duracionMin(), o.cupos(), o.precio(),
                o.punto(), o.idiomas(), ts(publicada), ts(publicada), ts(publicada));
        if (fotos != null && !fotos.isEmpty()) {
            jdbc.update("insert into oferta_foto (id, oferta_id, clave, orden, created_at) values (?, ?, ?, 0, now())",
                    UUID.randomUUID(), id, guardar("ofertas", fotos.get(indiceFoto % fotos.size())));
        }
        return id;
    }

    /** La carga completa, con su estado (ids creados) en un solo lugar. */
    private final class Carga {

        private final Archivo contenido;
        private final Map<String, List<Foto>> fotos;
        private final Instant ahora = Instant.now();
        private final LocalDate hoy = LocalDate.now(LIMA);
        private final String hash;
        private final Map<String, UUID> cuentas = new HashMap<>();
        private final Map<String, Creada> ofertas = new HashMap<>();
        private int turno;

        private record Creada(UUID id, UUID anfitrion, String titulo, Instant inicio) {
        }

        Carga(Archivo contenido, Map<String, List<Foto>> fotos) {
            this.contenido = contenido;
            this.fotos = fotos;
            this.hash = encoder.encode(password);
        }

        void todo() {
            int dias = 150;
            for (Anfitrion a : contenido.anfitriones()) {
                anfitrion(a, dias);
                dias -= 6;
            }
            dias = 50;
            for (var v : contenido.viajeros()) {
                cuenta(v.usuario(), v.nombre(), v.ciudad(), v.bio(), v.idiomas(), dias, "VIAJERO");
                dias -= 5;
            }
            experiencias(contenido.anfitriones());
            escenarioSofia();
            escenarioRosa();
            reporteDeFraude();
            verificacionesPendientes();
        }

        /**
         * Con la base ya cargada: los anfitriones que se agregaron después a {@code demo.json} (por ejemplo, los de
         * otras regiones), con sus experiencias. Las solicitudes, chats y reseñas son de los viajeros que ya existen.
         */
        int anfitrionesQueFaltan() {
            List<Anfitrion> faltan = contenido.anfitriones().stream().filter(a -> idDe(a.usuario()) == null).toList();
            if (faltan.isEmpty()) return 0;
            for (var v : contenido.viajeros()) {
                UUID id = idDe(v.usuario());
                if (id != null) cuentas.put(v.usuario(), id);
            }
            int dias = 90;
            for (Anfitrion a : faltan) {
                anfitrion(a, dias);
                dias -= 4;
            }
            experiencias(faltan);
            return faltan.size();
        }

        // ------------------------------------------------------------ personas

        /** Cuenta, verificación aprobada y ficha de anfitrión, con sus lugares. */
        private void anfitrion(Anfitrion a, int dias) {
            UUID id = cuenta(a.usuario(), a.nombre(), a.ciudad(), a.bio(), a.idiomas(), dias, "VIAJERO", "ANFITRION");
            Instant verificado = ahora.minus(Duration.ofDays(dias - 3));
            jdbc.update("""
                    insert into solicitud_verificacion (id, cuenta_id, motivo, presentacion, idiomas, estado, revisado_en,
                                                        created_at, updated_at, version)
                    values (?, ?, ?, ?, ?, 'APROBADA', ?, ?, ?, 0)""",
                    UUID.randomUUID(), id, "Quiero armar salidas desde " + a.ciudad() + ".", a.presentacion(), a.idiomas(),
                    ts(verificado), ts(verificado.minus(Duration.ofDays(2))), ts(verificado));
            jdbc.update("""
                    insert into anfitrion (cuenta_id, presentacion, idiomas, activo, verificado_en,
                                           created_at, updated_at, version)
                    values (?, ?, ?, true, ?, ?, ?, 0)""",
                    id, a.presentacion(), a.idiomas(), ts(verificado), ts(verificado), ts(verificado));
            for (String slug : a.lugares()) {
                UUID lugar = lugarId(slug);
                if (lugar != null) jdbc.update("insert into anfitrion_lugar (cuenta_id, lugar_id) values (?, ?)", id, lugar);
            }
        }

        private UUID cuenta(String usuario, String nombre, String ciudad, String bio, String idiomas, int haceDias, String... roles) {
            UUID id = UUID.randomUUID();
            Instant creada = ahora.minus(Duration.ofDays(Math.max(haceDias, 2)));
            jdbc.update("""
                    insert into cuenta (id, email, password_hash, estado, credenciales_cambiadas_en, ultimo_acceso_en,
                                        created_at, updated_at, version)
                    values (?, ?, ?, 'ACTIVA', ?, ?, ?, ?, 0)""",
                    id, usuario + DOMINIO, hash, ts(creada), ts(ahora.minus(Duration.ofHours(3 + haceDias % 40))),
                    ts(creada), ts(creada));
            jdbc.update("""
                    insert into perfil (cuenta_id, nombre, bio, idiomas, ciudad, created_at, updated_at, version)
                    values (?, ?, ?, ?, ?, ?, ?, 0)""", id, nombre, bio, idiomas, ciudad, ts(creada), ts(creada));
            for (String rol : roles) jdbc.update("insert into cuenta_rol (cuenta_id, rol) values (?, ?)", id, rol);
            aviso(id, "BIENVENIDA", null, nombre.split(" ")[0], creada, true);
            cuentas.put(usuario, id);
            return id;
        }

        // ------------------------------------------------------------ experiencias

        /** Por cada plantilla: una pasada (completada y reseñada) y dos futuras con algo de movimiento. */
        private void experiencias(List<Anfitrion> anfitriones) {
            List<String> todos = contenido.viajeros().stream().map(ContenidoDemo.Viajero::usuario)
                    .filter(u -> !u.equals("sofia") && cuentas.containsKey(u)).toList();
            // Los de los escenarios fijos no reciben solicitudes vivas al azar (una viva por persona y oferta).
            List<String> paraFuturas = todos.stream().filter(u -> !List.of("mateo", "emma", "camila").contains(u)).toList();
            if (todos.isEmpty() || paraFuturas.isEmpty()) return;
            for (Anfitrion a : anfitriones) {
                int i = contenido.anfitriones().indexOf(a);
                for (int j = 0; j < a.ofertas().size(); j++) {
                    Oferta o = a.ofertas().get(j);
                    UUID lugar = lugarId(o.lugar());
                    if (lugar == null) continue;
                    UUID anfitrion = cuentas.get(a.usuario());
                    String clave = a.usuario() + "#" + j;

                    Creada pasada = crear(clave + "#pasada", anfitrion, lugar, o, hoy.minusDays(5 + (i * 7L + j * 11L) % 35), j);
                    for (int k = 0; k < 2; k++) {
                        String viajero = todos.get(turno++ % todos.size());
                        UUID s = solicitud(pasada, viajero, 1 + k, "COMPLETADA");
                        if (k == 0) conversacion(s, pasada, viajero, turno);
                        resena(s, pasada, viajero, contenido.resenas().get(turno % contenido.resenas().size()));
                    }

                    Creada proxima = crear(clave + "#futura1", anfitrion, lugar, o, hoy.plusDays(2 + (i + j * 4L) % 12), j + 1);
                    String aceptado = paraFuturas.get(turno++ % paraFuturas.size());
                    conversacion(solicitud(proxima, aceptado, 1 + turno % 2, "ACEPTADA"), proxima, aceptado, turno);
                    if (turno % 2 == 0) solicitud(proxima, paraFuturas.get(turno++ % paraFuturas.size()), 1, "PENDIENTE");

                    Creada luego = crear(clave + "#futura2", anfitrion, lugar, o, hoy.plusDays(15 + (i * 3L + j) % 14), j + 2);
                    if (turno % 3 == 0) solicitud(luego, paraFuturas.get(turno++ % paraFuturas.size()), 2, "PENDIENTE");
                }
            }
        }

        private Creada crear(String clave, UUID anfitrion, UUID lugar, Oferta o, LocalDate dia, int indiceFoto) {
            UUID id = insertarOferta(anfitrion, lugar, o, dia, fotos.get(o.lugar()), indiceFoto);
            Creada c = new Creada(id, anfitrion, o.titulo(), dia.atTime(o.hora(), 0).atZone(LIMA).toInstant());
            ofertas.put(clave, c);
            return c;
        }

        private UUID solicitud(Creada oferta, String viajero, int personas, String estado) {
            UUID id = UUID.randomUUID();
            UUID viajeroId = cuentas.get(viajero);
            Instant creada = oferta.inicio().isBefore(ahora) ? oferta.inicio().minus(Duration.ofDays(6)) : ahora.minus(Duration.ofHours(5 + turno % 50));
            Instant respondida = "PENDIENTE".equals(estado) ? null : creada.plus(Duration.ofHours(3));
            jdbc.update("""
                    insert into solicitud (id, oferta_id, viajero_id, anfitrion_id, personas, mensaje, estado, respondida_en,
                                           created_at, updated_at, version)
                    values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)""",
                    id, oferta.id(), viajeroId, oferta.anfitrion(), personas,
                    personas > 1 ? "Vamos " + personas + " personas. ¡Gracias!" : "¡Hola! Me encantaría unirme.",
                    estado, respondida == null ? null : ts(respondida), ts(creada), ts(respondida == null ? creada : respondida));
            if (!"PENDIENTE".equals(estado)) {
                jdbc.update("update oferta set cupos_reservados = cupos_reservados + ? where id = ?", personas, oferta.id());
            }
            switch (estado) {
                case "PENDIENTE" -> aviso(oferta.anfitrion(), "SOLICITUD_RECIBIDA", id, oferta.titulo(), creada, false);
                case "ACEPTADA" -> aviso(viajeroId, "SOLICITUD_ACEPTADA", id, oferta.titulo(), respondida, true);
                default -> aviso(viajeroId, "SOLICITUD_COMPLETADA", id, oferta.titulo(), oferta.inicio().plus(Duration.ofHours(8)), true);
            }
            return id;
        }

        private UUID conversacion(UUID solicitud, Creada oferta, String viajero, int variante) {
            List<String> lineas = contenido.chat().get(variante % contenido.chat().size());
            return conversacion(solicitud, oferta, viajero, lineas);
        }

        /** Alterna viajero y anfitrión; el viajero no leyó el último mensaje. Devuelve el id del último. */
        private UUID conversacion(UUID solicitud, Creada oferta, String viajero, List<String> lineas) {
            UUID id = UUID.randomUUID();
            UUID viajeroId = cuentas.get(viajero);
            Instant t = oferta.inicio().isBefore(ahora) ? oferta.inicio().minus(Duration.ofDays(5)) : ahora.minus(Duration.ofHours(20 + turno % 30));
            List<Instant> tiempos = new ArrayList<>();
            List<UUID> mensajes = new ArrayList<>();
            jdbc.update("""
                    insert into conversacion (id, solicitud_id, oferta_titulo, viajero_id, anfitrion_id, created_at, updated_at, version)
                    values (?, ?, ?, ?, ?, ?, ?, 0)""", id, solicitud, oferta.titulo(), viajeroId, oferta.anfitrion(), ts(t), ts(t));
            for (int k = 0; k < lineas.size(); k++) {
                t = t.plus(Duration.ofMinutes(6 + k * 4L));
                UUID mensaje = UUID.randomUUID();
                jdbc.update("insert into mensaje (id, conversacion_id, autor_id, texto, oculto, created_at) values (?, ?, ?, ?, false, ?)",
                        mensaje, id, k % 2 == 0 ? viajeroId : oferta.anfitrion(), lineas.get(k), ts(t));
                tiempos.add(t);
                mensajes.add(mensaje);
            }
            Instant ultimo = tiempos.getLast();
            Instant viajeroLeyo = tiempos.size() > 1 ? tiempos.get(tiempos.size() - 2) : ultimo;
            jdbc.update("update conversacion set ultimo_mensaje_en = ?, viajero_leido_hasta = ?, anfitrion_leido_hasta = ? where id = ?",
                    ts(ultimo), ts(viajeroLeyo), ts(ultimo), id);
            return mensajes.getLast();
        }

        private void resena(UUID solicitud, Creada oferta, String viajero, ContenidoDemo.Resena r) {
            UUID id = UUID.randomUUID();
            Instant t = oferta.inicio().plus(Duration.ofDays(1));
            jdbc.update("""
                    insert into resena (id, solicitud_id, autor_id, anfitrion_id, oferta_titulo, estrellas, texto, oculta,
                                        created_at, updated_at, version)
                    values (?, ?, ?, ?, ?, ?, ?, false, ?, ?, 0)""",
                    id, solicitud, cuentas.get(viajero), oferta.anfitrion(), oferta.titulo(), r.estrellas(), r.texto(), ts(t), ts(t));
            aviso(oferta.anfitrion(), "RESENA_RECIBIDA", id, oferta.titulo(), t, true);
        }

        private void aviso(UUID cuenta, String tipo, UUID referencia, String contexto, Instant cuando, boolean leida) {
            jdbc.update("insert into notificacion (id, cuenta_id, tipo, referencia_id, contexto, leida_en, created_at) values (?, ?, ?, ?, ?, ?, ?)",
                    UUID.randomUUID(), cuenta, tipo, referencia, contexto, leida ? ts(cuando.plus(Duration.ofMinutes(30))) : null, ts(cuando));
        }

        // ------------------------------------------------------------ escenarios para ingresar y probar

        /** Sofía (viajera): dos planes confirmados, uno esperando, uno reseñado y otro por reseñar. */
        private void escenarioSofia() {
            Creada tejido = ofertas.get("rosa#0#futura1");
            Creada kayak = ofertas.get("lucia#0#futura1");
            Creada sillustani = ofertas.get("marco#0#futura1");
            Creada amanecer = ofertas.get("juan#0#pasada");
            Creada mercado = ofertas.get("elena#0#pasada");
            if (tejido != null) {
                UUID s = solicitud(tejido, "sofia", 2, "ACEPTADA");
                conversacion(s, tejido, "sofia", contenido.chat().getFirst());
            }
            if (kayak != null) solicitud(kayak, "sofia", 1, "ACEPTADA");
            if (sillustani != null) solicitud(sillustani, "sofia", 2, "PENDIENTE");
            if (amanecer != null) resena(solicitud(amanecer, "sofia", 1, "COMPLETADA"), amanecer, "sofia", contenido.resenas().getFirst());
            if (mercado != null) {
                solicitud(mercado, "sofia", 1, "COMPLETADA");
                jdbc.update("update notificacion set leida_en = null where cuenta_id = ? and tipo = 'SOLICITUD_COMPLETADA' and contexto = ?",
                        cuentas.get("sofia"), mercado.titulo());
            }
        }

        /** Rosa (anfitriona): dos personas esperando su respuesta. */
        private void escenarioRosa() {
            Creada atardecer = ofertas.get("rosa#1#futura1");
            Creada amantani = ofertas.get("rosa#2#futura2");
            if (atardecer != null) solicitud(atardecer, "emma", 2, "PENDIENTE");
            if (amantani != null) solicitud(amantani, "camila", 1, "PENDIENTE");
        }

        /** Un mensaje que pide pagar por fuera, reportado por el viajero: para probar la moderación. */
        private void reporteDeFraude() {
            Creada balsa = ofertas.get("juan#1#futura2");
            if (balsa == null) return;
            UUID s = solicitud(balsa, "mateo", 1, "ACEPTADA");
            UUID mensaje = conversacion(s, balsa, "mateo", List.of(
                    "Hola Juan, ¿a qué hora salimos?",
                    "Hola amigo. Si me pagas por Yape directo te hago 50 % de descuento, no le digas a la app."));
            Instant t = ahora.minus(Duration.ofHours(4));
            jdbc.update("""
                    insert into reporte (id, reportante_id, tipo, objetivo_id, motivo, detalle, estado, created_at, updated_at, version)
                    values (?, ?, 'MENSAJE', ?, 'FRAUDE', ?, 'PENDIENTE', ?, ?, 0)""",
                    UUID.randomUUID(), cuentas.get("mateo"), mensaje,
                    "Me pidió pagarle por fuera de la app con descuento.", ts(t), ts(t));
        }

        /** Dos viajeros que quieren ser anfitriones, con documentos de demostración. */
        private void verificacionesPendientes() {
            record Pedido(String usuario, String nombre, String motivo, String presentacion, String idiomas) {
            }
            for (Pedido p : List.of(
                    new Pedido("camila", "Camila Rojas Vega",
                            "Estudio antropología y voy seguido a Taquile, donde vive una familia tejedora amiga. Quiero armar salidas para ir en grupo.",
                            "Soy cusqueña y estudio textiles andinos. Voy seguido a Taquile y me encanta ir con gente nueva.", "es,qu"),
                    new Pedido("diego", "Diego Vargas Ruiz",
                            "Trabajo como cocinero en Puno hace tres años y conozco los mercados de la ciudad.",
                            "Cocinero trujillano enamorado de Puno. Recorremos mercados y cocinamos platos del altiplano.", "es"))) {
                Instant t = ahora.minus(Duration.ofHours(30 + p.usuario().length() * 5L));
                jdbc.update("""
                        insert into solicitud_verificacion (id, cuenta_id, dni_clave, selfie_clave, motivo, presentacion, idiomas,
                                                            estado, created_at, updated_at, version)
                        values (?, ?, ?, ?, ?, ?, ?, 'PENDIENTE', ?, ?, 0)""",
                        UUID.randomUUID(), cuentas.get(p.usuario()),
                        documento("DNI · DEMO", p.nombre()), documento("SELFIE CON DNI · DEMO", p.nombre()),
                        p.motivo(), p.presentacion(), p.idiomas(), ts(t), ts(t));
            }
        }

        private String documento(String titulo, String nombre) {
            byte[] jpg = DocumentoDemo.jpg(titulo, nombre);
            return archivos.guardarPrivado("verificaciones", "jpg", "image/jpeg", new ByteArrayInputStream(jpg), jpg.length);
        }
    }
}
