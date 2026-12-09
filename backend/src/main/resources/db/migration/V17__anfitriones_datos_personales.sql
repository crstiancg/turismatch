-- Solicitud para ser anfitrión: datos personales (solo los ve el equipo) y las categorías de salidas que quiere armar.
-- Las solicitudes viejas no los tienen: las columnas aceptan null, pero el formulario las exige desde ahora.

alter table solicitud_verificacion
    add column nombres           varchar(80),
    add column apellidos         varchar(80),
    add column tipo_documento    varchar(10) check (tipo_documento in ('DNI', 'CE', 'PASAPORTE')),
    add column numero_documento  varchar(20),
    add column fecha_nacimiento  date,
    add column celular           varchar(20),
    -- Dónde vive: departamento del Perú (slug, como perfil.region) y su ciudad o distrito.
    add column region            varchar(40),
    add column ciudad            varchar(80);

-- Un mismo documento no puede verificar dos cuentas: se busca por tipo y número.
create index ix_solicitud_verificacion_documento on solicitud_verificacion (tipo_documento, numero_documento);

create table solicitud_verificacion_categoria (
    solicitud_id  uuid        not null references solicitud_verificacion (id) on delete cascade,
    categoria     varchar(40) not null references categoria (codigo),
    primary key (solicitud_id, categoria)
);
