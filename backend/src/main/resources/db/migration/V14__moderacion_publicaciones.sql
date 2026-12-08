-- Las publicaciones de los anfitriones también se pueden reportar (tipo PUBLICACION).
-- El check original se declaró en la columna (V12), así que PostgreSQL lo llamó reporte_tipo_check.

alter table reporte drop constraint reporte_tipo_check;
alter table reporte add constraint reporte_tipo_check
    check (tipo in ('USUARIO', 'OFERTA', 'RESENA', 'MENSAJE', 'PUBLICACION'));
