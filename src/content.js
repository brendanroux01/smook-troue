// Al die teks van die webwerf op een plek. Waar daar TBC staan, wys die webwerf
// 'n "Nog te bevestig"-merk totdat die regte inligting ingevul is.
export const TBC = null

export const WEDDING = {
  bride: 'Tharina',
  groom: 'Jeroen',
  brideFull: 'Susanna Catharina van Zyl',
  groomFull: 'Jeroen Willem Smook',
  dateLabel: '6 Februarie 2027',
  // Seremonietyd nog te bevestig; aftelling tel tot middernag van die dag
  dateISO: '2027-02-06T00:00:00+02:00',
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
  { time: TBC, title: 'Kerkseremonie' },
  { time: 'Ná die diens', title: 'Konfetti' },
  { time: 'Ná die diens', title: 'Vingerete en troukoek' },
  { time: 'Daarna', title: "Foto's saam met die bruidspaar" },
  { time: 'Middag', title: 'Gesellige kuier by die kerk' },
  { time: 'Later', title: 'Gaste vertrek na die onthaal' },
  { time: '19:00', title: 'Spitbraai' },
  { time: 'Aand', title: 'Nagereg, musiek en kuier' },
]

export const VENUES = {
  church: {
    heading: 'Seremonie',
    name: 'Christelike Vereeninging van Suid Afrika (CVSA Bloempark)',
    address: '9 Bloem Street, Bloempark Agricultural Holdings, Emfuleni, 1931',
    coords: [-26.733131, 27.733968],
    parking: TBC,
    food: "Ná die diens geniet ons ligte vingerete en troukoek by die kerk, en daar is tyd om saam te kuier en foto's saam met die bruidspaar te neem.",
  },
  reception: {
    heading: 'Onthaal',
    name: 'Van Zyl Drilling perseel',
    address: '22 R42, Noordloch Agricultural Holdings, Emfuleni, 1931',
    coords: [-26.732931, 27.720493],
    directions: TBC,
    parking: TBC,
  },
}

// Vul aan soos die inligting inkom
export const ACCOMMODATION = [
  // { name: 'Gastehuis', contact: '082 000 0000', url: 'https://...', distance: '5 km van die plot', price: 'R800 – R1 200 per nag' },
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

export const FOOD = [
  { title: 'By die kerk', text: 'Ligte vingerete en troukoek ná die kerkseremonie.' },
  { title: 'By die onthaal', text: 'Spitbraai en slaaie om 19:00, gevolg deur nagereg.' },
  { title: 'Drank', text: 'Wyn en koeldrank word voorsien. Gaste is welkom om hul eie sterk drank saam te bring.' },
]

export const GIFTS = {
  // Laat leeg as die paartjie niks hieroor wil sê nie; die bladsy wys dan 'n "nog te bevestig"-merk
  text: TBC,
}

export const STORY = {
  // Kort stukkie oor hoe Tharina en Jeroen ontmoet het, die verlowing, ens.
  paragraphs: [],
}

export const CONTACT = {
  name: TBC,
  phone: TBC,
}

export const FAQ = [
  { q: 'Mag ek iemand saambring?', a: 'Slegs persone soos per uitnodiging.' },
  { q: 'Is kinders welkom?', a: 'Soos per persoonlike uitnodiging.' },
  { q: 'Waar kan ek parkeer?', a: 'Aanwysings word voorsien. Sien die bladsy Aanwysings.', link: '/aanwysings' },
  { q: 'Moet ek my eie drank saambring?', a: 'Wyn en koeldrank word voorsien. Julle is welkom om jul eie sterk drank saam te bring.' },
  { q: 'Is daar verblyf naby?', a: 'Sien die verblyfafdeling.', link: '/verblyf' },
  { q: 'Wat moet ek aantrek?', a: 'Sien die dragkode.', link: '/dragkode' },
  { q: 'Wie kontak ek indien ek vrae het?', a: 'contact' },
  { q: 'Teen wanneer moet ek RSVP?', a: 'deadline' },
]

export const NAV = [
  { to: '/', label: 'Tuisblad' },
  { to: '/ons-storie', label: 'Ons storie' },
  { to: '/die-troudag', label: 'Die troudag' },
  { to: '/aanwysings', label: 'Aanwysings' },
  { to: '/dragkode', label: 'Dragkode' },
  { to: '/verblyf', label: 'Verblyf' },
  { to: '/kos-en-drank', label: 'Kos & drank' },
  { to: '/trougeskenke', label: 'Trougeskenke' },
  { to: '/fotos', label: "Foto's" },
  { to: '/vrae', label: 'Algemene vrae' },
]
