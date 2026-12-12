// Al die teks van die webwerf op een plek. Waar daar TBC staan, wys die webwerf
// 'n "Nog te bevestig"-merk totdat die regte inligting ingevul is.
export const TBC = null

export const WEDDING = {
  bride: 'Tharina',
  groom: 'Jeroen',
  brideFull: 'Susanna Catharina van Zyl',
  groomFull: 'Jeroen Willem Smook',
  dateLabel: '6 Februarie 2027',
  // Aftelling tel tot die begin van die kerkseremonie
  dateISO: '2027-02-06T11:00:00+02:00',
  ceremonyTime: '11:00',
  arrivalTime: '10:30',
  tagline: "Saam begin ons 'n nuwe hoofstuk",
}

export const WELCOME = [
  'Ons nooi julle hartlik uit om ons spesiale dag saam met ons te vier.',
  "Na afloop van die kerkseremonie geniet ons 'n ligte ete en heerlike saamkuier by die kerk, waarna die vieringe later die middag by die plot voortgaan.",
  'Julle is baie welkom om die hele dag saam met ons deur te bring, maar voel asseblief geensins verplig om albei onthale by te woon nie. Ons waardeer elke geleentheid om hierdie spesiale dag met julle te deel.',
]

export const EVENTS = {
  church: 'Kerkseremonie en canapé-onthaal',
  reception: 'Aandonthaal by die plot',
}

export const PROGRAM = [
  { time: '10:30', title: 'Aankoms by die kerk', note: 'Kom asseblief betyds sodat almal gemaklik kan sit.' },
  { time: '11:00', title: 'Kerkseremonie' },
  { time: 'Ná die diens', title: 'Konfetti', note: 'By die deur van die kerk wanneer die bruidspaar uitkom.' },
  { time: '12:30', title: 'Vingerete en troukoek', note: "Foto's word tydens die canapé-onthaal geneem." },
  { time: "Ná die foto's", title: 'Gesellige kuier by die kerk' },
  { time: '15:30', title: "Bruidspaar vertrek vir foto's" },
  { time: '16:30', title: 'Gaste vertrek na die onthaal', break: true },
  { time: '18:00', title: 'Onthaal en spitbraai by die plot' },
  { time: 'Aand', title: 'Nagereg, musiek en kuier' },
]

export const VENUES = {
  church: {
    heading: 'Seremonie',
    name: 'Christelike Vereeninging van Suid Afrika (CVSA Bloempark)',
    address: '9 Bloem Street, Bloempark Agricultural Holdings, Emfuleni, 1931',
    coords: [-26.733131, 27.733968],
    time: 'Aankoms 10:30, seremonie begin 11:00',
    parking: TBC,
    food: "Ná die diens geniet ons vingerete en troukoek by die kerk (12:30). Foto's word tydens die canapé-onthaal geneem, en daarna kuier ons lekker saam.",
  },
  reception: {
    heading: 'Onthaal',
    name: 'Van Zyl Drilling perseel',
    address: '22 R42, Noordloch Agricultural Holdings, Emfuleni, 1931',
    coords: [-26.732931, 27.720493],
    time: 'Onthaal begin 18:00',
    directions: TBC,
    parking: TBC,
  },
}

// Vul aan soos die inligting inkom
export const ACCOMMODATION_NOTE =
  'Die pryse hieronder is aanduidende aanlyn begintariewe vir twee persone per nag, nie bevestigde trounaweekpryse nie. Kontak die blyplek direk om te bespreek.'

// Elke blyplek: name, rating, reviews, price, address, contact, note, url (opsioneel)
export const ACCOMMODATION = [
  {
    group: 'Aanbevole gastehuise',
    places: [
      { name: 'Amadeus Guesthouse', rating: '4.7', reviews: 102, price: 'Vanaf R980 per nag', address: '8 Mozartstraat, SW5, Vanderbijlpark' },
      { name: 'La Vita Dreams Guesthouse', address: '3 Mozartstraat, SW5, Vanderbijlpark', contact: '076 505 7358', note: 'Ook geskik vir gesinne met kinders.' },
      { name: 'Aark Guest Lodge', price: 'Vanaf R1 200 per nag', address: '7 Groendoringstraat, SE3, Vanderbijlpark', contact: '082 558 9086', note: '17 slaapkamers, goeie opsie vir groter groepe.' },
      { name: 'Asante Guest House', price: "Vanaf R1 250 vir 'n enkelkamer", address: '3 Groendoringstraat, SE3, Vanderbijlpark', contact: '082 410 1808', note: '8 slaapkamers, ontbyt ingesluit.' },
      { name: 'Huis Afrika', price: 'Vanaf R750 per nag', address: '32 Offenbachstraat, SW5, Vanderbijlpark', contact: '083 402 1960' },
      { name: 'Mall Guesthouse', price: 'Vanaf R600 per nag (bevestig besetting)', address: '4 Herman Ecksteinstraat, SW2, Vanderbijlpark', contact: '082 856 3032', note: 'Meer begrotingsvriendelik.' },
    ],
  },
  {
    group: 'Verblyf langs die rivier',
    intro: "Vir gaste wat sommer 'n naweek daarvan wil maak.",
    places: [
      { name: 'Vaal River Lodge and Spa', rating: '4.4', reviews: 345, address: '40 Northdene, Vanderbijlpark', contact: '082 883 7505', note: 'Restaurant, spa en rivieruitsig.' },
    ],
  },
]

