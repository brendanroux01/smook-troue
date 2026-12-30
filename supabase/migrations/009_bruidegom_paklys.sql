-- Bruidegom se paklys: nuwe lys in die Beplanner. Die rye is dieselfde as in src/lib/plannerSeed.js.
alter table public.planner_items drop constraint planner_items_list_check;
alter table public.planner_items add constraint planner_items_list_check check (list in ('taak', 'verskaffer', 'dekor', 'paklys', 'paklys_bruidegom', 'draaiboek', 'spyskaart', 'drank', 'geskenk', 'nota'));
insert into public.planner_items (id, list, section, title, position)
select ('00000000-0000-4000-8000-' || lpad((270 + row_number() over (order by s.o, t.o))::text, 12, '0'))::uuid, 'paklys_bruidegom', s.section, t.title, (270 + row_number() over (order by s.o, t.o)) * 10
from (values
  (1, 'Pak en klere', array['Pak: baadjie en broek', 'Onderbaadjie', 'Wit hemp', 'Ekstra hemp', 'Das of strikdas', 'Formele skoene', 'Gordel of kruisbande', 'Formele sokkies en ekstra paar', 'Onderklere en onderhemp', 'Kleresak en hanger']),
  (2, 'Bykomstighede', array['Trouringe', 'Mansjetknope', 'Dasspeld', 'Sakdoek vir die baadjie', 'Knoopsgatblom', 'Horlosie', 'Sonbril', 'Beursie']),
  (3, 'Versorging', array['Skeergoed', 'Naskeermiddel', 'Kam en haarproduk', 'Reukweerder', 'Reukwater', 'Tandeborsel en tandepasta', 'Naelknipper', 'Lipbalsem', 'Eie medisyne']),
  (4, 'Noodtassie', array['Haakspelde', 'Naald, gare en ekstra knope', 'Vlekverwyderaar', 'Pluisroller', 'Skoenpolitoer en lappie', 'Pleisters', 'Pynpille', 'Sneesdoekies', 'Pepermente', 'Waterbottel en peuselhappies']),
  (5, 'Papierwerk', array['ID en huweliksdokumente', 'Beloftes', 'Toespraak', 'Draaiboek van die dag', 'Verskaffers se nommers', 'Koeverte met fooie', 'Kontant en bankkaart', 'Rybewys']),
  (6, 'Elektronies', array['Foon', 'Foonlaaier', 'Kragbank']),
  (7, 'Sentimenteel', array['Brief aan Tharina', 'Geskenk vir Tharina', 'Geskenkies vir die strooijonkers', 'Aandenking van die familie']),
  (8, 'Ná die onthaal', array['Gemaklike skoene', 'Stel gewone klere', 'Motorsleutels', 'Sleutels of bespreking vir die trounag', 'Tas vir die wittebrood'])
) s(o, section, titles), unnest(s.titles) with ordinality t(title, o)
where exists (select 1 from public.planner_items) on conflict (id) do nothing;
