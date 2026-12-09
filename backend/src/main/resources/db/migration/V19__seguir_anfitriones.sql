-- Dónde vive cada anfitrión (slug del departamento), para mostrar primero a los de tu zona.
-- Se llena con la región de su solicitud aprobada (V17) o, si no tiene, con la de su perfil (bienvenida).
alter table anfitrion add column region varchar(40);

update anfitrion a
set region = s.region
from (select distinct on (cuenta_id) cuenta_id, region
      from solicitud_verificacion
      where estado = 'APROBADA' and region is not null
      order by cuenta_id, revisado_en desc nulls last) s
where s.cuenta_id = a.cuenta_id;

update anfitrion a
set region = p.region
from perfil p
where p.cuenta_id = a.cuenta_id and a.region is null and p.region is not null;

create index ix_anfitrion_region on anfitrion (region) where activo;

-- Quién sigue a qué anfitrión. Seguir es de cualquier cuenta (no hace falta permiso aparte).
create table anfitrion_seguidor (
    anfitrion_id uuid        not null references anfitrion (cuenta_id) on delete cascade,
    seguidor_id  uuid        not null references cuenta (id) on delete cascade,
    created_at   timestamptz not null default now(),
    primary key (anfitrion_id, seguidor_id),
    check (anfitrion_id <> seguidor_id)
);
-- "¿A quiénes sigo?" (el inicio lo pregunta en cada página).
create index ix_anfitrion_seguidor_seguidor on anfitrion_seguidor (seguidor_id);
