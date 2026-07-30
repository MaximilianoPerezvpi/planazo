-- ============================================================================
--  Movie Matcher — Esquema
--  Salas, miembros, swipes y matches para decidir peli en grupo, en tiempo real.
--
--  Ejecutá este archivo en: Supabase Dashboard -> SQL Editor -> New query
--  (o con la CLI: supabase db push)
--
--  Requisitos en el Dashboard de Supabase:
--    1) Authentication -> Providers -> Anonymous  ->  ENABLE
--       (los amigos entran con un apodo, sin registro).
--    2) Este archivo ya habilita Realtime sobre las tablas necesarias.
-- ============================================================================

create extension if not exists "pgcrypto";  -- gen_random_uuid()

-- La función handle_updated_at() ya existe (migración 0001). Si corrés esto
-- solo, descomentá el bloque de abajo.
-- create or replace function public.handle_updated_at() ...

-- ============================================================================
--  TABLA: rooms
--  Una sala = una sesión para decidir qué mirar. Se comparte por `code`.
-- ============================================================================
create table if not exists public.rooms (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique check (char_length(code) between 4 and 8),
  host_id        uuid not null references auth.users (id) on delete cascade,
  status         text not null default 'lobby'
                   check (status in ('lobby', 'swiping', 'finished')),
  -- Configuración del "mazo" de películas (para que todos vean lo mismo).
  media_type     text not null default 'movie' check (media_type in ('movie', 'tv')),
  genre_id       int,                      -- filtro opcional de género TMDB
  region         text not null default 'AR',  -- región para plataformas de streaming
  min_rating     numeric not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

comment on table public.rooms is 'Sala de Movie Matcher, compartida por código.';

create index if not exists rooms_code_idx on public.rooms (code);

-- ============================================================================
--  TABLA: room_members
--  Cada participante de una sala (identificado por su sesión anónima).
-- ============================================================================
create table if not exists public.room_members (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references public.rooms (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  nickname    text not null check (char_length(nickname) between 1 and 24),
  emoji       text not null default '🍿',
  is_host     boolean not null default false,
  last_seen   timestamptz not null default now(),
  joined_at   timestamptz not null default now(),
  unique (room_id, user_id)
);

comment on table public.room_members is 'Participantes de una sala.';

create index if not exists room_members_room_idx on public.room_members (room_id);

-- ============================================================================
--  TABLA: swipes
--  Un swipe = la decisión de un usuario sobre una película en una sala.
-- ============================================================================
create table if not exists public.swipes (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references public.rooms (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  movie_id    int not null,               -- id de TMDB
  liked       boolean not null,
  created_at  timestamptz not null default now(),
  unique (room_id, user_id, movie_id)
);

comment on table public.swipes is 'Decisión (like/pass) de un usuario sobre una peli en una sala.';

create index if not exists swipes_room_movie_idx on public.swipes (room_id, movie_id);
create index if not exists swipes_room_user_idx on public.swipes (room_id, user_id);

-- ============================================================================
--  TABLA: matches
--  Se crea cuando TODOS los miembros de la sala dieron like a la misma peli.
--  La inserta el trigger de abajo (no los clientes).
-- ============================================================================
create table if not exists public.matches (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references public.rooms (id) on delete cascade,
  movie_id    int not null,
  likes       int not null,               -- cuántos dieron like al matchear
  created_at  timestamptz not null default now(),
  unique (room_id, movie_id)
);

comment on table public.matches is 'Película con acuerdo unánime en una sala.';

create index if not exists matches_room_idx on public.matches (room_id, created_at desc);

-- ============================================================================
--  TRIGGER de MATCH
--  Después de cada like, comprueba si TODOS los miembros de la sala dieron
--  like a esa peli. Si es así, inserta el match (idempotente).
--  security definer: puede insertar en matches saltando RLS.
-- ============================================================================
create or replace function public.check_room_match()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_members int;
  v_likes   int;
begin
  -- Solo nos interesa cuando alguien dio LIKE.
  if not new.liked then
    return new;
  end if;

  select count(*) into v_members
    from public.room_members
   where room_id = new.room_id;

  select count(distinct user_id) into v_likes
    from public.swipes
   where room_id = new.room_id
     and movie_id = new.movie_id
     and liked = true;

  -- Match cuando TODOS los miembros presentes dieron like (y hay al menos 1).
  if v_members >= 1 and v_likes >= v_members then
    insert into public.matches (room_id, movie_id, likes)
    values (new.room_id, new.movie_id, v_likes)
    on conflict (room_id, movie_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_swipe_check_match on public.swipes;
create trigger on_swipe_check_match
  after insert or update on public.swipes
  for each row execute function public.check_room_match();

-- Mantener rooms.updated_at
drop trigger if exists set_rooms_updated_at on public.rooms;
create trigger set_rooms_updated_at
  before update on public.rooms
  for each row execute function public.handle_updated_at();

-- ============================================================================
--  RLS
--  App liviana y efímera entre amigos: cualquier usuario autenticado (incluidos
--  los anónimos) puede leer salas/miembros para poder unirse por código y ver
--  el estado en vivo. Las escrituras están acotadas a la propia identidad.
-- ============================================================================
alter table public.rooms         enable row level security;
alter table public.room_members  enable row level security;
alter table public.swipes        enable row level security;
alter table public.matches       enable row level security;

-- rooms -----------------------------------------------------------------------
drop policy if exists "rooms_select_auth" on public.rooms;
create policy "rooms_select_auth"
  on public.rooms for select
  to authenticated
  using (true);

drop policy if exists "rooms_insert_host" on public.rooms;
create policy "rooms_insert_host"
  on public.rooms for insert
  to authenticated
  with check (auth.uid() = host_id);

drop policy if exists "rooms_update_host" on public.rooms;
create policy "rooms_update_host"
  on public.rooms for update
  to authenticated
  using (auth.uid() = host_id)
  with check (auth.uid() = host_id);

drop policy if exists "rooms_delete_host" on public.rooms;
create policy "rooms_delete_host"
  on public.rooms for delete
  to authenticated
  using (auth.uid() = host_id);

-- room_members ----------------------------------------------------------------
drop policy if exists "members_select_auth" on public.room_members;
create policy "members_select_auth"
  on public.room_members for select
  to authenticated
  using (true);

drop policy if exists "members_insert_self" on public.room_members;
create policy "members_insert_self"
  on public.room_members for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "members_update_self" on public.room_members;
create policy "members_update_self"
  on public.room_members for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "members_delete_self" on public.room_members;
create policy "members_delete_self"
  on public.room_members for delete
  to authenticated
  using (auth.uid() = user_id);

-- swipes ----------------------------------------------------------------------
drop policy if exists "swipes_select_auth" on public.swipes;
create policy "swipes_select_auth"
  on public.swipes for select
  to authenticated
  using (true);

drop policy if exists "swipes_insert_self" on public.swipes;
create policy "swipes_insert_self"
  on public.swipes for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "swipes_update_self" on public.swipes;
create policy "swipes_update_self"
  on public.swipes for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- matches (solo lectura desde el cliente; los inserta el trigger) -------------
drop policy if exists "matches_select_auth" on public.matches;
create policy "matches_select_auth"
  on public.matches for select
  to authenticated
  using (true);

-- ============================================================================
--  Realtime
--  Habilitá la difusión de cambios para que la UI reaccione en vivo.
-- ============================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication where pubname = 'supabase_realtime'
  ) then
    create publication supabase_realtime;
  end if;
end $$;

alter publication supabase_realtime add table public.rooms;
alter publication supabase_realtime add table public.room_members;
alter publication supabase_realtime add table public.swipes;
alter publication supabase_realtime add table public.matches;

-- Para que los payloads de UPDATE/DELETE incluyan la fila completa.
alter table public.rooms        replica identity full;
alter table public.room_members replica identity full;
alter table public.swipes       replica identity full;
alter table public.matches      replica identity full;
