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
  'Kontak die blyplek direk vir pryse en besprekings. Tik op die roetes om te sien hoe ver elke plek van die kerk en die onthaal af is.'

// Elke blyplek: name, address, note, contact, url, coords, maps (laaste vier opsioneel)
export const ACCOMMODATION = [
  {
    group: 'Aanbevole gastehuise',
    places: [
      { name: 'Amadeus Guesthouse', address: '8 Mozartstraat, SW5, Vanderbijlpark', url: 'https://www.lekkeslaap.co.za/akkommodasie/amadeus-guesthouse', note: 'Gewilde gastehuis met goeie resensies.' },
      { name: 'La Vita Dreams Guesthouse', address: '3 Mozartstraat, SW5, Vanderbijlpark', contact: '076 505 7358', url: 'https://www.lekkeslaap.co.za/akkommodasie/la-vita-dreams-guesthouse', note: 'Ook geskik vir gesinne met kinders.' },
      { name: 'Aark Guest Lodge', address: '7 Groendoringstraat, SE3, Vanderbijlpark', contact: '082 558 9086', note: '17 slaapkamers, ideaal vir groepe.' },
      { name: 'Asante Guest House', address: '3 Groendoringstraat, SE3, Vanderbijlpark', contact: '082 410 1808', note: '8 slaapkamers, ontbyt ingesluit.' },
      { name: 'Huis Afrika', address: '32 Offenbachstraat, SW5, Vanderbijlpark', contact: '083 402 1960', note: 'Bekostigbare opsie in SW5.' },
      { name: 'Mall Guesthouse', address: '4 Herman Ecksteinstraat, SW2, Vanderbijlpark', contact: '082 856 3032', note: 'Meer begrotingsvriendelik.' },
    ],
  },
  {
    group: 'Verblyf langs die rivier',
    intro: "Vir gaste wat sommer 'n naweek daarvan wil maak.",
    places: [
      { name: 'Vaal River Lodge and Spa', address: '40 Northdene, Vanderbijlpark', contact: '082 883 7505', note: 'Restaurant, spa en rivieruitsig.' },
      { name: 'Pont de Val', address: '1, 9585 Vaal River Rd, Sasolburg', contact: '016 004 0019', url: 'https://pontdeval.co.za', note: 'Inklok 15:00, uitklok 11:00.', coords: [-26.7698043, 27.6804928], maps: 'https://www.google.com/maps/place/Pont+de+Val/@-26.7698043,27.6804928,17z' },
      { name: 'Riverside Sun', address: 'H/v Wenning- en Emfulenirylaan, SW5, Vanderbijlpark, 1900', contact: '016 982 7300', url: 'https://www.southernsun.com', note: 'Inklok 14:00, uitklok 11:00.', coords: [-26.7488966, 27.8284675], maps: 'https://www.google.com/maps/place/Riverside+Sun/@-26.7488966,27.8284675,17z' },
      { name: 'The Waterfront Country Lodge', address: 'Valerielaan, Vaalview AH, Vanderbijlpark, 1911', contact: '016 987 3434', note: 'Inklok 14:00, uitklok 11:00.', coords: [-26.7570487, 27.7285008], maps: 'https://www.google.com/maps/place/The+Waterfront+Country+Lodge/@-26.7570487,27.7285008,17z' },
    ],
  },
]

export const DRESS_CODE = {
  title: 'Formele somerelegansie',
  intro: 'Ons sien baie daarna uit om ons huweliksdag saam met julle te vier, en nooi julle hartlik uit om die geleentheid in elegante, formele somerdrag saam met ons te geniet.',
  ladies: 'Elegante, formele rokke met bedekte skouers word aanbeveel. Mooi kleure, blompatrone en vloeiende materiale sal pragtig by die atmosfeer van die dag pas. Vir dié geleentheid verkies ons rokke eerder as broeke of broekpakke.',
  men: 'Ons moedig die mans aan om sommer lekker deftig te lyk in formele pakke met baadjies, dasse, netjiese hemde en formele skoene.',
  closing: "Ons kan nie wag om hierdie pragtige dag vol liefde en vreugde saam met julle te deel nie!",
}

