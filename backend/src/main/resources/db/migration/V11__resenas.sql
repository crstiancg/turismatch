-- Reseñas del viajero al anfitrión, después de una experiencia completada.

create table resena (
    id             uuid primary key,
    -- Una reseña por solicitud completada.
    solicitud_id   uuid          not null unique references solicitud (id),
    autor_id       uuid          not null references cuenta (id),
    anfitrion_id   uuid          not null references cuenta (id),
    oferta_titulo  varchar(120)  not null,
    estrellas      smallint      not null check (estrellas between 1 and 5),
    texto          varchar(1000),
    oculta         boolean       not null default false,
    created_at     timestamptz   not null,
    updated_at     timestamptz   not null,
    version        bigint        not null default 0
);
create index ix_resena_anfitrion on resena (anfitrion_id, created_at desc) where not oculta;
create index ix_resena_autor on resena (autor_id, created_at desc);
