-- Kinders en babas: babas kry nie 'n stoel nie (waentjie), kinders kry 'n plek by die kindertafel.
-- Ouers vul self hul kinders se name in by die RSVP.
alter table public.guests add column if not exists kind text not null default 'volwassene';
alter table public.guests drop constraint if exists guests_kind_check;
alter table public.guests add constraint guests_kind_check check (kind in ('volwassene', 'kind', 'baba'));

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
        'is_companion', g.is_companion,
        'kind', g.kind,
        'attending_church', g.attending_church,
        'attending_reception', g.attending_reception,
        'dietary', g.dietary) order by g.position, g.created_at)
      from public.guests g where g.invitation_id = v_inv.id), '[]'::jsonb)
  );
end;
$$;

create or replace function public.submit_rsvp(p_code text, p_guests jsonb, p_phone text, p_message text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_inv public.invitations; v_deadline date; g jsonb; v_name text;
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
    v_name := nullif(left(btrim(coalesce(g ->> 'full_name', '')), 100), '');
    update public.guests set
      attending_church = case when v_inv.invited_church then (g ->> 'attending_church')::boolean else false end,
      attending_reception = case when v_inv.invited_reception then (g ->> 'attending_reception')::boolean else false end,
      -- net 'n metgesel of kind/baba se naam mag deur die gas ingevul word
      full_name = case when (is_companion or kind <> 'volwassene') and v_name is not null then v_name else full_name end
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
