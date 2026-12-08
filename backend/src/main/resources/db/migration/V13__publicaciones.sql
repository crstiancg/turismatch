-- Publicaciones: las fotos que un anfitrión comparte en su perfil, como en Instagram
-- (sus grupos, avisos, el día a día del lugar). Ver la nota del módulo "publicaciones" en el vault.

create table publicacion (
    id            uuid primary key,
    anfitrion_id  uuid          not null references anfitrion (cuenta_id),
    -- Opcional, como el pie de foto de Instagram (mismo límite).
    texto         varchar(2200),
    -- Opcional: el lugar del catálogo donde se tomaron las fotos.
    lugar_id      uuid          references lugar (id),
    -- true cuando la moderación la oculta: deja de verse para todos, también para su autor.
    oculta        boolean       not null default false,
    created_at    timestamptz   not null,
    updated_at    timestamptz   not null,
    version       bigint        not null default 0
);
-- El perfil lista las publicaciones visibles de un anfitrión, de la más nueva a la más antigua.
create index ix_publicacion_anfitrion on publicacion (anfitrion_id, created_at desc, id desc) where not oculta;

create table publicacion_foto (
    id              uuid primary key,
    publicacion_id  uuid         not null references publicacion (id) on delete cascade,
    clave           varchar(200) not null,
    -- 0 = la portada que se ve en la rejilla del perfil.
    orden           integer      not null check (orden between 0 and 9),
    created_at      timestamptz  not null,
    constraint ux_publicacion_foto_orden unique (publicacion_id, orden)
);

insert into permiso (codigo, descripcion) values
    ('publicacion:crear', 'Compartir fotos en su perfil de anfitrión');
insert into rol_permiso (rol, permiso) values
    ('ANFITRION', 'publicacion:crear');