export const DRESS_CODE = {
  title: 'Formele somerelegansie',
  intro: 'Ons nooi julle uit om saam met ons hierdie besondere dag in elegante, formele drag te vier.',
  men: 'Formele pakke met baadjies, dasse, netjiese hemde en formele skoene word vereis.',
  ladies: [
    'Formele rokke met bedekte skouers word vereis. Kleurvolle rokke, blompatrone en elegante materiaal word verwelkom.',
    "Indien jou rok oop skouers het, kan 'n elegante sjaal of bolero tydens die kerkseremonie gedra word.",
    'Geen broeke of broekpakke nie.',
  ],
  hats: [
    "Dit is 'n besondere tradisie in ons kerk dat dames hoofbedekkings dra. Hoewel dit nie verpligtend is nie, moedig ons julle graag aan om hierdie tradisie saam met ons te vier.",
    'Dames, hierdie is die ideale geleentheid om daardie mooi hoed uit die kas te haal!',
  ],
  tip: "'n Gedeelte van die onthaalarea bestaan uit plaveisel en gruis. Hou dit gerus in gedagte wanneer julle jul skoene kies.",
  palette: [
    { name: 'Donker blougroen', hex: '#16655a' },
    { name: 'Framboospienk', hex: '#d6336c' },
    { name: 'Koraal', hex: '#f4846a' },
    { name: 'Mosterdgeel', hex: '#e2b84b' },
    { name: 'Salie', hex: '#a7b98f' },
    { name: 'Bloos', hex: '#f6b5ac' },
  ],
}

export const GIFTS = [
  "Julle teenwoordigheid op ons troudag is vir ons die mooiste geskenk.",
  "Indien julle ons tog met iets wil seën terwyl ons, ons nuwe lewe saam begin, sal ons enige geskenk met dankbaarheid ontvang. 'n Kontantbydrae tot ons nuwe huis en toekoms sal ook baie waardeer word.",
  "Ons is innig dankbaar vir elkeen van julle wat hierdie dag saam met ons vier.",
]

export const CONTACT = {
  name: 'Tharina',
  phone: '078 850 4807',
}

export const FAQ = [
  { q: 'Hoe laat begin die troue?', a: 'Die kerkseremonie begin om 11:00. Kom asseblief teen 10:30 aan. Die aandonthaal by die plot begin om 18:00.', link: '/die-troudag' },
  { q: 'Mag ek iemand saambring?', a: 'Slegs persone soos per uitnodiging.' },
  { q: 'Is kinders welkom?', a: 'Soos per persoonlike uitnodiging.' },
  { q: 'Waar kan ek parkeer?', a: 'Aanwysings word voorsien. Sien die bladsy Aanwysings.', link: '/aanwysings' },
  { q: 'Kan ek my eie drank saambring?', a: "Beslis! Ons sorg vir wyn en koeldrank, maar julle is baie welkom om jul eie koelboks met jul gunsteling drankies saam te bring. Pak dit gerus vol, en kom geniet die aand saam met ons." },
  { q: 'Is daar verblyf naby?', a: 'Sien die verblyfafdeling.', link: '/verblyf' },
  { q: 'Wat moet ek aantrek?', a: 'Sien die dragkode.', link: '/dragkode' },
  { q: 'Wie kontak ek indien ek vrae het?', a: 'contact' },
  { q: 'Teen wanneer moet ek RSVP?', a: 'deadline' },
]

export const NAV = [
  { to: '/', label: 'Tuisblad' },
  { to: '/die-troudag', label: 'Die troudag' },
  { to: '/aanwysings', label: 'Aanwysings' },
  { to: '/dragkode', label: 'Dragkode' },
  { to: '/verblyf', label: 'Verblyf' },
  { to: '/trougeskenke', label: 'Trougeskenke' },
  { to: '/fotos', label: "Foto's" },
  { to: '/vrae', label: 'Algemene vrae' },
]
