-- ============================================================================
--  Planazo — Core genérico (agnóstico de contenido)
--
--  Transforma el esquema de Movie Matcher en el Core de Planazo:
--    · swipes/matches dejan de referenciar `movie_id int` y pasan a `item_id text`
--      (id namespaced por módulo, ej "tmdb:603").
--    · rooms gana `module`, `config` (jsonb) y `context` (jsonb): la config
--      específica del módulo ya no vive en columnas del Core.
--
--  Base FRESCA (solo datos de prueba): recreamos las tablas del matcher en
--  limpio. NO toca profiles.
--
--  Correr en: Supabase Dashboard -> SQL Editor -> New query -> Run.
-- ============================================================================

-- Descartamos las tablas viejas del matcher (datos de prueba, descartables).
drop table if exists public.matches       cascade;
drop table if exists public.swipes        cascade;
drop table if exists public.room_members  cascade;
drop table if exists public.rooms         cascade;

-- ============================================================================
--  ROOMS — sala genérica. `module` decide el contenido; `config` sus opciones.
-- ============================================================================
create table public.rooms (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique check (char_length(code) between 4 and 8),
  host_id     uuid not null references auth.users (id) on delete cascade,
  module      text not null default 'movies',        -- 'movies' | 'restaurants' | …
  status      text not null default 'lobby'
                check (status in ('lobby', 'swiping', 'finished')),
  config      jsonb not null default '{}'::jsonb,     -- opciones del módulo (género, región…)
  context     jsonb not null default '{}'::jsonb,     -- señales del grupo (mood) para la IA
  locale      text not null default 'es',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.rooms is 'Sala de Planazo, agnóstica de contenido; el módulo vive en `module`+`config`.';
create index if not exists rooms_code_idx on public.rooms (code);

-- ============================================================================
--  ROOM_MEMBERS — participantes (sin cambios respecto de Movie Matcher).
-- ============================================================================
create table public.room_members (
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
create index if not exists room_members_room_idx on public.room_members (room_id);

-- ============================================================================
--  SWIPES — decisión de un usuario sobre un ITEM genérico (item_id text).
-- ============================================================================
create table public.swipes (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references public.rooms (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  item_id     text not null,                          -- ej "tmdb:603"
  liked       boolean not null,
  created_at  timestamptz not null default now(),
  unique (room_id, user_id, item_id)
);
create index if not exists swipes_room_item_idx on public.swipes (room_id, item_id);
create index if not exists swipes_room_user_idx on public.swipes (room_id, user_id);

-- ============================================================================
--  MATCHES — item con acuerdo del grupo. `kind` = tipo de acuerdo.
-- ============================================================================
create table public.matches (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references public.rooms (id) on delete cascade,
  item_id     text not null,
  likes       int not null,
  kind        text not null default 'unanimous',
  created_at  timestamptz not null default now(),
  unique (room_id, item_id)
);
create index if not exists matches_room_idx on public.matches (room_id, created_at desc);

-- ============================================================================
--  TRIGGER de MATCH — igual que antes pero sobre item_id.
--  (El quórum configurable llega en el próximo PR; acá conservamos la
--   semántica actual: match cuando TODOS los miembros dieron like.)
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
  if not new.liked then
    return new;
  end if;

  select count(*) into v_members
    from public.room_members
   where room_id = new.room_id;

  select count(distinct user_id) into v_likes
    from public.swipes
   where room_id = new.room_id
     and item_id = new.item_id
     and liked = true;

  if v_members >= 1 and v_likes >= v_members then
    insert into public.matches (room_id, item_id, likes, kind)
    values (new.room_id, new.item_id, v_likes, 'unanimous')
    on conflict (room_id, item_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_swipe_check_match on public.swipes;
create trigger on_swipe_check_match
  after insert or update on public.swipes
  for each row execute function public.check_room_match();

drop trigger if exists set_rooms_updated_at on public.rooms;
create trigger set_rooms_updated_at
  before update on public.rooms
  for each row execute function public.handle_updated_at();

-- ============================================================================
--  RLS — se mantiene el modelo permisivo actual (using(true)) por ahora.
--  El scoping por membresía llega en el próximo PR (endurecimiento).
-- ============================================================================
alter table public.rooms         enable row level security;
alter table public.room_members  enable row level security;
alter table public.swipes        enable row level security;
alter table public.matches       enable row level security;

-- rooms
drop policy if exists "rooms_select_auth" on public.rooms;
create policy "rooms_select_auth" on public.rooms for select to authenticated using (true);
drop policy if exists "rooms_insert_host" on public.rooms;
create policy "rooms_insert_host" on public.rooms for insert to authenticated with check (auth.uid() = host_id);
drop policy if exists "rooms_update_host" on public.rooms;
create policy "rooms_update_host" on public.rooms for update to authenticated using (auth.uid() = host_id) with check (auth.uid() = host_id);
drop policy if exists "rooms_delete_host" on public.rooms;
create policy "rooms_delete_host" on public.rooms for delete to authenticated using (auth.uid() = host_id);

-- room_members
drop policy if exists "members_select_auth" on public.room_members;
create policy "members_select_auth" on public.room_members for select to authenticated using (true);
drop policy if exists "members_insert_self" on public.room_members;
create policy "members_insert_self" on public.room_members for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "members_update_self" on public.room_members;
create policy "members_update_self" on public.room_members for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "members_delete_self" on public.room_members;
create policy "members_delete_self" on public.room_members for delete to authenticated using (auth.uid() = user_id);

-- swipes
drop policy if exists "swipes_select_auth" on public.swipes;
create policy "swipes_select_auth" on public.swipes for select to authenticated using (true);
drop policy if exists "swipes_insert_self" on public.swipes;
create policy "swipes_insert_self" on public.swipes for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "swipes_update_self" on public.swipes;
create policy "swipes_update_self" on public.swipes for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- matches (solo lectura desde el cliente)
drop policy if exists "matches_select_auth" on public.matches;
create policy "matches_select_auth" on public.matches for select to authenticated using (true);

-- ============================================================================
--  Realtime
-- ============================================================================
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
end $$;

alter publication supabase_realtime add table public.rooms;
alter publication supabase_realtime add table public.room_members;
alter publication supabase_realtime add table public.swipes;
alter publication supabase_realtime add table public.matches;

alter table public.rooms        replica identity full;
alter table public.room_members replica identity full;
alter table public.swipes       replica identity full;
alter table public.matches      replica identity full;
