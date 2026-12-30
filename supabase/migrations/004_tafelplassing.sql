-- Tafelplassing vir die aandonthaal (net admin). Mates is in sentimeter; x en y is die middelpunt.
create table public.seating_items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('rond', 'lank', 'vierkant', 'hooftafel', 'voorwerp')),
  name text not null default '',
  seats int not null default 0 check (seats between 0 and 60),
  ends boolean not null default true,      -- lang tafel: stoele aan die koppe
  is_kids boolean not null default false,  -- kindertafel
  x int not null default 0,
  y int not null default 0,
  w int check (w > 0),                     -- leeg = outomaties volgens aantal stoele
  h int check (h > 0),
  rotation int not null default 0,
  created_at timestamptz not null default now()
);

-- Een ry per persoon. Vir 'n gas is id = guest_id; label is vir mense wat nie op die gastelys is nie
-- (bv. die bruidspaar of fotograaf). Babas het 'n tafel maar geen stoel nie (seat is leeg).
create table public.seat_assignments (
  id uuid primary key,
  guest_id uuid unique references public.guests(id) on delete cascade,
  label text,
  item_id uuid references public.seating_items(id) on delete set null,
  seat int check (seat >= 0),
  check ((guest_id is null) <> (label is null)),
  -- deferrable sodat twee gaste in een opdrag plekke kan ruil
  constraint een_mens_per_stoel unique (item_id, seat) deferrable initially immediate
);

alter table public.settings add column if not exists seating_room jsonb not null default '{"w": 2000, "h": 1500}'::jsonb;

alter table public.seating_items enable row level security;
alter table public.seat_assignments enable row level security;
create policy "admin alles tafels" on public.seating_items for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin alles sitplekke" on public.seat_assignments for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.seating_items, public.seat_assignments from anon;
grant select, insert, update, delete on public.seating_items, public.seat_assignments to authenticated;
