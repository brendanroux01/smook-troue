// Beginlyste vir die Beplanner, uit Brendan se planner-bladsye en kontrolelyste (herhalings uitgehaal).
// Die admin vul die leë tabel een keer hiermee. Vaste id's keer dat twee mense wat gelyk oopmaak, alles dubbel insit.
const S = (list, groups) => Object.entries(groups).flatMap(([section, rows]) =>
  rows.map((r) => (typeof r === 'string' ? { list, section, title: r } : { list, section, ...r })))

export const BUILD_SECTIONS = ['Opbou: kerk en lapa', 'Opbou: plot', 'Opbou: logistiek', 'Afbreek']
export const TASK_SECTIONS = ['Nou dadelik', '6 tot 30 Januarie', 'Laaste week', ...BUILD_SECTIONS, 'Maak seker dis klaar']
export const DECOR_SECTIONS = ['Kerk', 'Onthaal', 'Tafels', 'Kroeg', 'Blomme', 'Koek en nagereg', 'Borde en drukwerk', 'Beligting']
export const PACK_SECTIONS = [
  'Trourok en klere', 'Juwele en bykomstighede', 'Hare en grimering', 'Noodtassie', 'Persoonlike sorg',
  'Papierwerk', 'Elektronies', 'Sentimenteel', 'Iets oud, nuut, geleen en blou', 'Gemak',
]
export const GROOM_SECTIONS = ['Pak en klere', 'Bykomstighede', 'Versorging', 'Noodtassie', 'Papierwerk', 'Elektronies', 'Sentimenteel', 'Ná die onthaal']
export const MENU_SECTIONS = ['Vingerete by die kerk', 'Spitbraai', 'Bykosse en slaaie', 'Nagereg', 'Troukoek', 'Koffie en laataand', 'Kinderspyskaart']
// Watter bordjies by 'n gereg kan pas: vis net by regte kos, en by die troukoek net neute by die geur (nie by lae of besonderhede nie)
export const menuFlags = (r) => {
  if (r.section === 'Troukoek' && ['aantal lae', 'besonderhede'].includes(r.title.trim().toLowerCase())) return []
  return ['Nagereg', 'Troukoek', 'Koffie en laataand'].includes(r.section) ? ['nuts'] : ['nuts', 'fish']
}
// Privaat notas van die bruidspaar. Gaste word nooit hieroor gevra nie (Brendan se besluit)
export const DIET_SECTION = 'Dieet en allergieë'
export const NOTE_SECTIONS = ['Dekor-idees', 'Musiekversoeke', 'Speletjies en vermaak', 'Spesiale oomblikke', 'Ander']

// Drankies wat eers tel wanneer die bruidspaar dit self byvoeg
export const OPTIONAL_DRINKS = [
  { title: 'Bier', data: { min: 1, max: 2, unit: 'blikkies', who: 'volw', hint: 'Voorstel: 1 tot 2 elk. Pas aan soos julle gaste is' } },
  { title: 'Mengeldrankies', data: { min: 1, max: 2, unit: 'glase', who: 'volw', hint: 'Voorstel: 1 tot 2 glase elk' } },
  { title: 'Alkoholvrye vonkwyn', data: { min: 0.1667, max: 0.1667, unit: 'bottels', who: 'volw', hint: '1 glas elk, 6 glase per bottel' } },
]

