-- ============================================================================
--  Planazo — Deck materializado (room_items)
--
--  En vez de que cada cliente pida el mazo por su cuenta (orden potencialmente
--  distinto), el servidor lo CONGELA una vez al arrancar la sala y lo escribe
--  en `room_items`. Todos swipean sobre el mismo snapshot.
--
--  Habilita: (1) que todos vean exactamente lo mismo, (2) módulos con
--  disponibilidad en tiempo real (restaurantes/eventos), (3) el punto donde
--  después la IA curará el orden.
--
--  Correr en: Supabase Dashboard -> SQL Editor -> New query -> Run.
-- ============================================================================

-- Nuevo estado intermedio: mientras el servidor construye el mazo.
alter table public.rooms drop constraint if exists rooms_status_check;
alter table public.rooms
  add constraint rooms_status_check
  check (status in ('lobby', 'deck_building', 'swiping', 'finished'));

-- ── Tabla del deck materializado ─────────────────────────────────────────────
create table if not exists public.room_items (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references public.rooms (id) on delete cascade,
  item_id     text not null,               -- id genérico ("tmdb:603")
  position    int  not null,               -- orden congelado del mazo
  payload     jsonb not null,              -- SwipeItem serializado
  created_at  timestamptz not null default now(),
  unique (room_id, item_id)
);

comment on table public.room_items is 'Deck materializado de una sala: todos swipean el mismo snapshot.';
create index if not exists room_items_room_pos_idx on public.room_items (room_id, position);

-- ── RLS ──────────────────────────────────────────────────────────────────────
alter table public.room_items enable row level security;

-- Leer: solo miembros de la sala.
drop policy if exists "room_items_select_member" on public.room_items;
create policy "room_items_select_member"
  on public.room_items for select
  to authenticated
  using (public.is_room_member(room_id));

-- Escribir: solo el anfitrión de la sala (la ruta de servidor usa su sesión).
drop policy if exists "room_items_insert_host" on public.room_items;
create policy "room_items_insert_host"
  on public.room_items for insert
  to authenticated
  with check (
    exists (
      select 1 from public.rooms r
       where r.id = room_id and r.host_id = auth.uid()
    )
  );