export const BANK = [
  ['Bank', 'First National Bank (FNB)'],
  ['Rekeningtipe', 'Tjekrekening'],
  ['Takkode', '250 655'],
  ['Rekeningnommer', '62110766295'],
]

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
  { q: 'Watter drankies sal by die aandonthaal beskikbaar wees?', a: 'Ons sal deur die loop van die aand vir verversings by die onthaal op die plot sorg. Indien julle ook jul eie gunstelingdrankies wil geniet, is ’n koelboks natuurlik welkom.' },
  { q: 'Is daar verblyf naby?', a: 'Sien die verblyfafdeling.', link: '/verblyf' },
  { q: 'Wat moet ek aantrek?', a: 'Sien die dragkode.', link: '/dragkode' },
  { q: 'Wie kontak ek indien ek vrae het?', a: 'contact' },
  { q: 'Teen wanneer moet ek RSVP?', a: 'deadline' },
]

export const CEREMONY = {
  kicker: 'Met respek en liefde',
  title: 'Ons kerk en sy tradisies',
  lead: "'n Paar besondere gebruike wat vir ons kosbaar is.",
  intro: [
    "Dit is vir ons 'n groot voorreg om hierdie kosbare en heilige oomblik saam met julle te beleef. Ons is so dankbaar dat die mense wat ons liefhet, om ons sal wees wanneer ons voor die Here aan mekaar trou belowe.",
    "Ons kerk en sy tradisies lê ons na aan die hart. Vir dié wat ons kerk vir die eerste keer besoek, vertel ons graag 'n bietjie meer oor 'n paar van ons gebruike.",
  ],
  cards: [
    {
      icon: 'people',
      title: 'Sitplekke',
      text: 'Mans sit links en dames regs.',
      more: ['In ons kerk is dit gebruiklik dat mans en dames apart sit. Soos julle die kerk binnestap, sit die mans aan die linkerkant en die dames aan die regterkant.'],
    },
    {
      icon: 'heart',
      title: 'Gebed',
      text: 'Ons kniel tydens gebed.',
      more: ['Tydens gebed kniel ons tradisioneel. Vir dié wat dit fisies moeilik vind, is daar sitplek agter in die kerk, waar julle gemaklik kan bly sit en saam met ons kan bid.'],
    },
    {
      icon: 'chair',
      title: 'Ouer gaste',
      text: 'Stoele met rugleunings is vir hulle.',
      more: ['Ons sal dit baie waardeer as julle die stoele met rugleunings vir ons ouer gaste oorlaat, sodat hulle die seremonie gemaklik kan geniet.'],
    },
    {
      icon: 'flower',
      title: 'Hoede vir dames',
      text: "'n Mooi kerktradisie, heeltemal opsioneel.",
      more: ["Een van die mooi tradisies in ons kerk is dat dames hoede dra. Enige dame wat graag 'n hoed by haar uitrusting wil dra, is hartlik welkom om dit te doen, maar dit is heeltemal opsioneel. Die here hoef nie hoede te dra nie."],
    },
    {
      icon: 'phone',
      title: 'Selfone',
      text: 'Skakel asseblief jul selfone af.',
      more: ['Ons nooi julle uit om vir hierdie kort rukkie die wêreld buite die kerk te vergeet en die oomblik ten volle saam met ons te geniet. Skakel asseblief jul selfone voor die seremonie af.'],
    },
    {
      icon: 'camera',
      title: 'Fotografie',
      text: 'Ons fotograaf vang die oomblikke vas.',
      more: [
        "Laat asseblief die foto's tydens die seremonie aan ons professionele fotograaf oor.",
        "Ná die seremonie is daar volop geleentheid om saam foto's te neem en mooi herinneringe te maak.",
      ],
    },
  ],
  closing: [
    'Dankie dat julle met soveel liefde en begrip hierdie deel van ons lewe saam met ons kom vier. Mag julle net so welkom voel in ons kerk as wat julle in ons harte is.',
  ],
  signoff: 'Ons sien met groot vreugde uit na ons troudag saam met julle!',
}

export const NAV = [
  { to: '/', label: 'Tuisblad' },
  { to: '/die-troudag', label: 'Die troudag' },
  { to: '/seremonie', label: 'Seremonie' },
  { to: '/aanwysings', label: 'Aanwysings' },
  { to: '/dragkode', label: 'Dragkode' },
  { to: '/verblyf', label: 'Verblyf' },
  { to: '/trougeskenke', label: 'Trougeskenke' },
  { to: '/fotos', label: "Foto's" },
  { to: '/vrae', label: 'Algemene vrae' },
]
