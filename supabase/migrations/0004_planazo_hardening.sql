-- ============================================================================
--  Planazo — Endurecimiento del Core
--
--  1) RLS por MEMBRESÍA: solo los miembros de una sala pueden leer sus
--     miembros/swipes/matches. Cierra la fuga de datos del modelo permisivo
--     anterior (using(true)), donde cualquier anónimo podía leer TODO.
--     `rooms` sigue siendo legible por código (necesario para unirse).
--
--  2) MATCH por QUÓRUM + ACTIVOS: el umbral deja de exigir a TODOS los
--     miembros. Por defecto (unanimous) exige a los ACTIVOS (los que ya
--     swipearon al menos una vez) → un miembro AFK ya no bloquea los matches.
--     Opcional: match_rule='quorum' con un `quorum` fijo.
--
--  Correr en: Supabase Dashboard -> SQL Editor -> New query -> Run.
-- ============================================================================

-- ── 1) Config de match en la sala ───────────────────────────────────────────
alter table public.rooms
  add column if not exists match_rule text not null default 'unanimous'
    check (match_rule in ('unanimous', 'quorum'));
alter table public.rooms
  add column if not exists quorum int;

-- ── 2) Helper de membresía (SECURITY DEFINER: evita recursión de RLS) ────────
create or replace function public.is_room_member(p_room_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
      from public.room_members m
     where m.room_id = p_room_id
       and m.user_id = auth.uid()
  );
$$;

-- ── 3) Trigger de match: quórum / unánime entre ACTIVOS ──────────────────────
create or replace function public.check_room_match()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_rule      text;
  v_quorum    int;
  v_likes     int;
  v_threshold int;
begin
  if not new.liked then
    return new;
  end if;

  select match_rule, quorum into v_rule, v_quorum
    from public.rooms where id = new.room_id;

  -- Cuántos usuarios distintos dieron like a ESTE item.
  select count(distinct user_id) into v_likes
    from public.swipes
   where room_id = new.room_id and item_id = new.item_id and liked = true;

  if v_rule = 'quorum' and v_quorum is not null and v_quorum > 0 then
    v_threshold := v_quorum;
  else
    -- Unánime entre ACTIVOS: usuarios que swipearon al menos una vez en la sala.
    select count(distinct user_id) into v_threshold
      from public.swipes where room_id = new.room_id;
    if v_threshold < 1 then
      v_threshold := 1;
    end if;
  end if;

  if v_likes >= v_threshold and v_likes >= 1 then
    insert into public.matches (room_id, item_id, likes, kind)
    values (
      new.room_id, new.item_id, v_likes,
      case when v_rule = 'quorum' then 'quorum' else 'unanimous' end
    )
    on conflict (room_id, item_id) do nothing;
  end if;

  return new;
end;
$$;

-- ── 4) RLS scoped por membresía ──────────────────────────────────────────────
-- rooms: se mantiene legible (unirse por código requiere leer la sala antes de
-- ser miembro). Solo expone code/module/config, no preferencias.

-- room_members: solo miembros de la sala.
drop policy if exists "members_select_auth"   on public.room_members;
drop policy if exists "members_select_member" on public.room_members;
create policy "members_select_member"
  on public.room_members for select
  to authenticated
  using (public.is_room_member(room_id));

-- swipes: leer solo si sos miembro; escribir solo tus swipes y si sos miembro.
drop policy if exists "swipes_select_auth"   on public.swipes;
drop policy if exists "swipes_select_member" on public.swipes;
create policy "swipes_select_member"
  on public.swipes for select
  to authenticated
  using (public.is_room_member(room_id));

drop policy if exists "swipes_insert_self" on public.swipes;
create policy "swipes_insert_self"
  on public.swipes for insert
  to authenticated
  with check (auth.uid() = user_id and public.is_room_member(room_id));

drop policy if exists "swipes_update_self" on public.swipes;
create policy "swipes_update_self"
  on public.swipes for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and public.is_room_member(room_id));

-- matches: leer solo si sos miembro (los inserta el trigger).
drop policy if exists "matches_select_auth"   on public.matches;
drop policy if exists "matches_select_member" on public.matches;
create policy "matches_select_member"
  on public.matches for select
  to authenticated
  using (public.is_room_member(room_id));
