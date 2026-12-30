-- Brendan: 'n aparte kindertafel aan die einde van die langtafels, met plek vir al die genooide kinders (11).
insert into public.seating_items (type, name, seats, ends, is_kids, x, y, w, h, rotation)
select 'lank', 'Kindertafel', 12, false, true, 2710, 454, 366, 76, 90
where not exists (select 1 from public.seating_items where is_kids);
