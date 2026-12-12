-- Smook Troue: gaste, RSVP, foto's, instellings
create extension if not exists pgcrypto with schema extensions;

-- Admins (net Tharina en Jeroen) volgens e-posadres
create table public.admins (
  email text primary key check (email = lower(email))
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admins a
    where a.email = lower(coalesce((select auth.jwt()) ->> 'email', ''))
  );
$$;

create policy "admins lees self" on public.admins for select to authenticated using (public.is_admin());

-- Instellings (een ry)
create table public.settings (
  id int primary key default 1 check (id = 1),
  rsvp_deadline date not null default '2027-01-15',
  photo_upload_opens_at timestamptz not null default '2027-02-06 00:00:00+02',
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (1);
alter table public.settings enable row level security;
create policy "almal lees instellings" on public.settings for select to anon, authenticated using (true);
create policy "admin wysig instellings" on public.settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Uitnodigings (een per gesin/paartjie)
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code)),
  household text not null,
  invited_church boolean not null default true,
  invited_reception boolean not null default true,
  contact_phone text,
  message text,
  responded_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.invitations enable row level security;
create policy "admin alles uitnodigings" on public.invitations for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Gaste (persone per uitnodiging)
create table public.guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  full_name text not null,
  position int not null default 0,
  attending_church boolean,
  attending_reception boolean,
  dietary text,
  created_at timestamptz not null default now()
);
create index guests_invitation_idx on public.guests(invitation_id);
alter table public.guests enable row level security;
create policy "admin alles gaste" on public.guests for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Foto's deur gaste
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  uploader_name text,
  caption text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
alter table public.photos enable row level security;
create policy "almal sien goedgekeurde fotos" on public.photos for select to anon, authenticated using (status = 'approved' or public.is_admin());
create policy "admin wysig fotos" on public.photos for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin verwyder fotos" on public.photos for delete to authenticated using (public.is_admin());

-- ===== Funksies vir gaste (geen aanmelding nodig nie) =====

create or replace function public.photo_upload_open()
returns boolean language sql stable security definer set search_path = '' as $$
  select now() >= (select s.photo_upload_opens_at from public.settings s where s.id = 1);
$$;

create or replace function public.photo_is_approved(p_path text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.photos p where p.path = p_path and p.status = 'approved');
$$;

create or replace function public.get_invitation(p_code text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_inv public.invitations; v_deadline date;
begin
  select * into v_inv from public.invitations where code = upper(btrim(p_code));
  if not found then return null; end if;
  select rsvp_deadline into v_deadline from public.settings where id = 1;
  return jsonb_build_object(
    'code', v_inv.code,
    'household', v_inv.household,
    'invited_church', v_inv.invited_church,
    'invited_reception', v_inv.invited_reception,
    'contact_phone', v_inv.contact_phone,
    'message', v_inv.message,
    'responded_at', v_inv.responded_at,
    'rsvp_deadline', v_deadline,
    'guests', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id, 'full_name', g.full_name,
        'attending_church', g.attending_church,
        'attending_reception', g.attending_reception,
        'dietary', g.dietary) order by g.position, g.created_at)
      from public.guests g where g.invitation_id = v_inv.id), '[]'::jsonb)
  );
end;
$$;

create or replace function public.submit_rsvp(p_code text, p_guests jsonb, p_phone text, p_message text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_inv public.invitations; v_deadline date; g jsonb;
begin
  select * into v_inv from public.invitations where code = upper(btrim(p_code)) for update;
  if not found then raise exception 'Kode nie gevind nie' using errcode = 'P0002'; end if;
  select rsvp_deadline into v_deadline from public.settings where id = 1;
  if (now() at time zone 'Africa/Johannesburg')::date > v_deadline then
    raise exception 'Die RSVP-sperdatum het verstryk' using errcode = 'P0001';
  end if;
  if coalesce(btrim(p_phone), '') = '' then
    raise exception 'Kontaknommer word benodig' using errcode = 'P0001';
  end if;
  for g in select * from jsonb_array_elements(coalesce(p_guests, '[]'::jsonb)) loop
    update public.guests set
      attending_church = case when v_inv.invited_church then (g ->> 'attending_church')::boolean else false end,
      attending_reception = case when v_inv.invited_reception then (g ->> 'attending_reception')::boolean else false end,
      dietary = nullif(left(btrim(coalesce(g ->> 'dietary', '')), 500), '')
    where id = (g ->> 'id')::uuid and invitation_id = v_inv.id;
  end loop;
  update public.invitations set
    contact_phone = left(btrim(p_phone), 40),
    message = nullif(left(btrim(coalesce(p_message, '')), 2000), ''),
    responded_at = now(), updated_at = now()
  where id = v_inv.id;
  return public.get_invitation(v_inv.code);
end;
$$;

create or replace function public.register_photo(p_path text, p_name text, p_caption text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.photo_upload_open() then
    raise exception 'Foto-oplaai is nog nie oop nie' using errcode = 'P0001';
  end if;
  if p_path !~ '^gaste/[0-9a-f-]{36}\.(jpg|jpeg|png|webp|heic|heif)$' then
    raise exception 'Ongeldige pad' using errcode = 'P0001';
  end if;
  insert into public.photos (path, uploader_name, caption)
  values (p_path, nullif(left(btrim(coalesce(p_name, '')), 100), ''), nullif(left(btrim(coalesce(p_caption, '')), 300), ''));
end;
$$;

revoke execute on function public.get_invitation(text) from public;
revoke execute on function public.submit_rsvp(text, jsonb, text, text) from public;
revoke execute on function public.register_photo(text, text, text) from public;
grant execute on function public.get_invitation(text) to anon, authenticated;
grant execute on function public.submit_rsvp(text, jsonb, text, text) to anon, authenticated;
grant execute on function public.register_photo(text, text, text) to anon, authenticated;

-- ===== Storage vir foto's =====
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gaste-fotos', 'gaste-fotos', false, 20971520,
        array['image/jpeg','image/png','image/webp','image/heic','image/heif']);

create policy "gaste laai op wanneer oop" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'gaste-fotos' and (storage.foldername(name))[1] = 'gaste' and public.photo_upload_open());
create policy "sien goedgekeurde of admin" on storage.objects for select to anon, authenticated
  using (bucket_id = 'gaste-fotos' and (public.is_admin() or public.photo_is_approved(name)));
create policy "admin verwyder foto-lêers" on storage.objects for delete to authenticated
  using (bucket_id = 'gaste-fotos' and public.is_admin());