const rows = [
  ...S('taak', {
    'Nou dadelik': [
      'Stuur die uitnodigings', 'Maak die tafelplassing (eerste weergawe)', 'Ontwerp plekkaartjies', 'Ontwerp spyskaartjies',
      'Kry bedankgeskenkies vir gaste', 'Bespreek haarkapper', 'Bespreek grimering', 'Laaste aanpas van die trourok', 'Laaste aanpas van die pak',
      'Berei toesprake voor', 'Beplan die naamsverandering (dokumente)', 'Maak die musieklys', 'Proesessie met die spysenier',
      'Bespreek blyplek vir die trounag', 'Bestel dankiekaartjies',
    ],
    '6 tot 30 Januarie': [
      'Volg op by gaste wat nog nie geantwoord het nie', 'Gee die finale gastetal vir die spysenier', 'Maak die tafelplassing finaal',
      'Skryf die troubeloftes', 'Maak die bruidsruiker finaal', 'Bespreek die dekor by die kerk en die plot', 'Maak die draaiboek vir die dag finaal',
      'Bevestig tye met al die verskaffers', 'Bestel drank, koeldrank en ys',
    ],
    'Laaste week': [
      'Oefen die seremonie', 'Gee take vir die bruidsgevolg', 'Pak die noodtassie', 'Pak die bruid se tas vir die dag', 'Pak vir die wittebrood',
      'Betaal wat nog aan verskaffers uitstaande is',
    ],
    'Maak seker dis klaar': [
      { title: 'Kies die troudatum', done: true }, { title: 'Kies die kerk en die onthaalplek', done: true }, { title: 'Maak die trouwebwerf', done: true },
      'Predikant bevestig', 'Huweliksdokumente in orde', 'Voorhuwelikse kontrak bespreek (opsioneel)', 'Spysenier bespreek', 'Fotograaf bespreek',
      'Videograaf bespreek', 'DJ of musiek bespreek', 'Musiek vir die seremonie gekies', 'Troukoek bestel', 'Blomme bestel', 'Dekor beplan', 'Vervoer gereël',
      'Vermaak beplan (speletjies, toesprake)', 'Wittebrood bespreek', 'Tema en kleure gekies', 'Bruidsgevolg gekies', 'Trouringe gekoop',
      'Trourok gekoop', 'Bruid se skoene en juwele', 'Bruidegom se uitrusting', 'Strooimeisies se rokke, juwele en skoene', 'Strooijonkers se uitrustings',
      'Blommemeisie se rok', 'Ringdraer se uitrusting', 'Kombuistee gereël',
    ],
  }),
  ...S('verskaffer', Object.fromEntries([
    'Spysenier / spitbraai', 'Fotograaf', 'Videograaf', 'Musiek / DJ', 'Blomme', 'Troukoek', 'Hare', 'Grimering', 'Tafels, stoele en verhuring',
  ].map((s) => [s, ['']]))),
  ...S('dekor', {
    Kerk: ['Boog of agtergrond', 'Loper vir die paadjie', 'Blomme of groen langs die paadjie', 'Versiering vir banke of stoele', 'Versiering by die ingang',
      'Tafel vir die seremonie', 'Boekies vir die beloftes', 'Ringkussing', 'Blomblare en mandjies', 'Kroontjies vir blommemeisies', 'Konfetti'],
    Onthaal: ['Tafels', 'Stoele', 'Agtergrond', 'Versiering by die ingang', 'Hangende dekor', 'Dansvloer', 'Informele kuierarea', 'Welkomtafel', 'Gasteboek en penne',
      'Geskenktafel', 'Kaartjiehouer', 'Bedankgeskenkies uitstal', 'Fotoagtergrond', 'Gedenktafel met foto’s van geliefdes', 'Kindertafel en aktiwiteite', 'Speletjies vir buite',
      'Mikrofoon', 'Luidsprekers', 'Vonkstokkies en aanstekers', 'Asblikke'],
    Tafels: ['Tafeldoeke', 'Tafellopers', 'Middelstukke', 'Vase', 'Kerse en houers', 'Onderborde', 'Eetborde', 'Slaaiborde', 'Messegoed', 'Servette en ringe', 'Waterglase',
      'Wynglase', 'Stoelversiering', 'Fotorame'],
    Kroeg: ['Oopmakers en kurktrekkers', 'Ysemmers en koelbokse', 'Suurlemoen en lemmetjie', 'Ekstra glase', 'Servette vir die kroeg', 'Waterkanne'],
    Blomme: ['Bruidsruiker', 'Ruikers vir die strooimeisies', 'Knoopsgatblom vir die bruidegom', 'Knoopsgatblomme vir pa’s en oupas', 'Korsages vir ma’s en oumas', 'Blomme vir die kerk',
      'Blomme vir die hooftafel', 'Blomme vir die koek', 'Groen takke en pampasgras'],
    'Koek en nagereg': ['Koekstaander', 'Koekmes en spaan', 'Koekversiering bo-op', 'Agtergrond vir die koektafel', 'Tafeldoek vir die nageregtafel', 'Opdienborde en lepels', 'Verwarmers vir kos', 'Bakke om kos koud te hou'],
    'Borde en drukwerk': ['Welkombord', 'Bord: mans links, dames regs', 'Program van die seremonie', 'Rigtingborde', 'Tafelplan', 'Tafelnommers', 'Plekkaartjies', 'Spyskaartjies',
      'Bordjies by kos (neute en vis gemerk)', 'Bordjie vir die kroeg', 'QR-kode vir foto-oplaai', 'Dankiebord'],
    Beligting: ['Feetjieliggies of stringliggies', 'Hangende ligte', 'Lanterns', 'Kolligte', 'Lig by die dansvloer', 'Lig vir die parkering en paadjies', 'Verlengkoorde'],
  }),
  ...S('paklys', {
    'Trourok en klere': ['Trourok', 'Sluier of haarstuk', 'Hanger vir die rok', 'Bra vir die rok', 'Onderrok en vormdrag', 'Skoene: seremonie en onthaal', 'Kousband', 'Roksak', 'Kleefband vir die rok', 'Kamerjas om in reg te maak'],
    'Juwele en bykomstighede': ['Oorbelle', 'Halssnoer', 'Armband', 'Haarnaalde of kammetjies', 'Trouringe', 'Horlosie', 'Gordel vir die rok', 'Ekstra bykomstighede', 'Borsspeld', 'Handsakkie'],
    'Hare en grimering': ['Haarborsel', 'Haarsproei', 'Haarrekkies en knippies', 'Grimering vir bywerk', 'Grimeringdoekies', 'Naelvyl en knipper', 'Spieëltjie', 'Parfuum', 'Velletjies teen blink vel', 'Skeermes en haartangetjie'],
    Noodtassie: ['Haakspelde', 'Vlekverwyderaar', 'Naaldwerkstel', 'Pleisters', 'Pynpille en iets vir die maag', 'Sneesdoekies', 'Blaaspleisters', 'Kougom of pepermente', 'Dubbelkantkleefband', 'Noodhulpkissie'],
    'Persoonlike sorg': ['Tandeborsel', 'Tandepasta', 'Reukweerder', 'Kontaklense en oplossing', 'Bril en sonbril', 'Eie medisyne', 'Waterbottel', 'Peuselhappies', 'Oogdruppels', 'Lipbalsem'],
    Papierwerk: ['Huweliksdokumente en ID’s', 'Verskaffers se kontakbesonderhede', 'Draaiboek van die dag', 'Kontrakte', 'Koeverte met fooie', 'Skriflesing of voorlesings', 'Beloftes', 'Noodnommers', 'Reisdokumente', 'Finale gastelys'],
    Elektronies: ['Foon', 'Foonlaaier', 'Kamera', 'Ekstra geheuekaarte', 'Kragbank', 'Oorfone', 'Skootrekenaar of tablet', 'Bluetooth-luidspreker', 'Driepoot', 'Skyfievertoning'],
    Sentimenteel: ['Handgeskrewe beloftes', 'Brief aan Jeroen', 'Geskenk vir Jeroen', 'Foto’s van geliefdes', 'Bybel of kaartjie met ’n vers', 'Aandenking vir die ruiker'],
    'Iets oud, nuut, geleen en blou': [
      { title: 'Iets oud', data: { hint: 'Bly verbind aan jou familie en waar jy vandaan kom' } },
      { title: 'Iets nuut', data: { hint: 'Voorspoed in jou nuwe lewe' } },
      { title: 'Iets geleen', data: { hint: 'Jou vriende sal altyd daar wees om jou te ondersteun' } },
      { title: 'Iets blou', data: { hint: 'Getrouheid en lojaliteit' } },
      { title: '’n Silwer muntstuk in jou skoen', data: { hint: 'Welvaart op julle nuwe pad' } },
    ],
    Gemak: ['Gemaklike skoene vir die onthaal', 'Sjaal of trui', 'Waaier', 'Koel- of warmpakkies', 'Oogmasker en oorpluisies', 'Notaboekie', 'Essensiële olie', 'Iets om mee te vroetel', 'Kombers', 'Boek om te ontspan'],
  }),
  ...S('draaiboek', {
    '': [
      { title: 'Hare en grimering', data: { time: 'Oggend' } }, { title: 'Bruid trek aan', data: { time: 'Oggend' } },
      { title: 'Gaste kom by die kerk aan', data: { time: '11:30', note: 'Gaste moet teen 11:45 sit' } },
      { title: 'Kerkseremonie', data: { time: '12:00' } }, { title: 'Konfetti by die kerkdeur', data: { time: 'Ná die diens' } },
      { title: 'Vingerete, troukoek en foto’s', data: { time: '13:30' } }, { title: 'Bruidspaar vertrek vir foto’s', data: { time: '15:30' } },
      { title: 'Gaste vertrek na die onthaal', data: { time: '16:30' } }, { title: 'Onthaal en spitbraai begin', data: { time: '17:00' } },
      { title: 'Toesprake', data: { time: 'Aand' } }, { title: 'Nagereg, musiek en kuier', data: { time: 'Aand' } },
    ],
  }),
  ...S('spyskaart', { Spitbraai: ['Spitbraai'], Troukoek: ['Geur', 'Aantal lae', 'Besonderhede'] }),
  // min en max is per persoon. who 'almal' tel kinders ook (nie babas nie); wyn en ander alkohol is net volwassenes
  ...S('drank', {
    '': [
      { title: 'Wyn', data: { min: 0.5, max: 1, unit: 'bottels', hint: '750 ml, omtrent 5 glase per bottel' } },
      { title: 'Vonkwyn vir die heildronk', data: { min: 0.1667, max: 0.1667, unit: 'bottels', hint: '1 glas elk, 6 glase per bottel' } },
      { title: 'Koeldrank', data: { min: null, max: null, unit: 'liter', who: 'almal', hint: 'Vul self in hoeveel liter per persoon' } },
      { title: 'Water', data: { min: null, max: null, unit: 'liter', who: 'almal', hint: 'Vul self in hoeveel liter per persoon' } },
      { title: 'Ys', data: { min: 0.45, max: 0.9, unit: 'kg', who: 'almal', hint: 'Februarie is warm, so beplan liewer meer' } },
    ],
  }),
  ...S('nota', Object.fromEntries(NOTE_SECTIONS.map((s) => [s, ['']]))),
  // Nuwe lyste kom altyd onderaan by, sodat die id's hierbo dieselfde bly
  ...S('paklys_bruidegom', {
    'Pak en klere': ['Pak: baadjie en broek', 'Onderbaadjie', 'Wit hemp', 'Ekstra hemp', 'Das of strikdas', 'Formele skoene', 'Gordel of kruisbande', 'Formele sokkies en ekstra paar', 'Onderklere en onderhemp', 'Kleresak en hanger'],
    Bykomstighede: ['Trouringe', 'Mansjetknope', 'Dasspeld', 'Sakdoek vir die baadjie', 'Knoopsgatblom', 'Horlosie', 'Sonbril', 'Beursie'],
    Versorging: ['Skeergoed', 'Naskeermiddel', 'Kam en haarproduk', 'Reukweerder', 'Reukwater', 'Tandeborsel en tandepasta', 'Naelknipper', 'Lipbalsem', 'Eie medisyne'],
    Noodtassie: ['Haakspelde', 'Naald, gare en ekstra knope', 'Vlekverwyderaar', 'Pluisroller', 'Skoenpolitoer en lappie', 'Pleisters', 'Pynpille', 'Sneesdoekies', 'Pepermente', 'Waterbottel en peuselhappies'],
    Papierwerk: ['ID en huweliksdokumente', 'Beloftes', 'Toespraak', 'Draaiboek van die dag', 'Verskaffers se nommers', 'Koeverte met fooie', 'Kontant en bankkaart', 'Rybewys'],
    Elektronies: ['Foon', 'Foonlaaier', 'Kragbank'],
    Sentimenteel: ['Brief aan Tharina', 'Geskenk vir Tharina', 'Geskenkies vir die strooijonkers', 'Aandenking van die familie'],
    'Ná die onthaal': ['Gemaklike skoene', 'Stel gewone klere', 'Motorsleutels', 'Sleutels of bespreking vir die trounag', 'Tas vir die wittebrood'],
  }),
  ...S('taak', {
    'Opbou: kerk en lapa': ['Sit die blomme by die kerk reg', 'Sit die konfetti reg', 'Stel die fotohoekie op', 'Stel die canapé-tafels op', 'Stel die koektafel op'],
    'Opbou: plot': ['Stel die tafels op', 'Sit die stoele reg', 'Stel die ingangsboog op', 'Hang die beligting op en toets dit', 'Stel die kroeg op', 'Stel die kindertafel op'],
    'Opbou: logistiek': ['Reël die toilette', 'Reël die parkering', 'Reël verkoeling vir kos en drank', 'Reël elektrisiteit en verlengkoorde', 'Reël vullissakke en -dromme'],
    Afbreek: ['Ruim op by die kerk en lapa', 'Ruim op by die plot', 'Maak alles skoon', 'Besorg gehuurde en geleende toerusting terug'],
  }),
  // Die welkomdrankie (Brendan). Word per glas gereken; min en max is die bottels per persoon wat daaruit volg
  ...S('drank', { '': [{ title: 'Limoncello (welkomdrankie)', position: 5, data: { glasses: 1, glass: 50, bottle: 750, min: 50 / 750, max: 50 / 750, unit: 'bottels', who: 'volw' } }] }),
]

export const SEED = rows.map((r, i) => ({ id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`, done: false, data: {}, ...r, position: r.position ?? (i + 1) * 10 }))
export const BUILD_TASKS = SEED.filter((r) => BUILD_SECTIONS.includes(r.section))
