-- Categorías: lo que le gusta hacer a la gente (montaña, gastronomía, fiestas…). Las maneja el admin desde el panel
-- y conectan a las personas con las salidas: el viajero elige las suyas al registrarse, el anfitrión las de su perfil
-- y cada salida las suyas. El inicio "Para ti" ordena las salidas por coincidencias (ver ADR-0016).

create table categoria (
    -- Estable: es lo que guardan los demás módulos. Renombrar una categoría cambia `nombre`, nunca el código.
    codigo      varchar(40)  primary key,
    nombre      varchar(60)  not null,
    nombre_en   varchar(60)  not null,
    detalle     varchar(120),
    detalle_en  varchar(120),
    -- Uno de los colores de la marca (la ficha se pinta con él cuando no tiene foto).
    color       varchar(20)  not null
        check (color in ('CHICHA', 'VIOLETA', 'INTI', 'LAGO', 'SELVA', 'NARANJA', 'TURQUESA', 'MUSGO', 'ACENTO')),
    foto_clave  varchar(200),
    orden       integer      not null default 0,
    -- Escondida: ya no se ofrece al elegir, pero quien ya la tenía la conserva.
    activa      boolean      not null default true,
    created_at  timestamptz  not null,
    updated_at  timestamptz  not null,
    version     bigint       not null default 0
);
create index ix_categoria_activa_orden on categoria (activa, orden);

insert into categoria (codigo, nombre, nombre_en, detalle, detalle_en, color, orden, created_at, updated_at) values
    ('montana',     'Montaña y trekking',    'Mountains & trekking', 'Caminatas, lagunas y nevados',        'Hikes, lagoons and snowy peaks',       'LAGO',     10,  now(), now()),
    ('playa',       'Playa y mar',           'Beach & sea',          'Sol, olas y caletas',                 'Sun, waves and coves',                 'TURQUESA', 20,  now(), now()),
    ('gastronomia', 'Gastronomía',           'Food',                 'Picanterías, mercados y cocina local', 'Picanterías, markets and local food',  'NARANJA',  30,  now(), now()),
    ('cultura',     'Cultura e historia',    'Culture & history',    'Ruinas, museos y centros históricos', 'Ruins, museums and old towns',         'VIOLETA',  40,  now(), now()),
    ('fiestas',     'Fiestas y música',      'Festivals & music',    'Danzas, ferias y fiestas patronales', 'Dances, fairs and local festivals',    'ACENTO',   50,  now(), now()),
    ('naturaleza',  'Naturaleza y fauna',    'Nature & wildlife',    'Aves, lagos y reservas',              'Birds, lakes and reserves',            'SELVA',    60,  now(), now()),
    ('aventura',    'Aventura',              'Adventure',            'Sandboarding, canotaje, parapente',   'Sandboarding, rafting, paragliding',   'INTI',     70,  now(), now()),
    ('fotografia',  'Fotografía',            'Photography',          'Amaneceres, paisajes y retratos',     'Sunrises, landscapes and portraits',   'CHICHA',   80,  now(), now()),
    ('arte',        'Arte y artesanía',      'Arts & crafts',        'Textiles, cerámica y murales',        'Textiles, pottery and murals',         'VIOLETA',  90,  now(), now()),
    ('relax',       'Relax y bienestar',     'Relax & wellness',     'Aguas termales y días tranquilos',    'Hot springs and slow days',            'MUSGO',    100, now(), now()),
    ('deporte',     'Deporte',               'Sports',               'Bici, kayak, surf y fulbito',         'Cycling, kayak, surf and football',    'LAGO',     110, now(), now()),
    ('noche',       'Vida nocturna',         'Nightlife',            'Peñas, bares y música en vivo',       'Peñas, bars and live music',           'CHICHA',   120, now(), now()),
    ('comunidades', 'Pueblos y comunidades', 'Villages & communities', 'Vivir con familias locales',        'Staying with local families',          'NARANJA',  130, now(), now()),
    ('selva',       'Selva y ríos',          'Jungle & rivers',      'Canoa, lodges y fauna amazónica',     'Canoes, lodges and Amazon wildlife',   'SELVA',    140, now(), now());

insert into permiso (codigo, descripcion) values
    ('categoria:gestionar', 'Crear, editar y esconder las categorías de gustos');
insert into rol_permiso (rol, permiso) values ('ADMIN', 'categoria:gestionar');

-- ─── identidad: de dónde es y qué le gusta ───
-- region: departamento del Perú (slug, p. ej. 'arequipa'); pais: ISO 3166-1 alfa-2 ('PE' si es del Perú).
-- bienvenida_en: cuándo respondió las preguntas de bienvenida; null = aún no (el frontend se las muestra).
alter table perfil
    add column region        varchar(40),
    add column pais          char(2),
    add column bienvenida_en timestamptz;

create table perfil_interes (
    cuenta_id uuid        not null references perfil (cuenta_id) on delete cascade,
    categoria varchar(40) not null references categoria (codigo),
    primary key (cuenta_id, categoria)
);
create index ix_perfil_interes_categoria on perfil_interes (categoria);

-- ─── anfitriones: las especialidades en texto libre pasan a ser categorías ───
create table anfitrion_categoria (
    cuenta_id uuid        not null references anfitrion (cuenta_id) on delete cascade,
    categoria varchar(40) not null references categoria (codigo),
    primary key (cuenta_id, categoria)
);
create index ix_anfitrion_categoria_categoria on anfitrion_categoria (categoria);

alter table anfitrion drop column especialidades;

-- ─── ofertas: de qué va cada salida ───
create table oferta_categoria (
    oferta_id uuid        not null references oferta (id) on delete cascade,
    categoria varchar(40) not null references categoria (codigo),
    primary key (oferta_id, categoria)
);
create index ix_oferta_categoria_categoria on oferta_categoria (categoria);
