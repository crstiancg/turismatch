-- Módulo identidad: cuentas, perfiles, roles, permisos y tokens de sesión.

create table cuenta (
    id                        uuid primary key,
    email                     varchar(254) not null,      -- siempre en minúsculas (lo garantiza el código)
    password_hash             varchar(100) not null,
    estado                    varchar(20)  not null check (estado in ('ACTIVA', 'SUSPENDIDA')),
    motivo_suspension         varchar(300),
    intentos_fallidos         int          not null default 0,
    bloqueada_hasta           timestamptz,
    credenciales_cambiadas_en timestamptz  not null,      -- tokens emitidos antes de esto dejan de valer
    ultimo_acceso_en          timestamptz,
    created_at                timestamptz  not null,
    updated_at                timestamptz  not null,
    version                   bigint       not null
);
create unique index cuenta_email_uk on cuenta (email);

create table perfil (
    cuenta_id  uuid primary key references cuenta (id) on delete cascade,
    nombre     varchar(80)  not null,
    bio        varchar(500),
    foto_clave varchar(200),
    idiomas    varchar(60),
    ciudad     varchar(80),
    created_at timestamptz  not null,
    updated_at timestamptz  not null,
    version    bigint       not null
);
create index perfil_nombre_trgm_idx on perfil using gin (lower(nombre) gin_trgm_ops);

create table rol (
    codigo      varchar(30) primary key,
    descripcion varchar(200) not null
);

create table permiso (
    codigo      varchar(50) primary key,
    descripcion varchar(200) not null
);

create table rol_permiso (
    rol     varchar(30) not null references rol (codigo),
    permiso varchar(50) not null references permiso (codigo),
    primary key (rol, permiso)
);

create table cuenta_rol (
    cuenta_id uuid        not null references cuenta (id) on delete cascade,
    rol       varchar(30) not null references rol (codigo),
    primary key (cuenta_id, rol)
);
create index cuenta_rol_rol_idx on cuenta_rol (rol);

-- Refresh tokens: se guarda solo el hash. Cada uso rota el token dentro de la misma "familia";
-- si reaparece un token ya revocado fuera del margen de gracia, se revoca la familia entera.
create table token_refresco (
    id          uuid primary key,
    cuenta_id   uuid        not null references cuenta (id) on delete cascade,
    familia     uuid        not null,
    hash        varchar(64) not null unique,
    expira_en   timestamptz not null,
    revocado_en timestamptz,
    created_at  timestamptz not null
);
create index token_refresco_cuenta_idx on token_refresco (cuenta_id);
create index token_refresco_familia_idx on token_refresco (familia);

create table token_restablecer (
    id         uuid primary key,
    cuenta_id  uuid        not null references cuenta (id) on delete cascade,
    hash       varchar(64) not null unique,
    expira_en  timestamptz not null,
    usado_en   timestamptz,
    created_at timestamptz not null
);

-- ─── Roles y permisos (ver vault: Roles y permisos) ───
insert into rol (codigo, descripcion) values
    ('VIAJERO',   'Busca lugares, se une a ofertas, chatea y reseña'),
    ('ANFITRION', 'Persona local verificada que publica ofertas'),
    ('ADMIN',     'Equipo de turismomach: gestiona lugares, verificaciones, reportes y usuarios');

insert into permiso (codigo, descripcion) values
    ('lugar:gestionar',     'Crear, editar y publicar lugares'),
    ('oferta:publicar',     'Publicar y gestionar sus propias ofertas'),
    ('anfitrion:solicitar', 'Solicitar la verificación como anfitrión'),
    ('anfitrion:verificar', 'Aprobar o rechazar solicitudes de anfitrión'),
    ('solicitud:crear',     'Pedir unirse a una oferta'),
    ('solicitud:responder', 'Aceptar, rechazar y completar solicitudes de sus ofertas'),
    ('chat:usar',           'Conversar con viajeros o anfitriones'),
    ('resena:crear',        'Reseñar una experiencia completada'),
    ('reporte:crear',       'Reportar contenido o personas'),
    ('reporte:resolver',    'Atender reportes y moderar contenido'),
    ('usuario:gestionar',   'Suspender cuentas y asignar roles');

insert into rol_permiso (rol, permiso) values
    ('VIAJERO', 'anfitrion:solicitar'), ('VIAJERO', 'solicitud:crear'), ('VIAJERO', 'chat:usar'),
    ('VIAJERO', 'resena:crear'), ('VIAJERO', 'reporte:crear'),
    ('ANFITRION', 'oferta:publicar'), ('ANFITRION', 'solicitud:responder'), ('ANFITRION', 'chat:usar'),
    ('ANFITRION', 'reporte:crear'),
    ('ADMIN', 'lugar:gestionar'), ('ADMIN', 'anfitrion:verificar'), ('ADMIN', 'reporte:resolver'),
    ('ADMIN', 'usuario:gestionar');
