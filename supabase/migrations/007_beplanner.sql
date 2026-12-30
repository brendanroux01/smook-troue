-- Beplanner vir die bruidspaar (net admin). Een tabel vir al die lyste; velde wat net een lys gebruik, is in data.
create table public.planner_items (
  id uuid primary key default gen_random_uuid(),
  list text not null check (list in ('taak', 'verskaffer', 'dekor', 'paklys', 'draaiboek', 'spyskaart', 'drank', 'geskenk', 'nota')),
  section text not null default '',
  title text not null default '',
  done boolean not null default false,
  position float8 not null default 0,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index planner_items_list_idx on public.planner_items (list, position);

alter table public.planner_items enable row level security;
create policy "admin alles beplanner" on public.planner_items for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.planner_items from anon;
grant select, insert, update, delete on public.planner_items to authenticated;
-- Die beginlyste kom uit src/lib/plannerSeed.js: die admin vul die leë tabel die eerste keer dat dit oopgemaak word.
