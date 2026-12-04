-- Configuración del profe por vista (normal, chicos, python). Ya está creada en la base.
-- hidden: {"parts":[4.5], "worlds":{"4":{"on":true,"free":true}}} (partes ocultas; por mundo: habilitado/oculto y «Sin progreso").
-- Las filas viejas tienen un array (solo partes ocultas): se leen igual, no hace falta migrar.
create table if not exists game_config(
  edition text primary key,
  hidden jsonb not null default '[]',
  updated_at timestamptz not null default now()
);
insert into game_config(edition) values ('normal'), ('chicos'), ('python') on conflict do nothing;
