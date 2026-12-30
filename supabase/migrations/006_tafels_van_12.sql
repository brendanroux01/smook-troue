-- Brendan: 12 mense per tafel. Elke twee tafels wat teen mekaar staan, word een van 12 (3.66 m),
-- in dieselfde rye. Gaste wat reeds geplaas is, bly op dieselfde fisiese stoel.
do $$
declare l record; r record; k int; before_n int; after_n int;
begin
  select count(*) into before_n from public.seat_assignments where item_id is not null;
  for k in 1..10 loop
    select * into l from public.seating_items where name = 'Tafel ' || (2 * k - 1) and type = 'lank' and seats = 6 and w = 183;
    if not found then raise exception 'Uitleg het verander by tafel %', 2 * k - 1; end if;
    select * into r from public.seating_items where name = 'Tafel ' || (2 * k) and type = 'lank' and seats = 6 and w = 183 and y = l.y and x = l.x + 183;
    if not found then raise exception 'Uitleg het verander by tafel %', 2 * k; end if;
    update public.seat_assignments set seat = seat + 6 where item_id = l.id and seat >= 3;
    update public.seat_assignments set item_id = l.id, seat = seat + 3 where item_id = r.id;
    delete from public.seating_items where id = r.id;
    update public.seating_items set name = 'Tafel ' || k, seats = 12, w = 366, x = round((l.x + r.x) / 2.0) where id = l.id;
  end loop;
  select count(*) into after_n from public.seat_assignments where item_id is not null;
  if before_n <> after_n then raise exception 'Gaste het verlore geraak'; end if;
end $$;
