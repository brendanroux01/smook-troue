-- Onthaal-uitleg volgens Brendan se kleurplan: 30 m x 14 m, plaveisel 9 m, gruis 5 m,
-- twee rye van 10 tafels (1.83 m x 0.76 m, 6 sitplekke elk) = 120 sitplekke.
update public.settings set seating_room = '{"w": 3000, "h": 1400,
  "zones": [{"name": "Plaveisel", "y": 0, "h": 900, "tone": "plaveisel"}, {"name": "Gruisarea", "y": 900, "h": 500, "tone": "gruis"}],
  "poles": [{"x": 1000, "y": 900}, {"x": 2000, "y": 900}]}'::jsonb where id = 1;

insert into public.seating_items (type, name, seats, ends, x, y, w, h)
select 'lank', 'Tafel ' || (r * 10 + n), 6, false, round(585 + 183 * (n - 0.5)), 252 + r * 404, 183, 76
from generate_series(0, 1) r, generate_series(1, 10) n
where not exists (select 1 from public.seating_items);

insert into public.seating_items (type, name, x, y, w, h)
select * from (values
  ('voorwerp', 'Buffet / nagereg', 585, 1130, 780, 120),
  ('voorwerp', 'Kroeg', 1490, 1190, 680, 120),
  ('voorwerp', 'Informele kuierarea', 2480, 1170, 750, 250),
  ('voorwerp', 'Ingang', 30, 416, 60, 276)
) v where not exists (select 1 from public.seating_items where type = 'voorwerp');
