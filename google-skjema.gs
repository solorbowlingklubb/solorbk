// Solør Bowlingklubb: skjemaer, medlemsside, laguttak og dokumenter.
// Lim inn på script.google.com, innlogget med klubbens Google-konto. Se LESMEG.txt.
const MOTTAKER = 'solorbowlingklubb@gmail.com';   // fast mottaker, kan ikke styres av innsender
const MAKS_PER_TIME = 30;                          // bremser søppelpost
const MAKS_FEIL_PER_TIME = 50;                     // bremser gjetting av koder
const KORT_MANEDER = 1;                            // så lenge varer et månedskort
const VIPPSNUMMER = '509233';
const KLUBB_URL = 'https://data2.bowling.no/bowlingklubber/122';
const SNITT_URL = 'https://data2.bowling.no/snitt?klubb=122';
const SIDE_URL = 'https://solorbowlingklubb.github.io/solorbk/';   // nettsiden, der kamper.json ligger
const SESONG = 2026;
const LIGASTI = { 'Eliteserien herrer': '2/1672', '2. div. avd. B': '2/1677', '3. div. Øst 1 avd. B': '2/1684', '1. div. ungdom': '18/1704', '2. div. veteran': '4/1689', '3. div. veteran': '4/1690' };
const SNITT_SPILLER_URL = 'https://data.bowling.no/snitt/?lisens=';   // + id + '&sesong=' + startår (forbundets gamle snittside, med alle sesonger siden 2002)
const SNITT_SPILLER_URL2 = 'https://data2.bowling.no/snitt/spiller/';   // + id + '/' + startår, reserve
const FRA_AAR = 2002;
const RANKING_URL = 'https://data2.bowling.no/ranking/';   // + dato (mandag) + /liste?klubb=122
const DATA = {
 "sats": 3.5,
 "skjema": [
  {
   "id": "kontakt",
   "tittel": "Kontakt oss",
   "felt": [
    [
     "navn",
     "Navn",
     "text",
     true,
     null
    ],
    [
     "epost",
     "E-post",
     "email",
     true,
     null
    ],
    [
     "emne",
     "Emne",
     "text",
     true,
     null
    ],
    [
     "melding",
     "Melding",
     "textarea",
     true,
     null
    ]
   ]
  },
  {
   "id": "kjoring_liga",
   "tittel": "Kjøregodtgjørelse, ligaspill",
   "felt": [
    [
     "fornavn",
     "Fornavn",
     "text",
     true,
     null
    ],
    [
     "etternavn",
     "Etternavn",
     "text",
     true,
     null
    ],
    [
     "lag",
     "Lag",
     "select",
     true,
     [
      "Solør (Eliteserien)",
      "Solør 2",
      "Solør 3",
      "Solør 4",
      "Ungdom",
      "Veteran"
     ]
    ],
    [
     "runde",
     "Runde",
     "number",
     true,
     null
    ],
    [
     "dato",
     "Dato",
     "date",
     true,
     null
    ],
    [
     "km",
     "Totale km (tur/retur samlet)",
     "number",
     true,
     null
    ],
    [
     "bom",
     "Bompenger og parkering, kr",
     "number",
     false,
     null
    ],
    [
     "konto",
     "Betales til kontonummer",
     "text",
     true,
     null
    ]
   ]
  },
  {
   "id": "kjoring_annet",
   "tittel": "Kjøregodtgjørelse, annet",
   "felt": [
    [
     "fornavn",
     "Fornavn",
     "text",
     true,
     null
    ],
    [
     "etternavn",
     "Etternavn",
     "text",
     true,
     null
    ],
    [
     "dato",
     "Dato",
     "date",
     true,
     null
    ],
    [
     "aktivitet",
     "Aktivitet",
     "text",
     true,
     null
    ],
    [
     "annet",
     "Annet",
     "text",
     false,
     null
    ],
    [
     "km",
     "Totale km (tur/retur samlet)",
     "number",
     true,
     null
    ],
    [
     "bom",
     "Bompenger og parkering, kr",
     "number",
     false,
     null
    ],
    [
     "konto",
     "Betales til kontonummer",
     "text",
     true,
     null
    ]
   ]
  },
  {
   "id": "femmercup",
   "tittel": "5'er Cup, rapportering",
   "felt": [
    [
     "sesong",
     "Sesong",
     "text",
     true,
     null
    ],
    [
     "nr",
     "Nr.",
     "text",
     true,
     null
    ],
    [
     "datostart",
     "Dato start",
     "date",
     true,
     null
    ],
    [
     "datoslutt",
     "Dato slutt",
     "date",
     true,
     null
    ],
    [
     "totaltinn",
     "Totalt inn, kr",
     "number",
     true,
     null
    ],
    [
     "tilkretsen",
     "Totalt til kretsen, kr",
     "number",
     true,
     null
    ],
    [
     "sign",
     "Sign.",
     "text",
     true,
     null
    ]
   ]
  },
  {
   "id": "egenandel",
   "tittel": "Egenandel, ligaspill",
   "felt": [
    [
     "fornavn",
     "Fornavn",
     "text",
     true,
     null
    ],
    [
     "etternavn",
     "Etternavn",
     "text",
     true,
     null
    ],
    [
     "lag",
     "Lag",
     "select",
     true,
     [
      "Solør (Eliteserien)",
      "Solør 2",
      "Solør 3",
      "Solør 4",
      "Ungdom",
      "Veteran"
     ]
    ],
    [
     "runde",
     "Runde",
     "number",
     true,
     null
    ],
    [
     "dato",
     "Dato betalt inn til 1822 17 13571",
     "date",
     true,
     null
    ],
    [
     "sum",
     "Totalsum, kr",
     "number",
     true,
     null
    ]
   ]
  },
  {
   "id": "ungsoknad",
   "tittel": "Søknad om tilgang til ungdomsprogrammet",
   "felt": [
    [
     "klubb",
     "Klubb",
     "text",
     true,
     null
    ],
    [
     "kontakt",
     "Kontaktperson (trener eller leder)",
     "text",
     true,
     null
    ],
    [
     "epost",
     "E-post",
     "email",
     true,
     null
    ],
    [
     "telefon",
     "Telefon",
     "tel",
     false,
     null
    ],
    [
     "antall",
     "Omtrent hvor mange ungdommer og trenere?",
     "text",
     false,
     null
    ],
    [
     "melding",
     "Fortell kort om gruppa",
     "textarea",
     false,
     null
    ]
   ]
  },
  {
   "id": "provetime",
   "tittel": "Påmelding til prøvetrening",
   "felt": [
    [
     "navn",
     "Navn på den som skal prøve (fornavn holder)",
     "text",
     true,
     null
    ],
    [
     "alder",
     "Alder",
     "text",
     true,
     null
    ],
    [
     "kontakt",
     "Kontaktperson (forelder eller du selv)",
     "text",
     true,
     null
    ],
    [
     "telefon",
     "Telefon",
     "tel",
     true,
     null
    ],
    [
     "epost",
     "E-post",
     "email",
     false,
     null
    ],
    [
     "melding",
     "Noe vi bør vite?",
     "textarea",
     false,
     null
    ]
   ]
  }
 ],
 "klubb": {
  "adresse": "Industrivegen 13, 2270 Flisa",
  "epost": "solorbowlingklubb@gmail.com",
  "kontakt_navn": "Gjermund Mathiesen",
  "kontakt_tlf": "986 36 801",
  "styret": "Jonas Dammen, fungerende leder\nElin Mathiesen, kasserer\nKenneth Lager Bøhler-Hansen, sekretær\nGjermund Mathiesen\nGeir Beck",
  "sesong": "2026/2027",
  "kontingent": "Senior uten lisens: 1 800 kr\nSenior uten lisens, halvt år: 900 kr\nJunior 12–18 år med lisens: 1 400 kr\nU13 med lisens: 800 kr\nU11 med lisens: 800 kr\nPara: 800 kr\nMedlem uten lisens: 600 kr",
  "treningspriser": "Junior under 18 år: 30 kr\nVoksen: 40 kr\nMaks 6 serier, under 26 år: 130 kr\nMaks 6 serier: 160 kr\nSBN Elite-spillere: Gratis",
  "manedskort_pris": "Månedskort koster 1200 kr per måned.",
  "ungdom_nar": "Tirsdag og torsdag 17–18",
  "ungdom_hvor": "Bowlinghallen Solør",
  "ungdom_pris": "450 kr per halvår",
  "spond": "https://group.spond.com/RIOUD",
  "styret_kilde": "manuell"
 },
 "sponsorer": [
  {
   "id": "logo-sparebank1-ostlandet",
   "navn": "SpareBank 1 Østlandet",
   "nettside": "",
   "hoved": "ja",
   "bilde": "bilder/sponsorer/sparebank1-ostlandet.png",
   "nivaa": "hoved"
  },
  {
   "id": "logo-kiwi-mini-pris-flisa",
   "navn": "Kiwi Minipris Flisa",
   "nettside": "https://kiwi.no",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/kiwi-mini-pris-flisa.png",
   "nivaa": "stor"
  },
  {
   "id": "logo-flisabil",
   "navn": "Flisabil",
   "nettside": "https://flisabil.no",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/flisabil.png",
   "nivaa": "stor"
  },
  {
   "id": "logo-fram-revisjon",
   "navn": "FRAM Revisjon og Rådgivning",
   "nettside": "",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/fram-revisjon.png",
   "nivaa": "stor"
  },
  {
   "id": "logo-monter-flisa",
   "navn": "Montér Flisa",
   "nettside": "https://www.monter.no",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/monter-flisa.png",
   "nivaa": "ovrig"
  },
  {
   "id": "logo-forestia",
   "navn": "Forestia",
   "nettside": "https://forestia.no",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/forestia.png",
   "nivaa": "ovrig"
  },
  {
   "id": "logo-solor-hus",
   "navn": "Solør Hus AS",
   "nettside": "",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/solor-hus.png",
   "nivaa": "ovrig"
  },
  {
   "id": "logo-sb-skog",
   "navn": "SB Skog",
   "nettside": "",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/sb-skog.png",
   "nivaa": "ovrig"
  },
  {
   "id": "logo-entrack",
   "navn": "Entrack",
   "nettside": "",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/entrack.png",
   "nivaa": "ovrig"
  },
  {
   "id": "logo-solberg-landbruksservice",
   "navn": "Solberg Landbruksservice AS",
   "nettside": "",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/solberg-landbruksservice.png",
   "nivaa": "ovrig"
  },
  {
   "id": "logo-hrs",
   "navn": "HRS Hedmark Rehabservice AS",
   "nettside": "",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/hrs.png",
   "nivaa": "ovrig"
  },
  {
   "id": "logo-bil-og-karosseri-solor",
   "navn": "Bil og Karosseri Solør AS",
   "nettside": "",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/bil-og-karosseri-solor.png",
   "nivaa": "ovrig"
  },
  {
   "id": "logo-fargerike-flisa",
   "navn": "Fargerike Flisa",
   "nettside": "https://www.fargerike.no",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/fargerike-flisa.png",
   "nivaa": "ovrig"
  },
  {
   "id": "logo-bernt-gundersen-graveservice",
   "navn": "Bernt Gundersen Graveservice AS",
   "nettside": "",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/bernt-gundersen-graveservice.png",
   "nivaa": "ovrig"
  },
  {
   "id": "logo-fiska-molle-flisa",
   "navn": "Fiskå Mølle Flisa",
   "nettside": "",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/fiska-molle-flisa.png",
   "nivaa": "ovrig"
  },
  {
   "id": "logo-gundersen-skog",
   "navn": "Gundersen Skog AS",
   "nettside": "",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/gundersen-skog.png",
   "nivaa": "stor"
  },
  {
   "id": "logo-solor-bowlinghallen",
   "navn": "Bowlinghallen Solør",
   "nettside": "",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/solor-bowlinghallen.png",
   "nivaa": "ovrig"
  },
  {
   "id": "logo-ostlandske-lettmetall",
   "navn": "Østlandske Lettmetall",
   "nettside": "https://lettmetall.no",
   "hoved": "nei",
   "bilde": "bilder/sponsorer/ostlandske-lettmetall.png",
   "nivaa": "ovrig"
  }
 ],
 "turneringer": [
  {
   "id": "start",
   "vis": "ja",
   "navn": "Solør Open 2026 by WB Bowling",
   "fra": "2026-12-10",
   "til": "2026-12-20",
   "dato_tekst": "10.–20. desember 2026",
   "sted": "Bowlinghallen Solør",
   "tekst": "Puljer 10., 11., 12., 13., 15., 17., 18. og 19. desember. Desperado lørdag 19. desember. Finale søndag 20. desember.",
   "priser": "Senior: 800 kr\nSenior Early Bird og re-entry: 650 kr\nJunior: 500 kr\nJunior Early Bird og re-entry: 400 kr",
   "pamelding": "https://www.bowlingres.no/turneringer/2026/solropen2026mcnr6/deltagere",
   "plakat": "bilder/solor-open-plakat.jpg",
   "kontakt": "Jonas Dammen",
   "tlf": "958 66 993",
   "logo_bilde": "bilder/solor-open-logo.png",
   "sponsorer": [
    {
     "slot": 1,
     "type": "Hovedsponsor",
     "navn": "WB Bowling",
     "tekst": "er hovedsponsor for Solør Open 2026.",
     "fil": "",
     "bilde": "bilder/wb-bowling.png"
    },
    {
     "slot": 2,
     "type": "Partner",
     "navn": "Klubben",
     "tekst": "er partner og sponser 2 500 kr i premie til dameklassen.",
     "fil": "",
     "bilde": "bilder/klubben-partner.png"
    }
   ],
   "lotteri": {
    "tittel": "Kulelotteri",
    "tekst": "WB Bowling sponser en kule til kulelotteriet.",
    "pris": 20,
    "fil": "",
    "bilde": "bilder/kulelotteri.png"
   }
  }
 ]
};
const ARK = {
  Trafikk: ['tid', 'dato', 'type', 'side', 'etikett', 'enhet', 'kilde', 'okt', 'sek'],
  Medlemmer: ['id', 'navn', 'lisens'], Snitt: ['id', 'navn', 'serier', 'snitt', 'oppdatert'], Ranking: ['id', 'navn', 'rang', 'endring', 'poeng', 'dato'],
  Runder: ['runde', 'dato'], Uttak: ['runde', 'utkast', 'publisert'], Forfall: ['runde', 'navn', 'kan', 'tid'],
  Dokumenter: ['id', 'navn', 'synlig', 'opplastet'],
  Kort: ['navn', 'epost', 'kjopt', 'utloper', 'varslet'],
  Sponsorer: ['id', 'navn', 'nettside', 'hoved', 'bilde'], Meldinger: ['id', 'tittel', 'tekst', 'dato'],
  Turneringer: ['id', 'data'], Nyheter: ['id', 'meta', 'tekst', 'b1', 'b2', 'b3', 'b4', 'b5'],
  Serier: ['kamp', 'dato', 'tid', 'liga', 'runde', 'motstander', 'resultat', 'motbeste', 'id', 'navn', 'spill', 'sum', 'hjemme'],
  Registreringer: ['id', 'aar', 'sesong', 'dato', 'turnering', 'hall', 'segment', 'plass', 'pinner', 'serier', 'snitt'],
  Rankhist: ['dato', 'id', 'rang', 'poeng'],
  Tidligere: ['id', 'navn'], Rapporter: ['id', 'navn', 'dato', 'url'], Autoturn: ['id', 'navn', 'dato', 'url', 'forsok'],
  Kontakt: ['id', 'telefon', 'epost', 'oppdatert'],   // telefon og e-post per spiller (vises bare for dem som har personlig kode)
  Profilkoder: ['id', 'salt', 'hash', 'opprettet'],   // personlige koder (bare saltet kontrollsum, aldri selve koden)
  Fjernede: ['id', 'navn'],   // medlemmer styret har fjernet eller slått sammen: legges ikke inn igjen av import eller klubbsiden
  Avmeldte: ['epost', 'dato'],   // adresser som har meldt seg av varslene (eller er fjernet av styret): legges ikke automatisk inn igjen
  Abonnenter: ['token', 'navn', 'epost', 'uttak', 'meldinger', 'turneringer', 'opprettet'],   // e-postvarsler (bare synlig for scriptet)
  UngGrupper: ['id', 'navn', 'salt', 'hash', 'tsalt', 'thash', 'opprettet', 'aktiv'],   // klubbgrupper i ungdomsprogrammet (bare saltede kontrollsummer av kodene)
  UngSpillere: ['gruppe', 'id', 'kallenavn', 'salt', 'hash', 'opprettet'],   // kallenavn og PIN (saltet kontrollsum), aldri ekte navn
  UngUtfordringer: ['id', 'tekst', 'poeng', 'kategori', 'aktiv'],
  UngFullfort: ['gruppe', 'spiller', 'utfordring', 'dato'],
  UngSerier: ['gruppe', 'spiller', 'dato', 'kast', 'sum', 'strikes', 'spares', 'renner'],
  UngBonus: ['gruppe', 'spiller', 'poeng', 'kommentar', 'dato'],   // trenerens bonuspoeng og korte tilbakemeldinger (ingen ekte navn)
  UngProfil: ['gruppe', 'spiller', 'avatar', 'maal'],
  UngInnstilling: ['gruppe', 'nokkel', 'verdi'],   // ukens utfordring og felles mål per gruppe
  Turfiler: ['id', 'type', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10']   // plakat og oljeprofil lastet opp i admin (bilde eller PDF)
};
const STARTRUNDER = [[5, '2026-12-05'], [7, '2027-01-30'], [8, '2027-02-06'], [9, '2027-02-27'], [10, '2027-03-13']];
const FILTYPER = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };

// ---------- Oppsett (kjøres av dere) ----------
function oppsett() {
  const egenskaper = PropertiesService.getScriptProperties();
  if (!egenskaper.getProperty('ARKID')) {
    const bok = SpreadsheetApp.create('Solør BK medlemsdata');
    Object.keys(ARK).forEach(n => bok.insertSheet(n).appendRow(ARK[n]));
    STARTRUNDER.forEach(r => bok.getSheetByName('Runder').appendRow([r[0], "'" + r[1]]));
    egenskaper.setProperty('ARKID', bok.getId());
    egenskaper.setProperty('MAPPEID', DriveApp.createFolder('Solør BK dokumenter (nettsiden)').getId());
  }
  const bok = SpreadsheetApp.openById(egenskaper.getProperty('ARKID'));
  Object.keys(ARK).forEach(n => { if (!bok.getSheetByName(n)) bok.insertSheet(n).appendRow(ARK[n]); });
  if (!egenskaper.getProperty('SPONSORER_LAGT_INN')) {
    DATA.sponsorer.forEach(x => ark('Sponsorer').appendRow([x.id, x.navn, x.nettside, x.hoved, x.bilde]));
    egenskaper.setProperty('SPONSORER_LAGT_INN', 'ja');
  }
  if (!egenskaper.getProperty('TURNERINGER_LAGT_INN')) {
    DATA.turneringer.forEach(t => ark('Turneringer').appendRow([t.id, JSON.stringify(t)]));
    egenskaper.setProperty('TURNERINGER_LAGT_INN', 'ja');
  }
  utløser('oppdaterMedlemmer', 4);
  utløser('oppdaterSnitt', 5);
  utløser('oppdaterRanking', 6);
  utløser('oppdaterSerier', 7);
  timeutløser('oppdaterRegistreringer', 1);
  timeutløser('oppdaterHistorikk', 1);
  utløser('oppdaterTurneringer', 7);
  utløser('sendVarsler', 9);
  oppdaterSnitt();
  oppdaterRanking();
  oppdaterMedlemmer();
  try { oppdaterSerier(); } catch (feil) { console.log('Serier: ' + feil); }
  try { oppdaterTurneringer(); } catch (feil) { console.log('Turneringer: ' + feil); }
  try { oppdaterRegistreringer(); } catch (feil) { console.log('Registreringer: ' + feil); }
  try { oppdaterHistorikk(); } catch (feil) { console.log('Historikk: ' + feil); }
}
function timeutløser(funksjon, timer) {   // kjører hver time til alle sesonger er hentet
  if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === funksjon)) return;
  ScriptApp.newTrigger(funksjon).timeBased().everyHours(timer).create();
}
function utløser(funksjon, time) {
  if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === funksjon)) return;
  ScriptApp.newTrigger(funksjon).timeBased().everyDays(1).atHour(time).inTimezone('Europe/Oslo').create();
}

// Kjøres hver natt. Feiler den, beholdes forrige liste og Google varsler på e-post.
function oppdaterSnitt() {
  const fjernet0 = fjernedeIder();
  const spillere = tolkSnitt(UrlFetchApp.fetch(SNITT_URL).getContentText()).filter(x => !fjernet0[x.id]);
  if (!spillere.length) throw new Error('Fant ingen spillere i snittlisten');
  const idag = Utilities.formatDate(new Date(), 'Europe/Oslo', 'yyyy-MM-dd');
  const a = ark('Snitt');
  if (a.getLastRow() > 1) a.deleteRows(2, a.getLastRow() - 1);
  spillere.forEach(s => a.appendRow([s.id, ren(s.navn, 80), s.serier, "'" + s.snitt, "'" + idag]));
}

function tolkSnitt(html) {
  html = html.replace(/<!--[\s\S]*?-->/g, '');   // React legger kommentarer midt i navnene
  const ut = [];
  (html.match(/<tr[\s\S]*?<\/tr>/g) || []).forEach(rad => {
    const id = rad.match(/\/snitt\/spiller\/(\d+)/);
    if (!id) return;
    const celler = (rad.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/g) || [])
      .map(c => c.replace(/<[^>]+>/g, '\n').split('\n').map(x => x.trim()).filter(String)).filter(c => c.length);
    const navn = (celler.find(c => /[A-Za-zÆØÅæøå]{2}/.test(c[0])) || [])[0];
    const snitt = celler.map(c => c[0]).reverse().find(x => /^\d{1,3},\d{1,2}$/.test(x));
    const tallene = celler.map(c => c[0]).filter(x => /^\d+$/.test(x));
    if (navn && snitt && tallene.length) ut.push({ id: id[1], navn: navn, serier: Number(tallene[tallene.length - 1]), snitt: snitt });
  });
  return ut;
}

// Rankinglisten kommer hver mandag. Prøver kommende mandag, så de to forrige, og bruker den første som finnes.
function oppdaterRanking() {
  const [å, m, d] = idag().split('-').map(Number);
  const dow = new Date(Date.UTC(å, m - 1, d)).getUTCDay();
  const nesteMandag = (8 - dow) % 7;
  let spillere = [], dato = '';
  for (const tilbake of [0, 7, 14]) {
    dato = new Date(Date.UTC(å, m - 1, d + nesteMandag - tilbake)).toISOString().slice(0, 10);
    const svar = UrlFetchApp.fetch(RANKING_URL + dato + '/liste?klubb=122', { muteHttpExceptions: true });
    spillere = svar.getResponseCode() === 200 ? tolkRanking(svar.getContentText()) : [];
    if (spillere.length) break;
  }
  if (!spillere.length) throw new Error('Fant ingen rankingliste');
  { const fj = fjernedeIder(); spillere = spillere.filter(x => !fj[x.id]); }
  const a = ark('Ranking');
  if (a.getLastRow() > 1) a.deleteRows(2, a.getLastRow() - 1);
  spillere.forEach(s => a.appendRow([s.id, ren(s.navn, 80), "'" + s.rang, "'" + s.endring, "'" + s.poeng, "'" + dato]));
  const hist = ark('Rankhist');
  if (!rader('Rankhist').some(r => dag(r[0]) === dato)) spillere.forEach(x => { if (x.rang) hist.appendRow(["'" + dato, x.id, Number(x.rang), "'" + x.poeng]); });
}
function tolkRanking(html) {
  html = html.replace(/<!--[\s\S]*?-->/g, '');
  const ut = [];
  (html.match(/<tr[\s\S]*?<\/tr>/g) || []).forEach(rad => {
    const lenke = rad.match(/<a\b[^>]*\/ranking\/spiller\/(\d+)[^>]*>([\s\S]*?)<\/a>/);
    if (!lenke) return;
    const celler = (rad.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/g) || [])
      .map(c => c.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').trim());
    const poeng = celler.slice().reverse().find(c => /^\d[\d ]*,\d$/.test(c));
    const deler = (celler[0] || '').split(' ');   // for eksempel «42 -2», «42» eller «- -»
    const navn = lenke[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (poeng && navn) ut.push({ id: lenke[1], navn: navn, rang: /^\d+$/.test(deler[0]) ? deler[0] : '', endring: /^[+-]\d+$/.test(deler[1] || '') ? deler[1] : '', poeng: poeng });
  });
  return ut;
}

// Serier per spiller fra kampsidene. Hentes bare for kamper som ikke er lagret fra før, og lagres kun i regnearket (aldri på nettsiden).
function oppdaterSerier() {
  const kamper = JSON.parse(UrlFetchApp.fetch(SIDE_URL + 'kamper.json').getContentText()).kamper || [];
  const har = {};
  rader('Serier').forEach(r => har[String(r[0])] = true);
  const a = ark('Serier');
  let hentet = 0;
  kamper.filter(k => k.poeng && !k['strøket'] && !har[String(k.id)] && LIGASTI[k.liga]).slice(0, 40).forEach(k => {
    try {
      const url = 'https://data2.bowling.no/liga/sesong/' + SESONG + '/' + LIGASTI[k.liga] + '/kamp/' + k.id;
      const kamp = tolkKamp(UrlFetchApp.fetch(url).getContentText());
      const hjemme = /^Solør/.test(k.hjemme), side = solsiden(kamp, hjemme), p = String(k.poeng).split('–').map(x => Number(String(x).replace(',', '.')));
      const mine = hjemme ? p[0] : p[1], deres = hjemme ? p[1] : p[0];
      const sol = side.sol, mot = side.mot;
      if (!sol.length) { console.log('Fant ingen spillere i kamp ' + k.id); return; }
      const motbeste = mot.reduce((m, x) => Math.max(m, x.sum), 0);
      sol.forEach(x => a.appendRow([String(k.id), "'" + (kamp.dato || k.dato || ''), "'" + (kamp.tid || k.tid || ''), k.liga, k.runde || '', hjemme ? k.borte : k.hjemme,
        mine > deres ? 'S' : mine < deres ? 'T' : 'U', motbeste, x.id, ren(x.navn, 80), "'" + x.spill.join(','), x.sum, hjemme ? 'h' : 'b']));
      hentet++;
    } catch (feil) { console.log('Kamp ' + k.id + ': ' + feil); }
  });
  return hentet;
}
// ---------- Historikk: ligakamper fra tidligere sesonger (forbundets gamle resultatside) ----------
const HIST_URL = 'https://data.bowling.no/ligaspill/resultater/';   // ?Id=<liga>&sesong=<startår>&runde=0 viser alle runder, VisKampRes.php?kamp=<id> er kampsiden
const MAANEDER = { januar: 1, februar: 2, mars: 3, april: 4, mai: 5, juni: 6, juli: 7, august: 8, september: 9, oktober: 10, november: 11, desember: 12 };
function tolkLigavalg(html) {   // [{id, navn}] fra nedtrekkslisten «Vis tabell for»
  const blokk = (html.match(/<select name="Id"[\s\S]*?<\/select>/) || [''])[0];
  return (blokk.match(/<option value="\d+"[^>]*>[^<]*<\/option>/g) || []).map(o => {
    const m = o.match(/value="(\d+)"[^>]*>([^<]*)</); return { id: m[1], navn: m[2].trim() };
  });
}
function tolkSesongkamper(html) {   // alle kamper på «Alle»-siden: [{kamp, runde, dato, hjemme, borte, pinH, pinB, pH, pB}]
  html = html.replace(/<!--[\s\S]*?-->/g, '');
  const ut = [];
  let runde = '', dato = '';
  const biter = html.match(/<h3>[\s\S]*?<\/h3>|<b>[^<]*\d{4}[^<]*<\/b>|<tr>[\s\S]*?<\/tr>/g) || [];
  biter.forEach(b => {
    if (/^<h3>/.test(b)) { const r = b.match(/runde\s+(\d+)/i); runde = r ? r[1] : ''; return; }
    if (/^<b>/.test(b)) {
      const d = b.match(/(\d{1,2})\.\s*([A-Za-zæøåÆØÅ]+)\s+(\d{4})/);
      if (d && MAANEDER[d[2].toLowerCase()]) dato = d[3] + '-' + ('0' + MAANEDER[d[2].toLowerCase()]).slice(-2) + '-' + ('0' + d[1]).slice(-2);
      return;
    }
    const k = b.match(/VisKampRes\.php\?kamp=(\d+)/);
    if (!k) return;
    const c = (b.match(/<td[^>]*>[\s\S]*?<\/td>/g) || []).map(x => x.replace(/<[^>]+>/g, '').replace(/&nbsp;| /g, ' ').replace(/\s+/g, ' ').trim());
    // hjemmelag, '-', bortelag, pinner, '-', pinner, poeng, '-', poeng
    if (c.length < 9) return;
    const tall = x => Number(String(x).replace(',', '.'));
    ut.push({ kamp: k[1], runde: runde, dato: dato, hjemme: c[0], borte: c[2], pinH: tall(c[3]), pinB: tall(c[5]), pH: tall(c[6]), pB: tall(c[8]) });
  });
  return ut;
}
function tolkLigatabellNavn(html) {   // «3.Divisjon Herrer Avdeling B 2004-2005» -> «3.Divisjon Herrer Avdeling B»
  const h = (html.match(/<h2>([^<]*)<\/h2>/) || [])[1] || '';
  return h.replace(/\s*\d{4}-\d{4}\s*$/, '').trim();
}
// Går gjennom sesongene fra nyeste til eldste (2025 ned til 2002), noen minutter per kjøring. Kjøres hver time til alt er hentet.
function oppdaterHistorikk() {
  const start = Date.now(), egenskaper = PropertiesService.getScriptProperties();
  const a = ark('Serier');
  const har = {};
  rader('Serier').forEach(r => har[String(r[0])] = true);
  const kjente = {};
  rader('Snitt').forEach(r => kjente[String(r[0])] = true);
  rader('Medlemmer').forEach(r => { if (r[2]) kjente[String(r[2])] = true; });
  const tidligere = ark('Tidligere');
  rader('Tidligere').forEach(r => kjente[String(r[0])] = true);
  Object.keys(fjernedeIder()).forEach(id => { kjente[id] = true; });   // fjernede medlemmer legges ikke tilbake som tidligere spillere
  const ferdig = JSON.parse(egenskaper.getProperty('HIST_FERDIG') || '[]');
  const hent = urler => UrlFetchApp.fetchAll(urler.map(u => ({ url: u, muteHttpExceptions: true })))
    .map(r => r.getResponseCode() === 200 ? r.getContentText() : '');
  for (let aar = SESONG - 1; aar >= FRA_AAR; aar--) {
    if (ferdig.indexOf(aar) >= 0) continue;
    if (Date.now() - start > 4 * 60 * 1000) break;
    const side = hent([HIST_URL + '?sesong=' + aar])[0];
    const ligaer = tolkLigavalg(side);
    const alle = [];
    for (let i = 0; i < ligaer.length; i += 20) {
      const del = ligaer.slice(i, i + 20), sider = hent(del.map(l => HIST_URL + '?Id=' + l.id + '&sesong=' + aar + '&runde=0'));
      sider.forEach((h, j) => tolkSesongkamper(h).forEach(k => {
        if (/^Solør/i.test(k.hjemme) || /^Solør/i.test(k.borte)) alle.push(Object.assign({ liga: tolkLigatabellNavn(h) || del[j].navn }, k));
      }));
    }
    const nye = alle.filter(k => !har['g' + k.kamp] && (k.pH + k.pB > 0));
    for (let i = 0; i < nye.length; i += 20) {
      const del = nye.slice(i, i + 20), sider = hent(del.map(k => HIST_URL + 'VisKampRes.php?kamp=' + k.kamp));
      del.forEach((k, j) => {
        try {
          const kamp = tolkKamp(sider[j]);
          const hjemme = /^Solør/i.test(k.hjemme), side = solsiden(kamp, hjemme), sol = side.sol, mot = side.mot;
          if (!sol.length) return;
          const mine = hjemme ? k.pH : k.pB, deres = hjemme ? k.pB : k.pH, motbeste = mot.reduce((m, x) => Math.max(m, x.sum), 0);
          sol.forEach(x => {
            a.appendRow(['g' + k.kamp, "'" + (kamp.dato || k.dato), "'" + (kamp.tid || ''), k.liga, k.runde, hjemme ? k.borte : k.hjemme,
              mine > deres ? 'S' : mine < deres ? 'T' : 'U', motbeste, x.id, ren(x.navn, 80), "'" + x.spill.join(','), x.sum, hjemme ? 'h' : 'b']);
            if (x.id && !kjente[x.id]) { kjente[x.id] = true; tidligere.appendRow([x.id, ren(x.navn, 80)]); }
          });
        } catch (feil) { console.log('Gammel kamp ' + k.kamp + ': ' + feil); }
      });
    }
    ferdig.push(aar);
    egenskaper.setProperty('HIST_FERDIG', JSON.stringify(ferdig));
    console.log('Historikk ' + aar + ': ' + ligaer.length + ' ligaer, ' + alle.length + ' Solør-kamper, ' + nye.length + ' nye');
  }
  if (ferdig.length >= SESONG - FRA_AAR) console.log('Historikk ferdig for alle sesonger.');
}
function solsiden(kamp, hjemmeFlagg) {   // velger Solørs spillere ut fra lagnavnet på kampsiden (flagget brukes bare hvis navnene mangler)
  const h = /^Solør/i.test(kamp.hjemmenavn || ''), b = /^Solør/i.test(kamp.bortenavn || '');
  const hjemme = (h !== b) ? h : hjemmeFlagg;
  return { hjemme: hjemme, sol: hjemme ? kamp.hjemme : kamp.borte, mot: hjemme ? kamp.borte : kamp.hjemme };
}
function tolkKamp(html) {   // to spillertabeller: hjemmelaget først. En rad er [id] navn serie1 .. serieN sum, der summen stemmer
  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
  const ut = { hjemme: [], borte: [], dato: '', tid: '' };
  const t = html.match(/Tidspunkt[\s\S]{0,200}?(\d{4}-\d\d-\d\d)[\s\S]{0,30}?(\d\d:\d\d)/);
  if (t) { ut.dato = t[1]; ut.tid = t[2]; }
  if (!ut.dato) {   // gammel kampside: «Kampen ble spilt 6. 12 2026 kl.11:00»
    const g = html.match(/Kampen ble spilt[\s\S]{0,40}?(\d{1,2})\.\s*(\d{1,2})\s+(\d{4})(?:\s*kl\.?\s*(\d\d:\d\d))?/);
    if (g) { ut.dato = g[3] + '-' + ('0' + g[2]).slice(-2) + '-' + ('0' + g[1]).slice(-2); ut.tid = g[4] || ''; }
  }
  const tabellspillere = (del, minst) => {
    const spillere = [];
    (del.match(/<table[\s\S]*?<\/table>/g) || []).forEach(tabell => (tabell.match(/<tr[\s\S]*?<\/tr>/g) || []).forEach(rad => {
      const c = (rad.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/g) || []).map(x => x.replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/\s+/g, ' ').trim());
      const n = c.length;
      if (n < 4 || !/^\d+$/.test(c[n - 1])) return;
      for (let k = Math.min(8, n - 2); k >= 2; k--) {
        const spill = c.slice(n - 1 - k, n - 1);
        if (!spill.every(x => /^\d{1,3}$/.test(x) && Number(x) <= 300)) continue;
        const nums = spill.map(Number);
        if (nums.reduce((a, b) => a + b, 0) !== Number(c[n - 1])) continue;
        const navn = c[n - 2 - k];
        if (!navn || /^\d+$/.test(navn) || /^tot/i.test(navn)) continue;
        const id = n - 3 - k >= 0 && /^\d{3,7}$/.test(c[n - 3 - k]) ? c[n - 3 - k] : '';
        const spilt = nums.filter(x => x > 0);   // 0 = spilte ikke den serien
        if (!spilt.length) break;
        spillere.push({ id: id, navn: navn, spill: spilt, sum: Number(c[n - 1]) });
        break;
      }
    }));
    return spillere.length >= minst ? spillere : [];
  };
  // Hvert lag har en overskrift «Lagnavn: poeng» rett før spillertabellen. Tabellene knyttes til lagnavnet, så vi aldri tar feil lag.
  const biter = html.split(/(<h[23][^>]*>[^<]*?:\s*\d+<\/h[23]>)/);
  const lagene = [];
  for (let b = 1; b < biter.length; b += 2) lagene.push({ navn: biter[b].replace(/<[^>]+>/g, '').replace(/:\s*\d+$/, '').trim(), spillere: tabellspillere(biter[b + 1] || '', 1) });
  if (lagene.length === 2) {
    ut.hjemmenavn = lagene[0].navn; ut.bortenavn = lagene[1].navn;
    ut.hjemme = lagene[0].spillere; ut.borte = lagene[1].spillere;
    return ut;
  }
  ut.hjemmenavn = ''; ut.bortenavn = '';
  const lag = [];
  (html.match(/<table[\s\S]*?<\/table>/g) || []).forEach(tabell => { const sp = tabellspillere(tabell, 3); if (sp.length) lag.push(sp); });
  ut.hjemme = lag[0] || []; ut.borte = lag[1] || [];
  return ut;
}

// Engangsrydding etter feil der motstanderes spillere havnet i Serier: sletter alle ligaserier og tidligere spillere, så de hentes på nytt (rett lag).
// Turneringsserier (nøkkel T:...) beholdes. Kjør denne ÉN gang etter at ny kode er limt inn, deretter oppdaterSerier og oppdaterHistorikk (de kjører også av seg selv).
function rydLigaserier() {
  const a = ark('Serier'), alle = a.getDataRange().getValues();
  const beholdt = alle.slice(1).filter(r => String(r[0]).indexOf('T:') === 0);
  if (a.getLastRow() > 1) a.deleteRows(2, a.getLastRow() - 1);
  if (beholdt.length) a.getRange(2, 1, beholdt.length, 13).setValues(beholdt);
  const t = ark('Tidligere');
  if (t.getLastRow() > 1) t.deleteRows(2, t.getLastRow() - 1);
  const egne = {};
  rader('Snitt').forEach(r => egne[String(r[0])] = true);
  rader('Medlemmer').forEach(r => { if (r[2]) egne[String(r[2])] = true; });
  const reg = ark('Registreringer'), rr = reg.getDataRange().getValues().slice(1).filter(r => egne[String(r[0])]);
  if (reg.getLastRow() > 1) reg.deleteRows(2, reg.getLastRow() - 1);
  if (rr.length) reg.getRange(2, 1, rr.length, 11).setValues(rr);
  PropertiesService.getScriptProperties().deleteProperty('HIST_FERDIG');
  CacheService.getScriptCache().remove('regdata');
  return { turneringsrader: beholdt.length, registreringerBeholdt: rr.length };
}
// Alle registreringer (turneringer og ligakamper) per spiller og sesong fra snittsiden hos forbundet, helt tilbake til 2002.
// Henter parallelt og stopper etter ca. fire minutter. Kjøres hver time til alt er hentet, og fornyer så bare inneværende sesong hver natt.
function oppdaterRegistreringer() {
  const start = Date.now(), egenskaper = PropertiesService.getScriptProperties();
  const spillere = {};
  rader('Snitt').forEach(r => spillere[String(r[0])] = true);
  rader('Tidligere').forEach(r => { if (r[0]) spillere[String(r[0])] = true; });
  rader('Serier').forEach(r => { if (r[8] && r[12] !== 't') spillere[String(r[8])] = true; });
  const fjernet0 = fjernedeIder();
  const ider = Object.keys(spillere).filter(x => !fjernet0[x]);
  const a = ark('Registreringer');
  let finnes = {}, ny_dag = false;
  if (egenskaper.getProperty('REG_NAA') !== idag()) {   // hver dag fornyes inneværende sesong
    const beholdt = rader('Registreringer').filter(r => Number(r[1]) !== SESONG);
    if (a.getLastRow() > 1) a.deleteRows(2, a.getLastRow() - 1);
    if (beholdt.length) a.getRange(2, 1, beholdt.length, 11).setValues(beholdt.map(r => r.map(v => v instanceof Date ? "'" + dag(v) : v)));
    egenskaper.setProperty('REG_NAA', idag());
    ny_dag = true;
  }
  rader('Registreringer').forEach(r => finnes[r[0] + '|' + r[1]] = true);
  const jobber = [];
  ider.forEach(id => { for (let aar = SESONG; aar >= FRA_AAR; aar--) if (!finnes[id + '|' + aar]) jobber.push([id, aar]); });
  let ferdig = 0;
  for (let i = 0; i < jobber.length && Date.now() - start < 240000; i += 20) {
    const del = jobber.slice(i, i + 20);
    let svar;
    try {
      svar = UrlFetchApp.fetchAll(del.map(j => ({ url: SNITT_SPILLER_URL + j[0] + '&sesong=' + j[1], muteHttpExceptions: true })));
    } catch (feil) { console.log('Registreringer: ' + feil); break; }
    const nye = [];
    del.forEach((j, k) => {
      let t = svar[k].getResponseCode() === 200 ? tolkRegistreringer(svar[k].getContentText()) : { sesong: '', rader: [] };
      if (!t.sesong) {   // reserve: den nye siden
        try { const r2 = UrlFetchApp.fetch(SNITT_SPILLER_URL2 + j[0] + '/' + j[1], { muteHttpExceptions: true }); if (r2.getResponseCode() === 200) t = tolkRegistreringer(r2.getContentText()); } catch (feil) { /* prøver igjen neste time */ }
      }
      if (!t.sesong && !t.rader.length) return;   // ukjent svar: prøves på nytt senere
      if (t.rader.length) t.rader.forEach(x => nye.push([j[0], j[1], t.sesong, "'" + x.dato, ren(x.turnering, 80), ren(x.hall, 60), ren(x.segment, 60), x.plass, x.pinner, x.serier, "'" + x.snitt]));
      else nye.push([j[0], j[1], t.sesong, '', '', '', '', '', 0, 0, '']);
      ferdig++;
    });
    if (nye.length) a.getRange(a.getLastRow() + 1, 1, nye.length, 11).setValues(nye);
  }
  CacheService.getScriptCache().remove('regdata');
  return { hentet: ferdig, igjen: jobber.length - ferdig, fornyet: ny_dag };
}
function testRegistreringer() {   // feilsøking: kjør denne og send meg loggen. Skriver ingenting i regnearket.
  const id = String(rader('Snitt')[0][0]);
  const url = SNITT_SPILLER_URL2 + id + '/' + SESONG;
  try {
    const tekst = UrlFetchApp.fetch(url, { muteHttpExceptions: true }).getContentText();
    const rad = (tekst.match(/<tr[\s\S]*?<\/tr>/g) || []).map(x => (x.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/g) || []).map(c => c.replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/\s+/g, ' ').trim()));
    const fra = rad.findIndex(r => r[0] === '#');
    console.log(url + '\nHeader på rad ' + fra + ': ' + (rad[fra] || []).join(' | ') + '\nAntall rader etter: ' + (rad.length - fra - 1)
      + '\n' + rad.slice(fra + 1, fra + 9).map(r => r.length + ' celler: ' + r.join(' | ')).join('\n'));
  } catch (feil) { console.log(url + ' FEIL: ' + feil); }
}
function avkod(t) {   // HTML-tegn fra forbundets sider til vanlig tekst (5&#x27;er cup -> 5'er cup)
  return String(t).replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCharCode(parseInt(h, 16))).replace(/&#(\d+);/g, (m, d) => String.fromCharCode(Number(d)))
    .replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
function tolkRegistreringer(html) {
  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
  const maned = { jan: 1, feb: 2, mar: 3, apr: 4, mai: 5, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };
  const s = html.match(/Registreringer for sesongen\s*(\d{4}-\d{4})/), s2 = html.match(/sesongen\s*(\d{4})\s*\/\s*(\d{4})/);
  const ut = { sesong: s ? s[1] : (s2 && /Registreringer for sesongen/.test(html) ? s2[1] + '-' + s2[2] : ''), rader: [] };
  (html.match(/<tr[\s\S]*?<\/tr>/g) || []).forEach(rad => {
    const c = (rad.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/g) || []).map(x => x.replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/\s+/g, ' ').trim()).map(avkod);
    const ny = c.length >= 8 && /^\d+$/.test(c[0]) && /^\d{4}-\d\d-\d\d$/.test(c[1]);   // nytt format: # | dato (åååå-mm-dd) | navn | del | hall | pinner | serier | snitt | ...
    if (ny) {
      const serier2 = Number(c[6]), del = c[3], navn = del && c[2].endsWith(del) ? c[2].slice(0, c[2].length - del.length).trim() : c[2];
      if (serier2) ut.rader.push({ dato: c[1], turnering: navn || c[2], hall: c[4], segment: del, plass: '', pinner: Number(c[5].replace(/\s/g, '')), serier: serier2, snitt: c[7] });
      return;
    }
    const d = c.length >= 9 ? c[1].match(/^(\d\d)\.([A-Za-zæøå]{3})-(\d\d)$/) : null;
    if (!d || !maned[d[2].toLowerCase()]) return;
    const serier = Number(c[7]);
    if (!serier) return;
    ut.rader.push({ dato: '20' + d[3] + '-' + ('0' + maned[d[2].toLowerCase()]).slice(-2) + '-' + d[1], turnering: c[2], hall: c[3], segment: c[4],
      plass: /^\d+$/.test(c[5]) ? Number(c[5]) : '', pinner: Number(c[6]), serier: serier, snitt: c[8] });
  });
  return ut;
}

// Serier fra turneringsrapporter på bowlingres.no. Adressene står i rapporter.json på nettsiden.
// Finner turneringer automatisk: forbundets snittsider viser hvilke turneringer Solør-spillerne har deltatt i (med forbundets turnerings-ID).
// Forbundets turneringsside gir navn og dato, og BowlingRes-adressen er navnet uten mellomrom og tegn (f.eks. sesongstarten2026mcnr2).
function turneringsStatus() {   // alle turneringer Solør-spillerne har deltatt i denne sesongen, og om seriene er hentet
  const reg = {};
  rader('Registreringer').forEach(r => {
    if (Number(r[1]) !== SESONG) return;
    const navn = avkod(String(r[4] || '')).trim(), dato = dag(r[3]);
    if (!navn || /divisjon|eliteserien|veteran|ungdom|junior|serie|liga|lagcup|\bNM\b/i.test(navn)) return;
    const k = navn + '|' + dato; reg[k] = reg[k] || { navn: navn, dato: dato, spillere: {} }; reg[k].spillere[String(r[0])] = true;
  });
  const serieIder = rader('Serier').map(r => String(r[0]));
  const funnet = url => { const n = 'T:' + String(url).replace(/^.*\/turneringer\//, '').replace(/[^A-Za-z0-9]+/g, '-'); return serieIder.filter(x => x.indexOf(n) === 0).length; };
  const auto = {}, forsok = {}; rader('Autoturn').forEach(r => { auto[String(r[1])] = String(r[3] || ''); forsok[String(r[1])] = Number(r[4]) || 0; });
  const rap = {}; let fastliste = []; try { fastliste = JSON.parse(UrlFetchApp.fetch(SIDE_URL + 'rapporter.json').getContentText()).rapporter || []; } catch (feil) { }
  fastliste.concat(rapporter()).forEach(r => { rap[r.navn] = r.url; });
  const idag = Utilities.formatDate(new Date(), 'Europe/Oslo', 'yyyy-MM-dd');
  return Object.keys(reg).sort((x, y) => reg[y].dato.localeCompare(reg[x].dato)).map(k => {
    const t = reg[k], antall = Object.keys(t.spillere).length, url = rap[t.navn] || auto[t.navn] || '';
    const hentet = Math.max(auto[t.navn] ? funnet(auto[t.navn]) : 0, rap[t.navn] ? funnet(rap[t.navn]) : 0);
    const status = hentet ? 'hentet' : (!url ? 'ikke funnet' : (t.dato >= idag || (forsok[t.navn] || 0) < 2 ? 'venter' : 'ingen serier'));
    return { navn: t.navn, dato: t.dato, spillere: antall, serier: hentet, status: status, url: url };
  });
}
function kontrollTurneringer() {   // kjør og les loggen
  const l = turneringsStatus();
  console.log(l.length ? l.map(t => t.status.toUpperCase().padEnd(13) + t.dato + '  ' + t.navn + '  (' + t.spillere + ' Solør-spillere, ' + t.serier + ' serierader, adresse: ' + (t.url || 'ingen') + ')').join('\n') : 'Ingen turneringer funnet i Registreringer');
}
function nullstillAutoturn() {   // kjør én gang etter en forbedring i søket: turneringer uten adresse prøves på nytt
  const a = ark('Autoturn'), v = rader('Autoturn');
  v.forEach((r, i) => { if (!r[3]) a.getRange(i + 2, 5).setValue(0); });
  console.log('Nullstilt: ' + v.filter(r => !r[3]).length + ' turneringer uten adresse');
}
function finnTurneringer() {
  const start = Date.now(), a = ark('Autoturn');
  const kjente = {};
  rader('Autoturn').forEach(r => kjente[String(r[0])] = r);
  const ider = {};
  const spillere = rader('Snitt').map(r => String(r[0]));
  for (let i = 0; i < spillere.length; i += 20) {
    let svar;
    try { svar = UrlFetchApp.fetchAll(spillere.slice(i, i + 20).map(id => ({ url: SNITT_SPILLER_URL + id + '&sesong=' + SESONG, muteHttpExceptions: true }))); } catch (feil) { console.log('Turneringsider: ' + feil); continue; }
    svar.forEach(x => { if (x.getResponseCode() === 200) (x.getContentText().match(/turneringer\/resultater\/\?Id=\d+/g) || []).forEach(m => ider[m.replace(/\D/g, '')] = true); });
  }
  // Turneringene står også i spillernes registreringer (navn og dato), uavhengig av hva forbundets snittside viser
  const regTurn = {};
  for (let i = rader('Autoturn').length - 1; i >= 0; i--) if (/&#|&amp;/.test(String(rader('Autoturn')[i][1]))) { a.deleteRow(i + 2); Object.keys(kjente).forEach(k => { if (/&#|&amp;/.test(String(kjente[k][1]))) delete kjente[k]; }); }   // gamle rader med feil navn og adresse
  rader('Registreringer').forEach(r => {
    if (Number(r[1]) !== SESONG) return;
    const navn = avkod(String(r[4] || '')).trim(), dato = dag(r[3]);
    if (!navn || !/^\d{4}-\d\d-\d\d$/.test(dato) || /divisjon|eliteserien|veteran|ungdom|junior|serie|liga|lagcup|\bNM\b/i.test(navn)) return;
    if (!regTurn[navn] || dato < regTurn[navn]) regTurn[navn] = dato;
  });
  Object.keys(regTurn).forEach(navn => {
    const id = 'r_' + navn.toLowerCase().replace(/[^a-z0-9æøå]/g, '').slice(0, 60) + '_' + regTurn[navn];
    if (!kjente[id]) { a.appendRow([id, ren(navn, 80), "'" + regTurn[navn], '', 0]); kjente[id] = [id, navn, regTurn[navn], '', 0]; }
    ider[id] = true;
  });
  Object.keys(ider).forEach(id => {
    if (Date.now() - start > 200000) return;
    const k = kjente[id];
    if (k && (k[3] || Number(k[4]) >= 40)) return;   // funnet, eller gitt opp etter 40 forsøk
    let navn = k ? String(k[1]) : '', dato = k ? dag(k[2]) : '', url = '';
    try {
      if (!navn) {
        const html = UrlFetchApp.fetch('https://data2.bowling.no/terminliste/turneringer/' + id, { muteHttpExceptions: true }).getContentText().replace(/<!--[\s\S]*?-->/g, '');
        navn = ((html.match(/card-title[^>]*>([^<]{3,100})</) || [])[1] || '').trim();
        dato = ((html.match(/(\d{4}-\d\d-\d\d)/) || [])[1] || '');
      }
      if (navn && dato) {
        const enkel = navn.toLowerCase().replace(/[^a-z0-9]/g, ''), uten = navn.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
        const aar = [Number(dato.slice(0, 4)), Number(dato.slice(0, 4)) + 1];
        // BowlingRes-adressen er arrangørens egen kortform, så vi prøver også navnet uten «by …» og (Solør Open 2026 by WB Bowling -> soloropen2026)
        const ord = navn.split(/\s+/).filter(String), kort = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
        const byIdx = ord.findIndex((w, i) => i > 0 && /^by$/i.test(w)), uavBy = byIdx > 0 ? ord.slice(0, byIdx) : ord;
        const navnelister = [enkel, uten];
        const fold = (x, oe) => x.toLowerCase().replace(/ø/g, oe ? 'oe' : 'o').replace(/æ/g, 'ae').replace(/å/g, 'a');   // Solør -> solor (eller soloer)
        { const t = uavBy.join(' '); navnelister.push(fold(t, false), fold(t, true)); }   // aldri kortere prefiks: det kunne truffet en annen turnering med nesten likt navn
        navnelister.push(fold(navn, false), fold(navn, true));
        { const t = navn.replace(/\s*\([^)]*\)\s*/g, ' ').trim(); if (t !== navn) {
          navnelister.push(fold(t, false), fold(t, true));
          if (/\(\s*MC/i.test(navn)) for (let n = 1; n <= 9; n++) navnelister.push(fold(t, false) + 'mcnr' + n, fold(t, true) + 'mcnr' + n);   // arrangørens nummer er ikke alltid forbundets
        } }   // uten «(MC nr. 1)»: arrangøren bruker ofte kortnavnet
        const unike = navnelister.map(x => String(x).toLowerCase().replace(/[^a-z0-9]/g, '')).filter((x, i, l) => x && l.indexOf(x) === i);
        navnelister.length = 0; unike.forEach(x => navnelister.push(x));
        for (let i = 0; i < aar.length && !url; i++) for (let j = 0; j < navnelister.length && !url; j++) {
          const kandidat = 'https://www.bowlingres.no/turneringer/' + aar[i] + '/' + navnelister[j];
          const svar = UrlFetchApp.fetch(kandidat + '/resultater', { muteHttpExceptions: true });
          if (svar.getResponseCode() === 200 && /report\/segment\/\d+/.test(svar.getContentText())) url = kandidat;   // siden må ha resultater: en tom side med samme navn teller ikke
        }
      }
    } catch (feil) { console.log('Turnering ' + id + ': ' + feil); }
    if (k) { const nr = rader('Autoturn').findIndex(r => String(r[0]) === id) + 2; a.getRange(nr, 1, 1, 5).setValues([[id, ren(navn, 80), "'" + dato, url, Number(k[4]) + 1]]); }
    else a.appendRow([id, ren(navn, 80), "'" + dato, url, 1]);
  });
}
function oppdaterTurneringer() {
  const start = Date.now();
  try { finnTurneringer(); } catch (feil) { console.log('Finn turneringer: ' + feil); }
  let liste = JSON.parse(UrlFetchApp.fetch(SIDE_URL + 'rapporter.json').getContentText()).rapporter || [];
  liste = liste.concat(rapporter().filter(x => !liste.some(y => y.url === x.url)));   // pluss de styret har lagt inn på Admin-siden
  rader('Autoturn').filter(r => r[3]).forEach(r => { if (!liste.some(y => y.url === String(r[3]))) liste.push({ navn: String(r[1]), dato: dag(r[2]), url: String(r[3]) }); });
  const har = {};
  rader('Serier').forEach(r => har[String(r[0])] = true);
  const navn = {};
  rader('Snitt').forEach(r => navn[String(r[1]).toLowerCase()] = String(r[0]));
  const a = ark('Serier');
  let avbrutt = false;
  liste.forEach(rap => {
    if (Date.now() - start > 270000) { avbrutt = true; return; }
    let adresser = [{ url: rap.url, seg: '' }];
    if (/\/turneringer\/\d{4}\/[A-Za-z0-9_\-]+\/?$/.test(rap.url)) {   // hele turneringen: finn alle segmentene selv
      adresser = [];
      const grunn = rap.url.replace(/\/$/, '');
      ['/resultater', '/deltagere'].forEach(del => {
        try {
          const html = UrlFetchApp.fetch(grunn + del).getContentText();
          (html.match(/report\/segment\/\d+/g) || []).forEach(m => {
            const id = m.replace(/\D/g, '');
            if (!adresser.some(x => x.seg === id)) adresser.push({ url: grunn + '/report/segment/' + id + '/standard', seg: id });
          });
        } catch (feil) { console.log('Turnering ' + grunn + del + ': ' + feil); }
      });
    }
    console.log('Turnering ' + rap.navn + ': ' + adresser.length + ' segment(er) funnet, adresse ' + rap.url);
    adresser.forEach(ad => {
      const nøkkel = 'T:' + String(ad.url).replace(/^.*\/turneringer\//, '').replace(/[^A-Za-z0-9]+/g, '-');
      if (har[nøkkel]) { console.log('  allerede hentet: ' + ad.url); return; }
      try {
        const funnet = tolkRapport(UrlFetchApp.fetch(ad.url).getContentText());
        console.log('  ' + ad.url + ': ' + funnet.length + ' Solør-rader');
        funnet.forEach(x => a.appendRow([nøkkel, "'" + rap.dato, "'", ren(rap.navn + (x.segment ? ' – ' + x.segment : ''), 80), x.plass, ren((x.klasse ? 'Klasse ' + x.klasse + ', ' : '') + x.antall + ' spillere', 60), '', 0,
          navn[x.navn.toLowerCase()] || '', ren(x.navn, 80), "'" + x.spill.join(','), x.sum, 't']));
      } catch (feil) { console.log('Rapport ' + ad.url + ': ' + feil); }
    });
  });
  fortsettHvisIkkeFerdig('oppdaterTurneringer', avbrutt);
}
function fortsettHvisIkkeFerdig(funksjon, avbrutt) {   // tiden gikk ut før alt var hentet: start samme funksjon igjen om ett minutt (maks 8 ganger på rad)
  const egn = PropertiesService.getScriptProperties(), nøkkel = 'KJEDE_' + funksjon, n = Number(egn.getProperty(nøkkel) || 0);
  if (!avbrutt || n >= 8) { egn.deleteProperty(nøkkel); return; }
  egn.setProperty(nøkkel, String(n + 1));
  ScriptApp.newTrigger(funksjon).timeBased().after(60 * 1000).create();
  console.log('Ikke ferdig, fortsetter automatisk om ett minutt (' + (n + 1) + '/8)');
}
function tolkRapport(html) {   // nytt format (BowlingRes 2026): en <tbody> per spiller, flere serierader for innledende
  html = html.replace(/<!--[\s\S]*?-->/g, '');
  const seg = ((html.match(/>\s*([^<>]{3,120}?) - ([^<>]{3,80}?)\s*</) || [])[2] || '').trim();
  const ut = [];
  html.split(/(<table[\s\S]*?<\/table>)/).forEach((del, i, alle) => {
    if (!/^<table/.test(del)) return;
    const h = (alle[i - 1] || '').match(/<h2[^>]*>([\s\S]*?)<\/h2>/g);
    const klasse = h ? h[h.length - 1].replace(/<[^>]+>/g, '').trim() : '';
    const spillere = (del.match(/<tbody[\s\S]*?<\/tbody>/g) || []);
    spillere.forEach(tb => {
      const rader_ = tb.match(/<tr[\s\S]*?<\/tr>/g) || [];
      if (!rader_.length) return;
      const celler = rader_[0].match(/<td[\s\S]*?<\/td>/g) || [];
      const nc = celler.find(c => /<div/.test(c));
      if (!nc) return;
      const klubb = (nc.match(/<div[^>]*>([\s\S]*?)<\/div>/) || [])[1].replace(/<[^>]+>/g, '').trim();
      if (!/Solør/.test(klubb)) return;
      const navn = nc.replace(/<div[\s\S]*?<\/div>/, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const spill = [];
      rader_.forEach(r => { const re = /<span[^>]*>\s*(\d{1,3})\s*<\/span>/g; let m; while ((m = re.exec(r))) spill.push(Number(m[1])); });
      const plass = Number(celler[0].replace(/<[^>]+>/g, '').trim());
      if (spill.length < 1 || !navn) return;
      ut.push({ plass: plass || 0, klasse: klasse, antall: spillere.length, navn: navn, spill: spill, sum: spill.reduce((p, q) => p + q, 0), segment: seg });
    });
  });
  return ut.length ? ut : tolkRapportGammel(html);
}
function tolkRapportGammel(html) {   // en tabell per klasse; Solør-rader har klubb «Solør …» og serier fulgt av sum, snitt og total
  html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
  const ut = [];
  let klasse = '';
  html.split(/(<table[\s\S]*?<\/table>)/).forEach(del => {
    if (!/^<table/.test(del)) { const h = del.match(/<h[1-4][^>]*>\s*([^<]{1,30}?)\s*<\/h[1-4]>/g); if (h) klasse = h[h.length - 1].replace(/<[^>]+>/g, '').trim(); return; }
    const rader_ = (del.match(/<tr[\s\S]*?<\/tr>/g) || []).map(rad => (rad.match(/<t[dh][^>]*>[\s\S]*?<\/t[dh]>/g) || [])
      .map(x => x.replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/\s+/g, ' ').trim()));
    const hode = rader_.find(c => c.indexOf('Klubb') >= 0 && c.indexOf('Navn') >= 0);
    if (!hode) return;
    const kl = hode.indexOf('Klubb'), spillerrader = rader_.filter(c => c !== hode && c.length > kl + 4 && /^\d+$/.test(c[0]));
    spillerrader.forEach(c => {
      if (!/Solør/.test(c[kl])) return;
      let slutt = c.length;
      if (/^\d+$/.test(c[slutt - 1]) && /^\d+,\d+$/.test(c[slutt - 2]) && /^\d+$/.test(c[slutt - 3])) slutt -= 2; else if (/^\d+,\d+$/.test(c[slutt - 1])) slutt -= 1;
      const sum = Number(c[slutt - 1]), spill = c.slice(kl + 1, slutt - 1).filter(x => /^\d{1,3}$/.test(x)).map(Number);
      if (spill.length < 2 || spill.reduce((p, q) => p + q, 0) !== sum) return;
      const navn = c[2].replace(new RegExp('\\s*' + c[kl].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$'), '').trim();
      ut.push({ plass: Number(c[0]), klasse: klasse, antall: spillerrader.length, navn: navn, spill: spill, sum: sum });
    });
  });
  return ut;
}

// Legger til nye medlemmer fra klubbsiden hos forbundet. Sletter aldri, og rører ikke lisensstatus.
function oppdaterMedlemmer() {
  const funnet = tolkMedlemmer(UrlFetchApp.fetch(KLUBB_URL).getContentText());
  if (!funnet.length) throw new Error('Fant ingen medlemmer på klubbsiden');
  const rad = rader('Medlemmer');
  const fj = rader('Fjernede').map(r => ({ id: String(r[0]), navn: String(r[1]) }));
  funnet.filter(m => !rad.some(r => String(r[0]) === m.id || erSammeNavn(String(r[1]), m.navn)) && !fj.some(f => f.id === m.id || erSammeNavn(f.navn, m.navn)))
    .forEach(m => ark('Medlemmer').appendRow([m.id, ren(m.navn, 80), '']));
  kontaktTilVarsler();   // fanger opp kontaktinfo som er lagt inn direkte i arket
}
function tolkMedlemmer(html) {   // bare delen etter medlemsoverskriften, så styre og kontaktpersoner ikke telles
  const start = html.search(/har totalt/);
  if (start < 0) return [];
  const ut = {};
  const lenke = /<a\b[^>]*href="[^"]*\/spillere\/(\d+)"[^>]*>([\s\S]*?)<\/a>/g;
  let m;
  while ((m = lenke.exec(html.slice(start)))) {
    const navn = m[2].replace(/<[^>]+>/g, ' ').replace(/\d+/g, ' ').replace(/\s+/g, ' ').trim();
    if (navn) ut[m[1]] = { id: m[1], navn: navn };
  }
  return Object.keys(ut).map(k => ut[k]);
}

// ---------- Inngang ----------
function doGet(e) {   // bare det som uansett står åpent på nettsiden
  const del = e && e.parameter && e.parameter.del;
  if (del === 'avmeld') return ContentService.createTextOutput(avmeld(String(e.parameter.t || ''))).setMimeType(ContentService.MimeType.TEXT);
  if (del === 'sponsorer') return json({ ok: true, sponsorer: sponsorer() });
  if (del === 'nyheter') return json({ ok: true, nyheter: nyheter(true) });   // bare publiserte saker, uten bilder
  if (del === 'turfil') { const id = String(e.parameter.id || ''), ty = String(e.parameter.type || ''), f = /^t\d{6,16}$/.test(id) && TUR_TYPER.indexOf(ty) >= 0 ? turfil(id, ty) : ''; return json(f ? { ok: true, fil: f } : { ok: false }); }   // plakaten er offentlig uansett
  if (del === 'nyhetsbilde') { const b = nyhetsbilde(String(e.parameter.id || ''), true); return json(b ? { ok: true, bilde: b } : { ok: false }); }
  return json({ ok: true, klubb: klubbinfo(), turneringer: turneringer() });
}

function doPost(e) {
  const lås = LockService.getScriptLock();
  try {
    const p = (e && e.parameter) || {};
    if (p.nettside) return json({ ok: true });      // skjult felt som bare roboter fyller ut
    if (p.handling === 'spor') return json(spor(p)); // anonym trafikkmåling: ingen lås, så den aldri forsinker andre kall
    lås.waitLock(10000);
    return json(Object.assign({ ok: true }, p.handling ? handling(p) : skjemaInn(p)));
  } catch (feil) {
    console.error(feil);
    return json({ ok: false, melding: String(feil.message || feil) });
  } finally {
    lås.releaseLock();
  }
}

function handling(p) {
  switch (p.handling) {
    case 'medlem_hent': { const rolle = krev(p.kode, ['MEDLEMSKODE', 'UKKODE', 'STYREKODE']); return Object.assign({ rolle }, medlemsdata()); }
    case 'spiller_reg': krev(p.kode, ['MEDLEMSKODE', 'UKKODE', 'STYREKODE']); return spillerReg(p);
    case 'medlem_logg': return medlemLogg(p);   // innlogging med navn + personlig kode (ingen medlemskode nødvendig)
    case 'profil_lag': krev(p.kode, ['MEDLEMSKODE', 'UKKODE', 'STYREKODE']); return profilLag(p);
    case 'profil_logg': krev(p.kode, ['MEDLEMSKODE', 'UKKODE', 'STYREKODE']); profilSjekk(p); return {};
    case 'profil_endre': krev(p.kode, ['MEDLEMSKODE', 'UKKODE', 'STYREKODE']); return profilEndre(p);
    case 'profil_nullstill': krev(p.kode, ['STYREKODE']); return profilNullstill(p);
    case 'kontakt_hent': { krev(p.kode, ['MEDLEMSKODE', 'UKKODE', 'STYREKODE']); profilSjekk(p); const sv = kontaktSvar(pfId(p)); sv.kort = minKort(pfId(p)); return sv; }
    case 'kontakt_lagre': krev(p.kode, ['MEDLEMSKODE', 'UKKODE', 'STYREKODE']); profilSjekk(p); lagreKontakt(pfId(p), p.telefon, p.epost); return kontaktSvar(pfId(p));
    case 'medlem_fjern': krev(p.kode, ['STYREKODE']); return medlemFjern(p);
    case 'medlem_rydd': krev(p.kode, ['STYREKODE']); return medlemRydd(p);
    case 'import_medlemmer': krev(p.kode, ['STYREKODE']); return { resultat: importMedlemmer(p), oversikt: medlemsliste(), abonnenter: abonnentliste() };
    case 'kontakt_styre': krev(p.kode, ['STYREKODE']); lagreKontakt(pfId(p), p.telefon, p.epost); return { kontakter: kontaktliste(), spillere: spillerliste(), oversikt: medlemsliste(), abonnenter: abonnentliste() };
    case 'abonnent_ny': krev(p.kode, ['STYREKODE']); p.av = 'nei'; meldPåVarsler(p, true); return { abonnenter: abonnentliste(), oversikt: medlemsliste() };
    case 'abonnent_fjern': krev(p.kode, ['STYREKODE']); fjernAbonnent(p.epost); return { abonnenter: abonnentliste(), oversikt: medlemsliste() };
    case 'varsel_meld': krev(p.kode, ['MEDLEMSKODE', 'UKKODE', 'STYREKODE']); return meldPåVarsler(p);
    case 'kvittering': krev(p.kode, ['MEDLEMSKODE', 'UKKODE', 'STYREKODE']); return kvittering(p);
    case 'forfall': krev(p.kode, ['MEDLEMSKODE', 'UKKODE', 'STYREKODE']); return forfall(p);
    case 'dok_hent': return dokHent(p, krev(p.kode, ['MEDLEMSKODE', 'UKKODE', 'STYREKODE']));
    case 'trafikk_hent': krev(p.kode, ['STYREKODE']); return trafikkHent(p);
    case 'admin_hent': {
      const rolle = krev(p.kode, ['UKKODE', 'STYREKODE']);
      return rolle === 'UKKODE' ? { rolle: 'uk', uk: ukData() } : Object.assign({ rolle: 'styre', oversikt: medlemsliste(), dokumenter: dokumenter(), klubb: klubbinfo(), sponsorer: sponsorer(), turneringer: turneringer(), rapporter: rapporter(), meldinger: meldinger(), nyheter: nyheter(false), skribenter: skribenter(), kategorier: kategorier(), abonnenter: abonnentliste(), kontakter: kontaktliste(), spillere: spillerliste() }, styreData());
    }
    case 'uk_forfall': krev(p.kode, ['UKKODE']); ukForfall(Number(p.runde), ren(p.navn, 80), String(p.kan)); return { uk: ukData() };
    case 'uk_runde': krev(p.kode, ['UKKODE']); lagreRunde(Number(p.runde), String(p.dato)); return { uk: ukData() };
    case 'uk_lagre': krev(p.kode, ['UKKODE']); lagre(JSON.parse(p.data), p.publiser === 'ja'); return { uk: ukData() };
    case 'dok_last_opp': krev(p.kode, ['STYREKODE']); lastOpp(p); return { dokumenter: dokumenter() };
    case 'kort_lagre': krev(p.kode, ['STYREKODE']); lagreKort(p); return styreData();
    case 'kort_slett': krev(p.kode, ['STYREKODE']); ark('Kort').deleteRow(finnKort(p.navn).nr); return styreData();
    case 'kort_varsle': krev(p.kode, ['STYREKODE']); varsle(finnKort(p.navn)); return styreData();
    case 'lisens_sett': krev(p.kode, ['STYREKODE']); settLisens(p); return styreData();
    case 'klubb_lagre': krev(p.kode, ['STYREKODE']); return { klubb: lagreKlubb(p) };
    case 'turn_status': krev(p.kode, ['STYREKODE']); return { turneringer_status: turneringsStatus() };
    case 'rapport_lagre': krev(p.kode, ['STYREKODE']); lagreRapport(p); return { rapporter: rapporter() };
    case 'rapport_slett': krev(p.kode, ['STYREKODE']); slettRapport(p.id); return { rapporter: rapporter() };
    case 'sponsor_ny': krev(p.kode, ['STYREKODE']); nySponsor(p); return { sponsorer: sponsorer() };
    case 'sponsor_slett': krev(p.kode, ['STYREKODE']); slettSponsor(p.id); return { sponsorer: sponsorer() };
    case 'journalist': krev(p.kode, ['STYREKODE']); return journalist(p);
    case 'nyhet_lagre': krev(p.kode, ['STYREKODE']); return lagreNyhet(p);
    case 'nyhet_slett': krev(p.kode, ['STYREKODE']); slettNyhet(p.id); return { nyheter: nyheter(false), skribenter: skribenter(), kategorier: kategorier() };
    case 'nyhet_bilde': krev(p.kode, ['STYREKODE']); return { bilde: nyhetsbilde(String(p.id || ''), false) };
    case 'skribent_slett': krev(p.kode, ['STYREKODE']); slettSkribent(p.navn); return { skribenter: skribenter() };
    case 'melding_ny': krev(p.kode, ['STYREKODE']); nyMelding(p); return { meldinger: meldinger() };
    case 'melding_slett': krev(p.kode, ['STYREKODE']); slettMelding(p.id); return { meldinger: meldinger() };
    case 'turnering_lagre': { krev(p.kode, ['STYREKODE']); const bygg = lagreTurnering(p); return { turneringer: turneringer(), bygg }; }
    case 'turnering_slett': krev(p.kode, ['STYREKODE']); ark('Turneringer').deleteRow(turneringsrad(p.id)); slettTurfiler(p.id); return { turneringer: turneringer() };
    case 'dok_slett': krev(p.kode, ['STYREKODE']); slett(p.id); return { dokumenter: dokumenter() };
    case 'ung_hent': { const k = ungFinn(p.kode, p.gruppe); return Object.assign({ rolle: k.rolle, styre: !!k.styre, grupper: k.styre ? ungGrupper().filter(x => x.aktiv).map(x => ({ id: x.id, navn: x.navn })) : undefined }, ungData(k.g, '', p.periode)); }
    case 'ung_ny': { const k = ungFinn(p.kode, p.gruppe); return ungData(k.g, ungNy(p, k.g), p.periode); }
    case 'ung_inn': { const k = ungFinn(p.kode, p.gruppe); return ungData(k.g, ungInn(p, k.g).id, p.periode); }
    case 'ung_fullfor': { const k = ungFinn(p.kode, p.gruppe), s = ungInn(p, k.g); ungFullfor(k.g, s.id, p.utfordring); return ungData(k.g, s.id, p.periode); }
    case 'ung_serie': { const k = ungFinn(p.kode, p.gruppe), s = ungInn(p, k.g); ungLagreSerie(k.g, s.id, p.kast); return ungData(k.g, s.id, p.periode); }
    case 'ung_profil': { const k = ungFinn(p.kode, p.gruppe), s = ungInn(p, k.g); ungProfil(k.g, s.id, p); return ungData(k.g, s.id, p.periode); }
    case 'ung_klubber': { ungFinn(p.kode, p.gruppe); return { klubber: ungKlubber() }; }
    case 'ung_trener_hent': { const k = ungFinn(p.kode, p.gruppe); ungTrener(k); return ungTrenerData(k.g); }
    case 'ung_trener_slett': { const k = ungFinn(p.kode, p.gruppe); ungTrener(k); ungSlettSpiller(k.g.id, p.id); return ungTrenerData(k.g); }
    case 'ung_trener_pin': { const k = ungFinn(p.kode, p.gruppe); ungTrener(k); ungNyPin(k.g.id, p.id, p.pin); return ungTrenerData(k.g); }
    case 'ung_trener_bonus': { const k = ungFinn(p.kode, p.gruppe); ungTrener(k); ungBonus(k.g, p); return ungTrenerData(k.g); }
    case 'ung_trener_uke': { const k = ungFinn(p.kode, p.gruppe); ungTrener(k); ungUke(k.g, p.utfordring); return ungTrenerData(k.g); }
    case 'ung_trener_felles': { const k = ungFinn(p.kode, p.gruppe); ungTrener(k); ungFelles(k.g, p); return ungTrenerData(k.g); }
    case 'ung_trener_dag': { const k = ungFinn(p.kode, p.gruppe); ungTrener(k); return { liste: ungDagsliste(k.g) }; }
    case 'innlogging': return innlogging(p.kode);
    case 'ung_admin': krev(p.kode, ['STYREKODE']); return ungAdmin();
    case 'ung_gruppe_ny': krev(p.kode, ['STYREKODE']); return ungGruppeNy(p);
    case 'ung_gruppe_nykode': krev(p.kode, ['STYREKODE']); return ungGruppeNyKode(p);
    case 'ung_gruppe_aktiv': krev(p.kode, ['STYREKODE']); ungGruppeAktiv(p); return ungAdmin();
    case 'ung_gruppe_slett': krev(p.kode, ['STYREKODE']); ungGruppeSlett(p); return ungAdmin();
    case 'ung_utf_lagre': krev(p.kode, ['STYREKODE']); ungUtfLagre(p); return ungAdmin();
  }
  throw new Error('Ukjent handling');
}

function krev(gitt, roller) {
  const cache = CacheService.getScriptCache();
  const feil = Number(cache.get('feil') || 0);
  if (feil >= MAKS_FEIL_PER_TIME) throw new Error('For mange feil forsøk. Vent en time.');
  const egenskaper = PropertiesService.getScriptProperties();
  const rolle = roller.find(r => gitt && egenskaper.getProperty(r) === gitt);
  if (rolle) return rolle;
  cache.put('feil', String(feil + 1), 3600);
  throw new Error('Feil kode');
}

// ---------- Regneark ----------
function ark(navn) {   // lager arket selv hvis det mangler (nye funksjoner trenger da ikke nytt oppsett)
  const bok = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('ARKID'));
  return bok.getSheetByName(navn) || (ARK[navn] ? (bok.insertSheet(navn), bok.getSheetByName(navn).appendRow(ARK[navn]), bok.getSheetByName(navn)) : null);
}
function rader(navn) { return ark(navn).getDataRange().getValues().slice(1); }
function dag(v) {
  return v instanceof Date ? Utilities.formatDate(v, 'Europe/Oslo', 'yyyy-MM-dd') : String(v).replace(/^'/, '');
}
function ren(v, maks) {  // tekst uten formler, til regnearket
  return String(v || '').replace(/[\r\n\t]+/g, ' ').trim().replace(/^[=+\-@']+/, '').slice(0, maks);
}
function medlemmer() {
  return rader('Medlemmer').filter(r => r[1]).map(r => ({ navn: String(r[1]), lisens: String(r[2]).trim().toLowerCase() }))
    .sort((a, b) => a.navn.localeCompare(b.navn, 'nb'));
}
function runder() {
  return rader('Runder').map(r => ({ runde: Number(r[0]), dato: dag(r[1]) })).sort((a, b) => a.runde - b.runde);
}
function dokumenter() {
  return rader('Dokumenter').map(r => ({ id: String(r[0]), navn: String(r[1]), synlig: String(r[2]), opplastet: dag(r[3]) }));
}
function medlemsdata() {   // aldri utkast, forfall eller styredokumenter
  const s = utenFjernede(rader('Snitt')), rk = utenFjernede(rader('Ranking'));
  return {
    profilkoder: rader('Profilkoder').map(r => String(r[0])),   // bare hvem som har en personlig kode, aldri kodene
    meldinger: meldinger(),
    ranking: { dato: rk.length ? dag(rk[0][5]) : '', spillere: rk.map(r => ({ id: String(r[0]), navn: String(r[1]), rang: String(r[2]).replace(/^'/, ''), endring: String(r[3]).replace(/^'/, ''), poeng: String(r[4]).replace(/^'/, '') })) },
    medlemmer: medlemmer().map(m => m.navn), runder: runder(),
    uttak: rader('Uttak').filter(r => r[2]).map(r => JSON.parse(r[2])).sort((a, b) => a.runde - b.runde),
    snitt: { oppdatert: s.length ? dag(s[0][4]) : '', spillere: s.map(r => ({ id: String(r[0]), navn: String(r[1]), serier: r[2], snitt: String(r[3]).replace(/^'/, '') })) },
    dokumenter: dokumenter().filter(d => d.synlig === 'medlem'),
    reg: registreringsdata(),
    tidligere: utenFjernede(rader('Tidligere')).filter(r => r[0]).map(r => ({ id: String(r[0]), navn: String(r[1]) })),
    medlemsid: rader('Medlemmer').filter(r => r[0] && r[1]).map(r => ({ id: String(r[0]), navn: String(r[1]).replace(/^'/, '') })),   // så alle medlemmer finner navnet sitt i Min profil
    rankhist: rankhist(),
    serier: utenFjernede(rader('Serier'), 8).map(r => [String(r[0]), dag(r[1]), String(r[2]).replace(/^'/, ''), String(r[3]), Number(r[4]) || 0, String(r[5]), String(r[6]), Number(r[7]), String(r[8]), String(r[9]), String(r[10]).replace(/^'/, ''), Number(r[11]), String(r[12])])
  };
}

// ---------- Forfall og laguttak ----------
function forfall(p) {
  const navn = ren(p.navn, 80), runde = Number(p.runde);
  if (!medlemmer().some(m => m.navn === navn) || !runder().some(r => r.runde === runde)) throw new Error('Velg navn og runde');
  ark('Forfall').appendRow([runde, navn, p.kan === 'ja' ? 'ja' : 'nei', new Date().toISOString()]);
  return {};
}
function registreringsdata() {   // serier og pinner per sesong og type for alle spillere. Hele listene hentes per spiller (spillerReg).
  const cache = CacheService.getScriptCache(), lagret = cache.get('regdata');
  if (lagret) return JSON.parse(lagret);
  const per = {};
  utenFjernede(rader('Registreringer')).forEach(r => {
    const serier = Number(r[9]) || 0;
    if (!serier || !r[2]) return;
    const id = String(r[0]), ses = String(r[2]), t = String(r[6]) === 'NBF liga' ? 'l' : 't';
    const x = ((per[id] = per[id] || {})[ses] = per[id][ses] || { l: [0, 0], t: [0, 0] });
    x[t][0] += serier; x[t][1] += Number(r[8]) || 0;
  });
  const ut = { per: per };
  try { cache.put('regdata', JSON.stringify(ut), 21600); } catch (feil) { /* for stort for hurtiglageret */ }
  return ut;
}
function spillerReg(p) {   // alle registreringer for én spiller, alle sesonger
  const id = String(p.id || '');
  if (fjernedeIder()[id]) return { rader: [] };
  const ut = rader('Registreringer').filter(r => String(r[0]) === id && Number(r[9]) > 0)
    .map(r => [String(r[2]), dag(r[3]), String(r[4]), String(r[5]), String(r[6]), r[7] === '' ? '' : Number(r[7]), Number(r[8]) || 0, Number(r[9]) || 0, String(r[10]).replace(/^'/, '')]);
  ut.sort((a, b) => b[1].localeCompare(a[1]));
  return { rader: ut };
}
function rankhist() {
  const ut = {};
  utenFjernede(rader('Rankhist'), 1).forEach(r => { (ut[String(r[1])] = ut[String(r[1])] || []).push([dag(r[0]), Number(r[2])]); });
  Object.keys(ut).forEach(id => ut[id].sort((a, b) => a[0].localeCompare(b[0])));
  return ut;
}
function testSpilteRunder() {   // kjør og les loggen hvis «Uttak gjennom sesongen» er tom
  const u = spilteRunder(), navn = Object.keys(u).slice(0, 5);
  console.log(navn.length ? navn.map(n => n + ': ' + JSON.stringify(u[n])).join('\n') : 'Ingen spillere fikk runder');
}
let SPILT_INFO = { reg: 0, spillere: 0 };
function spilteRunder() {   // runder spilt denne sesongen per spiller og lag (Eliteserien, Solør 2-4), fra forbundets registreringer. Én runde teller én gang.
  const vinduer = [];   // runde, lag og datoene runden spilles mellom (kampenes egen dato brukes også, hvis den finnes)
  const kamper = JSON.parse(UrlFetchApp.fetch(SIDE_URL + 'kamper.json').getContentText()).kamper || [];
  kamper.forEach(k => {
    if (!k.runde) return;
    const fra = String(k.runde_fra || k.dato || '').slice(0, 10), til = String(k.runde_til || k.dato || '').slice(0, 10);
    [k.hjemme, k.borte].forEach(l => { if (/^Solør( [2-4])?$/.test(l) && fra) vinduer.push({ lag: l, runde: Number(k.runde), fra: fra, til: til || fra, dato: String(k.dato || '').slice(0, 10) }); });
  });
  const finnRunde = (lag, dato) => { const v = vinduer.find(x => x.lag === lag && (x.dato === dato || (dato >= x.fra && dato <= x.til))); return v ? v.runde : 0; };
  console.log('Spilte runder: ' + kamper.length + ' kamper i kamper.json, ' + vinduer.length + ' Solør-kamper med runde');
  const navnPaId = kjenteSpillere(), ut = {};
  let ubrukt = 0;
  const rader_ = [];   // {navn, kamplag, dato}
  utenFjernede(rader('Registreringer')).forEach(r => {
    if (Number(r[1]) !== SESONG || /veteran|ungdom|junior/i.test(String(r[4]))) return;
    const m = String(r[6]).match(/Solør(?: ([2-4]))?(?![0-9A-Za-zæøåÆØÅ])/);
    if (!m) return;
    rader_.push({ navn: navnPaId[String(r[0])], kamplag: m[1] ? 'Solør ' + m[1] : 'Solør', dato: dag(r[3]), turn: r[4] });
  });
  // Har kamplisten runder for laget, brukes de. Ellers telles spilledager som ligger tett (maks 4 dager mellom) som én runde, i rekkefølge.
  const klynger = {};
  ['Solør', 'Solør 2', 'Solør 3', 'Solør 4'].forEach(l => {
    if (vinduer.some(v => v.lag === l)) return;
    const d = Array.from(new Set(rader_.filter(x => x.kamplag === l).map(x => x.dato))).sort(), k = {};
    let nr = 0, forrige = null;
    d.forEach(x => { if (!forrige || (new Date(x) - new Date(forrige)) / 86400000 > 4) nr++; k[x] = nr; forrige = x; });
    klynger[l] = k;
  });
  rader_.forEach(x => {
    const runde = klynger[x.kamplag] ? klynger[x.kamplag][x.dato] : finnRunde(x.kamplag, x.dato);
    if (!runde) { ubrukt++; if (ubrukt <= 5) console.log('Ingen runde funnet for ' + x.kamplag + ' ' + x.dato + ' (' + x.turn + ')'); }
    if (!runde || !x.navn) return;
    const lag = x.kamplag === 'Solør' ? 'Eliteserien' : x.kamplag, l = (ut[x.navn] = ut[x.navn] || {})[lag] = ut[x.navn][lag] || [];
    if (l.indexOf(runde) < 0) l.push(runde);
  });
  SPILT_INFO = { reg: rader_.length, spillere: Object.keys(ut).length };
  console.log('Spilte runder: ' + rader_.length + ' registreringer, runder fra ' + (Object.keys(klynger).length ? 'spilledatoer for ' + Object.keys(klynger).join(', ') : 'kamplisten') + '; ' + Object.keys(ut).length + ' spillere med runder, ' + ubrukt + ' uten runde');
  return ut;
}
function ukData() {
  let spilt = {};
  try { spilt = spilteRunder(); } catch (feil) { console.log('Spilte runder: ' + feil); }
  const siste = {};   // siste melding fra hver spiller per runde gjelder
  rader('Forfall').forEach(r => siste[r[0] + '|' + r[1]] = { runde: Number(r[0]), navn: r[1], kan: r[2], tid: r[3] instanceof Date ? r[3].toISOString() : String(r[3]) });
  const uttak = {};
  rader('Uttak').forEach(r => uttak[r[0]] = { utkast: r[1] ? JSON.parse(r[1]) : null, publisert: r[2] ? JSON.parse(r[2]) : null });
  return { dokumenter: dokumenter().filter(d => d.synlig === 'uk' || d.synlig === 'medlem'), runder: runder(), spilt: spilt, versjon: '2027-01-02', spiltInfo: SPILT_INFO, uttak: uttak, forfall: Object.keys(siste).map(k => siste[k]), medlemmer: medlemmer() };
}
function leggInnGamleForfall() {   // engangskjøring: forfall meldt på Facebook før det nye systemet (runde 1-3, 2026). Trygt å kjøre flere ganger.
  const DATA = [
    { runde: 1, dato: '2026-09-18', navn: ['Anita Meiningen'] },
    { runde: 2, dato: '2026-10-03', navn: ['Bjørnar Sandberg'] },
    { runde: 3, dato: '2026-10-24', navn: ['Henrik Berntsen Svartholt', 'Arne Martin Frigård'] }
  ];
  const alle = medlemmer().map(m => m.navn);
  const sjekk = s => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const finn = n => {
    const a = alle.find(x => sjekk(x) === sjekk(n));
    if (a) return a;
    const d = sjekk(n).split(' '), fornavn = d[0], etternavn = d[d.length - 1];
    const treff = alle.filter(x => { const e = sjekk(x).split(' '); return e[0] === fornavn && e[e.length - 1] === etternavn; });
    return treff.length === 1 ? treff[0] : null;
  };
  const har = {};
  rader('Forfall').forEach(r => har[r[0] + '|' + r[1]] = true);
  DATA.forEach(d => {
    if (!runder().some(r => r.runde === d.runde)) { lagreRunde(d.runde, d.dato); console.log('Opprettet runde ' + d.runde + ' (' + d.dato + ')'); }
    d.navn.forEach(n => {
      const navn = finn(n);
      if (!navn) { console.log('FANT IKKE medlem: ' + n + ' (runde ' + d.runde + ') – legg inn på UK-siden'); return; }
      if (har[d.runde + '|' + navn]) { console.log('Finnes fra før: ' + navn + ' runde ' + d.runde); return; }
      ark('Forfall').appendRow([d.runde, navn, 'nei', new Date().toISOString()]);
      console.log('La inn: ' + navn + ' runde ' + d.runde);
    });
  });
}
function ukForfall(runde, navn, kan) {   // UK kan melde forfall for en spiller, gjøre om svaret eller fjerne det
  if (!medlemmer().some(m => m.navn === navn) || !runder().some(r => r.runde === runde)) throw new Error('Velg navn og runde');
  if (kan === 'fjern') {
    const a = ark('Forfall'), v = a.getDataRange().getValues();
    for (let i = v.length - 1; i >= 1; i--) if (Number(v[i][0]) === runde && String(v[i][1]) === navn) a.deleteRow(i + 1);
  } else if (kan === 'ja' || kan === 'nei') ark('Forfall').appendRow([runde, navn, kan, new Date().toISOString()]);
  else throw new Error('Ugyldig valg');
}
function lagreRunde(runde, dato) {   // runden alene (nummer og første spilledag), uten laguttak
  if (!(runde >= 1 && runde <= 30) || !/^\d{4}-\d\d-\d\d$/.test(dato)) throw new Error('Runde eller dato mangler');
  const r = rader('Runder').findIndex(x => Number(x[0]) === runde) + 2;
  if (r > 1) ark('Runder').getRange(r, 2).setValue("'" + dato); else ark('Runder').appendRow([runde, "'" + dato]);
}
function lagre(d, publiser) {
  const runde = Number(d.runde);
  if (!(runde >= 1 && runde <= 30) || !/^\d{4}-\d\d-\d\d$/.test(d.dato)) throw new Error('Runde eller dato mangler');
  const rent = { runde: runde, dato: d.dato, lag: (d.lag || []).slice(0, 16).map(l => ({
    lag: ren(l.lag, 40), kamp: ren(l.kamp, 80), spillere: (l.spillere || []).slice(0, 12).map(s => ren(s, 80)).filter(String),
    lagleder: ren(l.lagleder, 80), info: ren(l.info, 300) })).filter(l => l.spillere.length) };
  const radnr = navn => rader(navn).findIndex(r => Number(r[0]) === runde) + 2;
  const r = radnr('Runder');
  if (r > 1) ark('Runder').getRange(r, 2).setValue("'" + rent.dato); else ark('Runder').appendRow([runde, "'" + rent.dato]);
  const tekst = JSON.stringify(rent), u = radnr('Uttak');
  const nytt = publiser && (u < 2 || String(rader('Uttak')[u - 2][2]) !== tekst);
  if (u > 1) {
    ark('Uttak').getRange(u, 2).setValue(tekst);
    if (publiser) ark('Uttak').getRange(u, 3).setValue(tekst);
  } else ark('Uttak').appendRow([runde, tekst, publiser ? tekst : '']);
  if (nytt) sendUttaksvarsel(rent);
}
// Hver spiller får vite om han selv er tatt ut. Lagleder får hele laget. De andre får bare beskjed om at laget er klart.
function navnNokkel(n) { return String(n || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
function sendUttaksvarsel(rent) {
  try {
    const dato = rent.dato.split('-').reverse().join('.'), lenke = '\n\nSe hele laguttaket på medlemssiden: ' + SIDE_URL + 'medlem.html';
    let igjen = MailApp.getRemainingDailyQuota();
    const idPaNavn = {}; Object.entries(kjenteSpillere()).forEach(([id, n]) => { idPaNavn[navnNokkel(n)] = id; });
    const harKode = {}; rader('Profilkoder').forEach(r => { harKode[String(r[0])] = true; });
    const tlfPaNavn = {}; kontaktliste().forEach(k => { if (k.telefon) tlfPaNavn[navnNokkel(k.navn)] = k.telefon; });
    rader('Abonnenter').filter(r => r[3] === 'ja').forEach(r => {
      if (igjen <= 0) return;
      const mitt = navnNokkel(String(r[1]).replace(/^'/, ''));
      const kanSeTlf = !!(mitt && idPaNavn[mitt] && harKode[idPaNavn[mitt]]);   // telefonnummer bare til dem som har personlig kode
      const lag = mitt ? rent.lag.filter(l => l.spillere.some(s => navnNokkel(s) === mitt)) : [];
      if (!lag.length) return;   // bare de som er tatt ut får varsel om laguttaket
      let emne = 'Laget til runde ' + rent.runde + ' er klart', tekst = 'Laguttaket for runde ' + rent.runde + ' (' + dato + ') er lagt ut.' + lenke;
      if (lag.length) {
        emne = 'Du er tatt ut: runde ' + rent.runde;
        tekst = 'Du er tatt ut til runde ' + rent.runde + ' (' + dato + '):\n' + lag.map(l => '\n' + l.lag + (l.kamp ? ', ' + l.kamp : '')
          + (navnNokkel(l.lagleder) === mitt ? '\nDu er lagleder. Laget:\n' + l.spillere.map(s => ' - ' + s).join('\n') : '')
          + (l.lagleder && navnNokkel(l.lagleder) !== mitt ? '\nLagleder: ' + l.lagleder + (tlfPaNavn[navnNokkel(l.lagleder)] ? (kanSeTlf ? ', telefon ' + tlfPaNavn[navnNokkel(l.lagleder)] : ' (telefonnummeret ser du på medlemssiden når du har laget en personlig kode)') : '') : '') + (l.info ? '\n' + l.info : '')).join('\n') + lenke;
      }
      try {
        MailApp.sendEmail({ to: String(r[2]), name: 'Solør Bowlingklubb', replyTo: MOTTAKER, subject: emne,
          body: tekst + '\n\n— Solør Bowlingklubb\nMeld deg av varslene: ' + avmeldingslenke(String(r[0])) });
        igjen--;
      } catch (f) { console.error(f); }
    });
  } catch (f) { console.error(f); }
}

// ---------- Kvittering for månedskort: sendes til styret på e-post, lagres ikke ----------
function kvittering(p) {
  const navn = ren(p.navn, 80), epost = String(p.epost || '').trim(), merknad = ren(p.merknad, 300);
  const filnavn = ren(p.filnavn, 80), type = FILTYPER[filnavn.split('.').pop().toLowerCase()];
  if (!navn) throw new Error('Skriv navnet ditt');
  if (epost && !/^[^\s@,;=+'][^\s@,;]*@[^\s@,;]+\.[^\s@,;]+$/.test(epost)) throw new Error('Ugyldig e-postadresse');
  if (!type || !/^(pdf|png|jpe?g)$/i.test(filnavn.split('.').pop())) throw new Error('Last opp kvitteringen som bilde (JPG eller PNG) eller PDF');
  if (!p.data || p.data.length > 4500000) throw new Error('Filen er tom eller over 3 MB');
  const cache = CacheService.getScriptCache(), antall = Number(cache.get('antall') || 0);
  if (antall >= MAKS_PER_TIME) throw new Error('For mange innsendinger akkurat nå. Prøv igjen senere.');
  cache.put('antall', String(antall + 1), 3600);
  const tid = Utilities.formatDate(new Date(), 'Europe/Oslo', 'dd.MM.yyyy HH:mm');
  const post = { to: MOTTAKER, subject: 'Månedskort betalt: ' + navn,
    htmlBody: '<p><b>' + trygg(navn) + '</b> har betalt månedskort med Vipps til ' + VIPPSNUMMER + ' og sendt inn kvittering.</p>'
      + '<p>Mottatt ' + tid + '<br>E-post til påminnelse: ' + (epost ? trygg(epost) : 'ikke oppgitt') + (merknad ? '<br>Merknad: ' + trygg(merknad) : '') + '</p>'
      + '<p>Kontroller betalingen i Vipps og registrer kortet på Admin-siden (Månedskort).</p>',
    attachments: [Utilities.newBlob(Utilities.base64Decode(p.data), type, 'kvittering-' + navn.replace(/[^A-Za-zÆØÅæøå0-9]+/g, '-') + '.' + filnavn.split('.').pop().toLowerCase())] };
  if (epost) post.replyTo = epost;
  MailApp.sendEmail(post);
  return {};
}

// ---------- Dokumenter (filene deles aldri offentlig i Drive) ----------
function lastOpp(p) {
  const navn = ren(p.navn, 120), type = FILTYPER[navn.split('.').pop().toLowerCase()];
  if (!type) throw new Error('Bare PDF, Word, Excel og bilder');
  const synlig = p.synlig === 'medlem' ? 'medlem' : p.synlig === 'uk' ? 'uk' : 'styre';
  // samme filnavn og samme gruppe erstatter den gamle versjonen (slik at en oppdatert guide ikke blir liggende to ganger)
  dokumenter().filter(d => d.navn === navn && d.synlig === synlig).forEach(d => { try { slett(d.id); } catch (feil) { /* ignorer */ } });
  if (!p.data || p.data.length > 7000000) throw new Error('Filen er tom eller over 5 MB');
  const mappe = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('MAPPEID'));
  const fil = mappe.createFile(Utilities.newBlob(Utilities.base64Decode(p.data), type, navn));
  ark('Dokumenter').appendRow([fil.getId(), navn, synlig,
    "'" + Utilities.formatDate(new Date(), 'Europe/Oslo', 'yyyy-MM-dd')]);
}
function finnDok(id) {   // bare filer som står i listen kan hentes eller slettes
  const nr = dokumenter().findIndex(d => d.id === id);
  if (nr < 0) throw new Error('Fant ikke dokumentet');
  return { nr: nr + 2, dok: dokumenter()[nr] };
}
function dokHent(p, rolle) {
  const d = finnDok(p.id).dok;
  if (rolle !== 'STYREKODE' && d.synlig !== 'medlem' && !(d.synlig === 'uk' && rolle === 'UKKODE')) throw new Error('Ikke tilgang');
  const blob = DriveApp.getFileById(d.id).getBlob();
  return { navn: d.navn, type: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) };
}
function slett(id) {
  const f = finnDok(id);
  DriveApp.getFileById(id).setTrashed(true);
  ark('Dokumenter').deleteRow(f.nr);
}

// ---------- Månedskort og lisens (bare styret) ----------
function idag() { return Utilities.formatDate(new Date(), 'Europe/Oslo', 'yyyy-MM-dd'); }
function utløpsdato(kjøpt) {   // samme dato neste måned, 31. januar gir siste dag i februar
  const [å, m, d] = kjøpt.split('-').map(Number);
  const sisteDag = new Date(Date.UTC(å, m - 1 + KORT_MANEDER + 1, 0)).getUTCDate();
  return new Date(Date.UTC(å, m - 1 + KORT_MANEDER, Math.min(d, sisteDag))).toISOString().slice(0, 10);
}
function dagerTil(dato) { return Math.round((Date.parse(dato) - Date.parse(idag())) / 864e5); }
function kortliste() {
  return rader('Kort').map((r, i) => ({ nr: i + 2, navn: String(r[0]), epost: String(r[1]), kjopt: dag(r[2]),
    utloper: dag(r[3]), varslet: dag(r[4]), dager: dagerTil(dag(r[3])) }));
}
function styreData() { return { kort: kortliste().sort((a, b) => a.dager - b.dager), medlemmer: medlemmer(), profilkoder: profilkodeliste() }; }
function finnKort(navn) {
  const k = kortliste().find(x => x.navn === navn);
  if (!k) throw new Error('Fant ikke kortet');
  return k;
}
function lagreKort(p) {   // nytt kjøp for samme navn erstatter det gamle
  const navn = ren(p.navn, 80), epost = String(p.epost || '').trim(), kjøpt = String(p.kjopt || '');
  if (!navn) throw new Error('Skriv navnet');
  if (!/^\d{4}-\d\d-\d\d$/.test(kjøpt) || kjøpt > idag()) throw new Error('Velg kjøpsdato, ikke fram i tid');
  if (epost && !/^[^\s@,;=+'][^\s@,;]*@[^\s@,;]+\.[^\s@,;]+$/.test(epost)) throw new Error('Ugyldig e-postadresse');
  const gammel = kortliste().find(x => x.navn === navn);
  const rad = [navn, epost || (gammel ? gammel.epost : ''), "'" + kjøpt, "'" + utløpsdato(kjøpt), ''];
  if (gammel) rad.forEach((v, i) => ark('Kort').getRange(gammel.nr, i + 1).setValue(v));
  else ark('Kort').appendRow(rad);
}
function varsle(k) {
  if (!k.epost) throw new Error('Mangler e-post for ' + k.navn);
  const dato = k.utloper.split('-').reverse().join('.');
  const når = k.dager < 0 ? 'gikk ut ' + dato : k.dager === 0 ? 'går ut i dag' : k.dager === 1 ? 'går ut i morgen, ' + dato : 'går ut ' + dato;
  MailApp.sendEmail({ to: k.epost, name: 'Solør Bowlingklubb', replyTo: MOTTAKER,
    subject: 'Månedskortet ditt ' + (k.dager < 0 ? 'har gått ut' : 'går snart ut'),
    body: 'Hei ' + k.navn + '!\n\nMånedskortet ditt hos Solør Bowlingklubb ' + når + '.\n\n'
      + 'Vil du fornye, betal med Vipps til ' + VIPPSNUMMER + ' og skriv «Månedskort» og navnet ditt i meldingen.\n\n'
      + 'Hilsen Solør Bowlingklubb' });
  ark('Kort').getRange(k.nr, 5).setValue("'" + idag());
}
// Kjøres hver morgen. Varsler dagen før utløp (og på utløpsdagen hvis gårsdagen ble hoppet over).
function sendVarsler() {
  const lås = LockService.getScriptLock();
  lås.waitLock(30000);
  const feil = [];
  try {
    kortliste().filter(k => k.epost && !k.varslet && (k.dager === 0 || k.dager === 1))
      .forEach(k => { try { varsle(k); } catch (f) { feil.push(k.navn + ': ' + f.message); } });
  } finally {
    lås.releaseLock();
  }
  if (feil.length) throw new Error('Varsel ikke sendt til ' + feil.join('; '));   // Google melder fra på e-post
}
// Import av medlemsliste fra klubbadmin (leses i nettleseren til styret og sendes hit). Legger bare til; overskriver aldri noe som medlemmene selv har lagt inn.
function importMedlemmer(p) {
  let inn = []; try { inn = typeof p.rader === 'string' ? JSON.parse(p.rader) : p.rader; } catch (f) { throw new Error('Ugyldig data'); }
  if (!Array.isArray(inn)) inn = [];
  if (!inn.length) throw new Error('Fant ingen rader å importere');
  if (inn.length > 1000) throw new Error('For mange rader (maks 1000)');
  const rad = rader('Medlemmer'), ider = {}, alle = [], fj = rader('Fjernede').map(r => ({ id: String(r[0]), navn: String(r[1]) }));
  rad.forEach(r => { ider[String(r[0])] = true; alle.push({ id: String(r[0]), navn: String(r[1]) }); });
  const kt = {}; kontaktliste().forEach(k => { kt[k.id] = k; });
  const nye = [], ut = { nye: 0, fantes: 0, kontakt: 0, ugyldig: 0, utenId: 0, fjernet: 0 };
  inn.forEach(x => {
    const navn = ren(x.navn, 80), nokkel = navnNokkel(navn);
    if (!navn) return;
    let id = String(x.id || '').trim().replace(/[^\w-]/g, '').slice(0, 20);
    const treff = alle.filter(m => navnNokkel(m.navn) === nokkel), flere = treff.length ? treff : alle.filter(m => erSammeNavn(m.navn, navn));
    if (fj.some(f => (id && f.id === id) || erSammeNavn(f.navn, navn)) && !flere.length) { ut.fjernet++; return; }   // fjernet av styret
    if (flere.length === 1) { id = flere[0].id; ut.fantes++; }
    else if (id && ider[id]) { ut.fantes++; }
    else {
      if (!id) { id = 'k' + (rad.length + nye.length + 1000); ut.utenId++; }
      ider[id] = true; alle.push({ id, navn }); nye.push([id, navn, '']); ut.nye++;
    }
    if (p.kontakt === 'ja' && (x.tlf || x.epost) && !(kt[id] && (kt[id].telefon || kt[id].epost))) {
      try { lagreKontakt(id, x.tlf, x.epost, true); ut.kontakt++; } catch (f) { ut.ugyldig++; }
    }
  });
  if (nye.length) ark('Medlemmer').getRange(ark('Medlemmer').getLastRow() + 1, 1, nye.length, 3).setValues(nye);
  ut.varsler = ut.kontakt ? kontaktTilVarsler() : 0;
  return ut;
}
function settLisens(p) {
  const nr = rader('Medlemmer').findIndex(r => String(r[1]) === p.navn);
  if (nr < 0) throw new Error('Fant ikke medlemmet');
  ark('Medlemmer').getRange(nr + 2, 3).setValue(p.lisens === 'ja' || p.lisens === 'nei' ? p.lisens : '');
}

// ---------- Klubbinfo (åpen informasjon som styret kan endre) ----------
// Mottakeren av skjemaene (MOTTAKER øverst) kan med vilje ikke endres herfra.
function klubbinfo() {
  const lagret = PropertiesService.getScriptProperties().getProperty('KLUBBINFO');
  return Object.assign({}, DATA.klubb, lagret ? JSON.parse(lagret) : {});
}
// Hvert felt har en type. Et skjema på styresiden sender bare sine egne felt.
const FELT = {
  adresse: 'tekst', epost: 'epost', kontakt_navn: 'tekst', kontakt_tlf: 'tlf', styret: ['linjer', 15, 80], styret_kilde: 'kilde',
  sesong: 'tekst', kontingent: ['tabell', 15, 90], treningspriser: ['tabell', 15, 90], manedskort_pris: 'valgfri',
  ungdom_nar: 'tekst', ungdom_hvor: 'tekst', ungdom_pris: 'tekst', spond: 'lenke'
};
const TURNERINGSFELT = {
  vis: 'janei', navn: 'tekst', fra: 'dato', til: 'dato', dato_tekst: 'valgfri', sted: 'tekst', tekst: ['valgfrie_linjer', 6, 300],
  priser: ['valgfri_tabell', 12, 90], pamelding: 'valgfri_lenke', plakat: 'valgfri_lenke', oljeprofil: 'valgfri_lenke', kontakt: 'valgfri', tlf: 'valgfri_tlf'
};
function sjekkFelt(navn, verdi, regler) {
  const [type, antall, lengde] = [].concat((regler || FELT)[navn]);
  const feil = m => { throw new Error(m + ' (' + navn.replace(/_/g, ' ') + ')'); };
  const v = String(verdi || '').trim();
  if (type.indexOf('linjer') >= 0 || type.indexOf('tabell') >= 0) {
    const linjer = v.split('\n').map(x => ren(x, lengde)).filter(String);
    if (!linjer.length && type.indexOf('valgfri') < 0) feil('Feltet må fylles ut');
    if (linjer.length > antall) feil('Høyst ' + antall + ' linjer');
    if (type.indexOf('tabell') >= 0 && !linjer.every(x => /^[^:].*:\s*\S/.test(x))) feil('Skriv hver linje som «Tekst: pris»');
    return linjer.join('\n');
  }
  if (type === 'valgfri') return ren(v, 120);
  if (type === 'valgfri_tlf' && !v) return '';
  if (type === 'valgfri_tlf') return /^\+?[\d ]{8,18}$/.test(v) ? v : feil('Ugyldig telefonnummer');
  if (type === 'kilde') return v === 'data2' ? 'data2' : 'manuell';
  if (type === 'valgfri_lenke' && !v) return '';
  if (type === 'lenke' || type === 'valgfri_lenke') return sjekkLenke(v) || feil('Lenken må begynne med https://');
  if (type === 'epost') return /^[^\s@,;<>"?&]+@[^\s@,;<>"?&]+\.[a-zA-Z]{2,}$/.test(v) ? v : feil('Ugyldig e-postadresse');
  if (type === 'tlf') return /^\+?[\d ]{8,18}$/.test(v) ? v : feil('Ugyldig telefonnummer');
  if (type === 'dato') return /^\d{4}-\d\d-\d\d$/.test(v) ? v : feil('Velg en dato');
  if (type === 'janei') return v === 'nei' ? 'nei' : 'ja';
  return ren(v, 120) || feil('Feltet må fylles ut');
}
function sjekkLenke(v) { return v.length <= 300 && /^https:\/\/[^\s"'<>\\]+$/.test(v) ? v : ''; }
function lagreKlubb(p) {
  const k = klubbinfo();
  Object.keys(FELT).filter(n => p[n] !== undefined).forEach(n => k[n] = sjekkFelt(n, p[n]));
  const tekst = JSON.stringify(k);
  if (tekst.length > 8000) throw new Error('For mye tekst til sammen. Kort ned noen av feltene.');
  PropertiesService.getScriptProperties().setProperty('KLUBBINFO', tekst);
  return k;
}

// ---------- Turneringer (egne; terminlisten fra data2 kommer i tillegg) ----------
function turneringer() { return rader('Turneringer').filter(r => r[1]).map(r => JSON.parse(r[1])); }
function turneringsrad(id) {
  const nr = rader('Turneringer').findIndex(r => String(r[0]) === id);
  if (nr < 0) throw new Error('Fant ikke turneringen');
  return nr + 2;
}
const TUR_TYPER = ['plakat', 'olje', 'logo', 'lotteri', 'sp1', 'sp2', 'sp3', 'sp4'];
const TUR_BILDESTI = /^bilder\/[A-Za-z0-9_.\-]{1,80}\.(png|jpg|jpeg|webp)$/;   // bilder som allerede ligger på nettsiden (Solør Open fra før)
function lagreTurnering(p) {
  const eksisterende = p.id ? turneringer().find(x => x.id === p.id) : null;
  if (p.id && !eksisterende) throw new Error('Fant ikke turneringen');
  let nyId = Date.now();
  while (!p.id && turneringer().some(x => x.id === 't' + nyId)) nyId++;   // aldri samme id to ganger
  const t = { id: p.id || 't' + nyId };
  Object.keys(TURNERINGSFELT).forEach(n => t[n] = sjekkFelt(n, p[n], TURNERINGSFELT));
  if (t.til < t.fra) throw new Error('Siste dag er før første dag');
  const live = tolkLive(p, t);
  if (live) t.live = live;
  if (!p.id && turneringer().length >= 40) throw new Error('Slett gamle turneringer først');
  const gml = eksisterende || {};
  const bildesti = v => { const x = String(v || '').trim(); if (x && !TUR_BILDESTI.test(x)) throw new Error('Ugyldig bilde'); return x; };
  // Sponsorer og partnere (opptil fire), med plassnummer som også gir filnavnet
  const sponsorer = [];
  for (let i = 1; i <= 4; i++) {
    const navn = ren(p['sp' + i + '_navn'], 60);
    if (!navn) continue;
    const gs = (gml.sponsorer || []).find(x => x.slot === i) || {};
    const typ = ['Hovedsponsor', 'Partner', 'Sponsor'].indexOf(p['sp' + i + '_type']) >= 0 ? p['sp' + i + '_type'] : 'Sponsor';
    sponsorer.push({ slot: i, type: typ, navn, tekst: ren(p['sp' + i + '_tekst'], 200), fil: '', bilde: bildesti(p['sp' + i + '_bilde']), _g: gs.fil || '' });
  }
  if (p.lot_ja === 'ja') {
    t.lotteri = { tittel: ren(p.lot_tittel, 40) || 'Lotteri', tekst: ren(p.lot_tekst, 300), pris: 0, fil: '', bilde: bildesti(p.lot_bilde), _g: (gml.lotteri && gml.lotteri.fil) || '' };
    const pris = String(p.lot_pris || '').trim();
    if (pris && (!/^\d{1,4}$/.test(pris))) throw new Error('Pris per lodd må være et helt tall');
    t.lotteri.pris = +pris || 0;
  }
  t.logo_bilde = bildesti(p.logo_bilde);
  // Filer sjekkes før noe lagres, så en feil ikke gir en halvferdig turnering
  const fil = (type, verdi, gammel) => {
    if (verdi === undefined || verdi === '' || verdi === 'behold') return gammel || '';
    if (verdi === 'fjern') return '';
    const m = /^data:(image\/jpeg|image\/png|application\/pdf);base64,([A-Za-z0-9+\/=]+)$/.exec(String(verdi));
    const navn = { plakat: 'plakaten', olje: 'oljeprofilen', logo: 'logoen', lotteri: 'lotteribildet' }[type] || 'logoen til sponsoren';
    if (!m) throw new Error('Filen til ' + navn + ' må være et bilde' + (type === 'plakat' || type === 'olje' ? ' eller en PDF' : ''));
    if (m[1] === 'application/pdf' && type !== 'plakat' && type !== 'olje') throw new Error('Filen til ' + navn + ' må være et bilde');
    if (String(verdi).length > TURFIL_MAKS) throw new Error('Filen til ' + navn + ' er for stor. Prøv et mindre bilde' + (type === 'plakat' || type === 'olje' ? ', eller bruk en lenke' : ''));
    const start = { 'application/pdf': 'JVBERi0', 'image/jpeg': '/9j/', 'image/png': 'iVBORw0KGgo' }[m[1]];
    if (m[2].indexOf(start) !== 0) throw new Error('Filen til ' + navn + ' ser ikke ut som ' + (m[1] === 'application/pdf' ? 'en PDF' : 'et bilde'));
    return m[1] === 'application/pdf' ? 'pdf' : m[1] === 'image/png' ? 'png' : 'jpg';
  };
  const jobber = [];   // [type, ny verdi, ext, hadFil]
  const ta = (type, verdi, gammel) => { const ext = fil(type, verdi, gammel); jobber.push([type, verdi, ext, !!gammel]); return ext; };
  const plakat = ta('plakat', p.plakat_fil, gml.plakat_fil), olje = ta('olje', p.olje_fil, gml.olje_fil), logo = ta('logo', p.logo_fil, gml.logo_fil);
  if (plakat) t.plakat_fil = plakat;
  if (olje) t.olje_fil = olje;
  if (logo) t.logo_fil = logo;
  sponsorer.forEach(x => { x.fil = ta('sp' + x.slot, p['sp' + x.slot + '_fil'], x._g); delete x._g; });
  if (t.lotteri) { t.lotteri.fil = ta('lotteri', p.lot_fil, t.lotteri._g); delete t.lotteri._g; }
  t.sponsorer = sponsorer;
  // Filer som hører til sponsorplasser eller lotteri som er fjernet, slettes
  TUR_TYPER.forEach(ty => {
    const brukt = ty === 'lotteri' ? !!t.lotteri : /^sp\d$/.test(ty) ? sponsorer.some(x => 'sp' + x.slot === ty) : true;
    if (!brukt) { if (eksisterende) slettTurfil(t.id, ty); }
  });
  jobber.forEach(([type, verdi, ext, hadde]) => {
    if (verdi === 'fjern' || (!ext && hadde)) slettTurfil(t.id, type);
    else if (/^data:/.test(String(verdi || ''))) skrivTurfil(t.id, type, String(verdi));
  });
  if (p.id) ark('Turneringer').getRange(turneringsrad(p.id), 2).setValue(JSON.stringify(t));
  else {
    ark('Turneringer').appendRow([t.id, JSON.stringify(t)]);
    if (t.vis !== 'nei') sendTilAbonnenter('turneringer', 'Ny turnering: ' + t.navn, t.navn + (t.dato_tekst ? '\n' + t.dato_tekst : '') + (t.sted ? '\n' + t.sted : '') + '\n\nLes mer og meld deg på: ' + SIDE_URL + 'turneringer.html');
  }
  // Nye filer og endret live-oppsett må inn på nettsiden: be om ny bygging (ellers tar det til neste planlagte kjøring)
  const nyFil = v => /^data:|^fjern$/.test(String(v || ''));
  const endret = jobber.some(j => nyFil(j[1])) || !!live || !!(eksisterende && eksisterende.live);
  return endret ? startBygging() : 'ingen';
}

// Plakat og oljeprofil lastet opp i admin. Lagres i regnearket (som nyhetsbildene) og hentes inn på nettsiden ved neste bygging.
const TURFIL_CELLE = 45000, TURFIL_MAKS = 10 * TURFIL_CELLE;
function turfil(id, type) {
  const r = rader('Turfiler').find(x => String(x[0]) === id && String(x[1]) === type);
  return r ? r.slice(2).map(String).join('') : '';
}
function slettTurfil(id, type) {
  const alle = rader('Turfiler');
  for (let i = alle.length - 1; i >= 0; i--) if (String(alle[i][0]) === id && String(alle[i][1]) === type) ark('Turfiler').deleteRow(i + 2);
}
function slettTurfiler(id) { TUR_TYPER.forEach(ty => slettTurfil(id, ty)); }
function skrivTurfil(id, type, verdi) {
  slettTurfil(id, type);
  const celler = [];
  for (let i = 0; i < 10; i++) celler.push("'" + verdi.slice(i * TURFIL_CELLE, (i + 1) * TURFIL_CELLE));
  ark('Turfiler').appendRow([id, type].concat(celler));
}

// Live-resultater for en turnering: avhuking i admin. Alt utenom rapportlenkene er valgfritt.
function tolkLive(p, t) {
  if (p.live_ja !== 'ja') return null;
  const tall = (v, maks, navn) => {
    const x = String(v || '').trim();
    if (!x) return 0;
    if (!/^\d{1,3}$/.test(x) || +x > maks) throw new Error('Skriv et helt tall for ' + navn + ' (høyst ' + maks + ')');
    return +x;
  };
  const bowlingres = u => /^https:\/\/www\.bowlingres\.no\/turneringer\/[A-Za-z0-9_\-\/.]+$/.test(u);
  const linjer = String(p.live_rapporter || '').replace(/\r/g, '').split('\n').map(x => x.trim()).filter(String);
  if (!linjer.length) throw new Error('Live-resultater: legg inn lenken til resultatrapporten fra bowlingres.no, eller fjern avhukingen');
  if (linjer.length > 6) throw new Error('Live-resultater: høyst 6 rapporter');
  const rapporter = linjer.map((x, i) => {
    const m = /^(.*?)\s*:?\s*(https:\/\/\S+)$/.exec(x);
    if (!m || !bowlingres(m[2])) throw new Error('Live-resultater: hver linje må være en lenke fra www.bowlingres.no/turneringer/, eventuelt med «Tittel: » foran');
    return { tittel: ren(m[1].replace(/:\s*$/, ''), 40) || (linjer.length > 1 ? 'Resultater ' + (i + 1) : 'Resultater'), url: m[2] };
  });
  const live = { ja: true, rapporter, hoved: (rapporter.find(r => r.tittel !== 'Alle starter' && r.tittel !== 'Early Bird') || rapporter[0]).tittel,
    lenke: rapporter[0].url.replace(/\/report\/.*$/, '') };
  let vis = String(p.live_vis_til || '').trim();
  if (vis && !/^\d{4}-\d\d-\d\d$/.test(vis)) throw new Error('Live-resultater: dato for når de skjules, må være en gyldig dato');
  if (!vis) { const d = new Date(t.til + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 7); vis = d.toISOString().slice(0, 10); }
  live.vis_til = vis;
  const cut = {};
  [['Menn', 'menn'], ['Kvinner', 'kvinner']].forEach(([kj, n]) => {
    const topp = tall(p['live_' + n + '_topp'], 500, 'antall videre');
    if (!topp) return;
    cut[kj] = { topp, gateway: tall(p['live_' + n + '_gateway'], 50, 'turbo-plasser') };
    const direkte = tall(p['live_' + n + '_direkte'], 500, 'direkte videre');
    if (direkte) cut[kj].direkte = direkte;
  });
  if (Object.keys(cut).length) live.cut = cut;
  const turbo = {};
  [['Menn', 'menn'], ['Kvinner', 'kvinner']].forEach(([kj, n]) => {
    const v = String(p['live_turbo_' + n] || '').split(/[\s,]+/).filter(String);
    if (v.some(x => !/^([1-9]|1[0-2])$/.test(x))) throw new Error('Live-resultater: turboserier skrives som tall, for eksempel 2, 5');
    if (v.length) turbo[kj] = v.map(Number);
  });
  if (Object.keys(turbo).length) live.turbo = turbo;
  const ebUrl = String(p.live_eb_url || '').trim();
  if (ebUrl) {
    if (!bowlingres(ebUrl)) throw new Error('Live-resultater: Early Bird-lenken må være fra www.bowlingres.no/turneringer/');
    live.early_bird = { url: ebUrl, gateway: { Menn: tall(p.live_eb_menn, 50, 'Early Bird-plasser'), Kvinner: tall(p.live_eb_kvinner, 50, 'Early Bird-plasser') } };
  }
  const dd = String(p.live_desp_dato || '').trim(), dm = tall(p.live_desp_menn, 50, 'Desperado'), dk = tall(p.live_desp_kvinner, 50, 'Desperado');
  if (dm || dk) {
    if (dd && !/^\d{4}-\d\d-\d\d$/.test(dd)) throw new Error('Live-resultater: Desperado-datoen må være en gyldig dato');
    live.desperado = { dato: dd, Menn: dm, Kvinner: dk };
  }
  const merknad = ren(p.live_merknad, 300);
  if (merknad) live.merknad = merknad;
  return live;
}

// ---------- Meldinger fra styret (nyeste først; eldre blir stående som arkiv) ----------
function meldinger() {
  return rader('Meldinger').filter(r => r[0]).map(r => ({ id: String(r[0]), tittel: String(r[1]).replace(/^'/, ''), tekst: String(r[2]).replace(/^'/, ''), dato: dag(r[3]) })).reverse();
}
function nyMelding(p) {
  const tittel = ren(p.tittel, 100), tekst = String(p.tekst || '').replace(/\r/g, '').trim().slice(0, 3000);
  if (!tittel || !tekst) throw new Error('Skriv både overskrift og melding');
  if (meldinger().length >= 200) throw new Error('Slett gamle meldinger først');
  ark('Meldinger').appendRow(['m' + Date.now(), "'" + tittel, "'" + tekst, "'" + idag()]);
  sendTilAbonnenter('meldinger', 'Melding fra styret: ' + tittel, tekst + '\n\nDu finner alle meldinger på medlemssidene: ' + SIDE_URL + 'medlem.html');
}
function slettMelding(id) {
  const nr = rader('Meldinger').findIndex(r => String(r[0]) === String(id));
  if (nr < 0) throw new Error('Fant ikke meldingen');
  ark('Meldinger').deleteRow(nr + 2);
}

// ---------- Sponsorer (logoen lagres i regnearket, nedskalert i nettleseren) ----------
// ---------- Turneringsrapporter (serier hentes fra bowlingres.no) ----------
function rapporter() {
  return rader('Rapporter').filter(r => r[3]).map(r => ({ id: String(r[0]), navn: String(r[1]), dato: dag(r[2]), url: String(r[3]) }));
}
function lagreRapport(p) {
  const navn = ren(p.navn, 80), dato = String(p.dato || '').trim(), url = String(p.url || '').trim();
  if (!navn) throw new Error('Skriv navnet på turneringen');
  if (!/^\d{4}-\d\d-\d\d$/.test(dato)) throw new Error('Velg dato');
  if (!/^https:\/\/www\.bowlingres\.no\/turneringer\/[A-Za-z0-9_\-\/.]+$/.test(url)) throw new Error('Lenken må være en rapportside fra www.bowlingres.no/turneringer/');
  if (rapporter().some(x => x.url === url)) throw new Error('Lenken er allerede lagt inn');
  if (rapporter().length >= 300) throw new Error('Høyst 300 rapporter');
  ark('Rapporter').appendRow(['r' + Date.now(), navn, "'" + dato, url]);
  try { oppdaterTurneringer(); } catch (feil) { console.log('Rapport: ' + feil); }   // henter serier med en gang. Resten tar den nattlige kjøringen
}
function slettRapport(id) {
  const nr = rader('Rapporter').findIndex(r => String(r[0]) === id);
  if (nr < 0) throw new Error('Fant ikke rapporten');
  ark('Rapporter').deleteRow(nr + 2);
}

function sponsorer() {
  return rader('Sponsorer').filter(r => r[4]).map(r => ({ id: String(r[0]), navn: String(r[1]), nettside: String(r[2]), hoved: String(r[3]), bilde: String(r[4]) }));
}
function nySponsor(p) {
  const navn = ren(p.navn, 80), nettside = String(p.nettside_url || '').trim(), bilde = String(p.bilde || '');
  if (!navn) throw new Error('Skriv navnet på sponsoren');
  if (nettside && !sjekkLenke(nettside)) throw new Error('Nettadressen må begynne med https://');
  if (bilde.length > 49000 || !/^data:image\/(jpeg|png);base64,[A-Za-z0-9+\/=]+$/.test(bilde)) throw new Error('Ugyldig eller for stort bilde');
  if (sponsorer().length >= 40) throw new Error('Høyst 40 sponsorer');
  ark('Sponsorer').appendRow(['s' + Date.now(), navn, nettside, p.hoved === 'ja' ? 'ja' : 'nei', bilde]);
}
function slettSponsor(id) {
  const nr = rader('Sponsorer').findIndex(r => String(r[0]) === id);
  if (nr < 0) throw new Error('Fant ikke sponsoren');
  ark('Sponsorer').deleteRow(nr + 2);
}


// ---------- Nyheter skrevet på nettsiden ----------
// Saken lagres i arket «Nyheter» (bildet delt på opptil fem celler). Nettsiden bygges på nytt av GitHub, som henter publiserte saker herfra.
// Vil dere at publisering starter byggingen med en gang, legg to verdier i Script properties: GITHUB_TOKEN (fine-grained token med
// «Actions: Read and write» for bare dette repoet) og GITHUB_REPO (for eksempel solorbowlingklubb/solorbk). Uten dem tar det opptil tre timer.
const STANDARD_SKRIBENTER = ['Solør Bowlingklubb', 'Styret'];
const STANDARD_KATEGORIER = ['Klubbnytt', 'Liga', "5'er Cup", 'Turnering', 'Ungdom', 'Veteran'];
const BILDE_CELLE = 45000, BILDE_MAKS = 5 * BILDE_CELLE;
function skribenter() {
  const lagret = PropertiesService.getScriptProperties().getProperty('SKRIBENTER');
  const egne = lagret ? JSON.parse(lagret) : [];
  return { standard: STANDARD_SKRIBENTER, egne: egne };
}
function slettSkribent(navn) {
  const egne = skribenter().egne.filter(n => n !== String(navn));
  PropertiesService.getScriptProperties().setProperty('SKRIBENTER', JSON.stringify(egne));
}
function kategorier() {
  const brukt = rader('Nyheter').filter(r => r[1]).map(r => JSON.parse(r[1]).kategori);
  return STANDARD_KATEGORIER.concat(brukt.filter(k => STANDARD_KATEGORIER.indexOf(k) < 0).filter((k, i, a) => a.indexOf(k) === i));
}
function nyheter(bareOffentlige) {
  return rader('Nyheter').filter(r => r[1]).map(r => Object.assign(JSON.parse(r[1]), { tekst: String(r[2]).replace(/^'/, '') }))
    .filter(n => !bareOffentlige || n.status === 'publisert')
    .sort((a, b) => (b.dato + b.id).localeCompare(a.dato + a.id));
}
function nyhetsrad(id) {
  const nr = rader('Nyheter').findIndex(r => String(r[0]) === id);
  if (nr < 0) throw new Error('Fant ikke saken');
  return nr + 2;
}
function nyhetsbilde(id, bareOffentlig) {
  const r = rader('Nyheter').find(x => String(x[0]) === id);
  if (!r) return '';
  if (bareOffentlig && JSON.parse(r[1]).status !== 'publisert') return '';
  return r.slice(3, 8).map(String).join('');
}
// ---- KI-journalisten Stine Strike: skriver et utkast ut fra stikkordene til styret. Krever ANTHROPIC_API_KEY i Script properties. Lagrer ingenting. ----
const JOURNALIST_MODELL = 'claude-sonnet-5-5';
function journalist(p) {
  const emne = String(p.emne || '').replace(/\r/g, '').trim().slice(0, 4000);
  if (emne.length < 15) throw new Error('Skriv litt mer om hva saken skal handle om');
  const nokkel = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  if (!nokkel) throw new Error('Journalisten er ikke koblet til ennå. Legg API-nøkkelen inn som ANTHROPIC_API_KEY under Script properties i Apps Script.');
  const cache = CacheService.getScriptCache(), brukt = Number(cache.get('jour') || 0);
  if (brukt >= 15) throw new Error('For mange saker den siste timen. Prøv igjen senere.');
  cache.put('jour', String(brukt + 1), 3600);
  const lengde = { kort: 'ca. 80–120 ord', middels: 'ca. 150–250 ord', lang: 'ca. 300–400 ord' }[p.lengde] || 'ca. 150–250 ord';
  const system = 'Du er Stine Strike, journalist i Solør Bowlingklubb (Flisa, Norge). Du skriver nyhetssaker på norsk bokmål til klubbens nettside. '
    + 'VIKTIG: Bruk bare opplysninger som står i oppdraget. Du skal aldri finne på tall, resultater, plasseringer, navn, klokkeslett, steder, sitater eller datoer. '
    + 'Mangler du en opplysning, skriv uten den. Ingen sitater med mindre de står ordrett i oppdraget. Saklig, varm og kort tone, korte avsnitt, ingen utropstegn-spam og ingen emojis. '
    + 'Omtal deg aldri selv og nevn aldri KI. Svar BARE med ett JSON-objekt, uten ```, med feltene: '
    + '"tittel" (maks 90 tegn), "ingress" (1–2 setninger, maks 250 tegn), "tekst" (hovedtekst, ' + lengde + ', tom linje mellom avsnitt, "## " foran mellomtittel bare hvis teksten er lang), '
    + '"bildetekst" (maks 120 tegn), "kort" med "kicker" (maks 28 tegn, f.eks. kategori eller dato), "overskrift" (2–4 ord, maks 26 tegn, til bildet), '
    + '"sirkel_stor" (kort tall eller ord til sirkelen, maks 7 tegn, f.eks. 245 eller 18.30), "sirkel_liten" (maks 18 tegn, f.eks. Jenny Mathiesen) og "undertekst" (maks 60 tegn).';
  const svar = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'x-api-key': nokkel, 'anthropic-version': '2023-06-01' },
    payload: JSON.stringify({ model: JOURNALIST_MODELL, max_tokens: 2000, system: system,
      messages: [{ role: 'user', content: 'Dagens dato: ' + idag() + '.\nOppdrag fra styret:\n' + emne }] })
  });
  if (svar.getResponseCode() !== 200) throw new Error('Journalisten svarte ikke (kode ' + svar.getResponseCode() + '). Sjekk API-nøkkelen og at kontoen har saldo.');
  let tekst = '';
  try { tekst = JSON.parse(svar.getContentText()).content.map(x => x.text || '').join(''); } catch (f) { throw new Error('Uventet svar fra journalisten. Prøv igjen.'); }
  const a = tekst.indexOf('{'), b = tekst.lastIndexOf('}');
  let d;
  try { d = JSON.parse(tekst.slice(a, b + 1)); } catch (f) { throw new Error('Journalisten ga et svar jeg ikke kunne lese. Prøv igjen.'); }
  const kort = d.kort || {};
  const k = (v, m) => String(v || '').replace(/[\r\n]+/g, ' ').trim().slice(0, m);
  return { utkast: { tittel: k(d.tittel, 120), ingress: k(d.ingress, 400), tekst: String(d.tekst || '').replace(/\r/g, '').trim().slice(0, 6000), bildetekst: k(d.bildetekst, 160),
    kort: { kicker: k(kort.kicker, 30), overskrift: k(kort.overskrift, 30), sirkel_stor: k(kort.sirkel_stor, 8), sirkel_liten: k(kort.sirkel_liten, 20), undertekst: k(kort.undertekst, 64) } } };
}
function lagreNyhet(p) {
  const meta = { id: p.id || 'n' + Date.now() };
  const eksisterende = p.id ? nyheter(false).find(n => n.id === p.id) : null;
  if (p.id && !eksisterende) throw new Error('Fant ikke saken');
  meta.tittel = ren(p.tittel, 120);
  meta.ingress = String(p.ingress || '').replace(/\r/g, '').replace(/\n+/g, ' ').trim().slice(0, 400);
  const tekst = String(p.tekst || '').replace(/\r/g, '').trim();
  meta.kategori = ren(p.kategori, 30);
  meta.skribent = ren(p.skribent, 60);
  meta.storrelse = ['stor', 'normal', 'liten'].indexOf(p.storrelse) >= 0 ? p.storrelse : '';
  meta.dato = /^\d{4}-\d\d-\d\d$/.test(p.dato || '') ? p.dato : idag();
  meta.status = p.status === 'publisert' ? 'publisert' : 'utkast';
  meta.bildetekst = ren(p.bildetekst, 160);
  if (!meta.tittel) throw new Error('Skriv en overskrift');
  if (!meta.kategori) throw new Error('Velg kategori');
  if (!meta.skribent) throw new Error('Velg skribent');
  if (meta.status === 'publisert' && !tekst && !meta.ingress) throw new Error('Skriv ingress eller hovedtekst');
  if (tekst.length > 20000) throw new Error('Hovedteksten er for lang');
  let bilde = '';
  if (p.bilde === 'behold' || p.bilde === undefined) bilde = eksisterende ? nyhetsbilde(meta.id, false) : '';
  else if (p.bilde && p.bilde !== 'fjern') {
    if (p.bilde.length > BILDE_MAKS || !/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p.bilde)) throw new Error('Ugyldig eller for stort bilde');
    bilde = p.bilde;
  }
  meta.bilde = !!bilde;
  const egne = skribenter().egne;      // nye skribenter huskes til neste gang
  if (STANDARD_SKRIBENTER.indexOf(meta.skribent) < 0 && egne.indexOf(meta.skribent) < 0) {
    if (egne.length >= 12) throw new Error('Slett en skribent før du legger til flere');
    PropertiesService.getScriptProperties().setProperty('SKRIBENTER', JSON.stringify(egne.concat(meta.skribent)));
  }
  const celler = [];
  for (let i = 0; i < 5; i++) celler.push("'" + bilde.slice(i * BILDE_CELLE, (i + 1) * BILDE_CELLE));
  const rad = [meta.id, JSON.stringify(meta), "'" + tekst].concat(celler);
  if (eksisterende) ark('Nyheter').getRange(nyhetsrad(meta.id), 1, 1, 8).setValues([rad]);
  else {
    if (nyheter(false).length >= 300) throw new Error('Slett gamle saker først');
    ark('Nyheter').appendRow(rad);
  }
  const berørt = meta.status === 'publisert' || (eksisterende && eksisterende.status === 'publisert');
  return { nyheter: nyheter(false), skribenter: skribenter(), kategorier: kategorier(), id: meta.id, bygg: berørt ? startBygging() : 'ingen' };
}
function slettNyhet(id) {
  const n = nyheter(false).find(x => x.id === id);
  ark('Nyheter').deleteRow(nyhetsrad(id));
  if (n && n.status === 'publisert') startBygging();
}
function startBygging() {   // ber GitHub bygge nettsiden på nytt. Uten token tar det neste planlagte kjøring.
  const egenskaper = PropertiesService.getScriptProperties();
  const token = egenskaper.getProperty('GITHUB_TOKEN'), repo = egenskaper.getProperty('GITHUB_REPO');
  if (!token || !repo) return 'venter';
  try {
    const svar = UrlFetchApp.fetch('https://api.github.com/repos/' + repo + '/actions/workflows/kamper.yml/dispatches', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      payload: JSON.stringify({ ref: egenskaper.getProperty('GITHUB_REF') || 'main' }) });
    return svar.getResponseCode() === 204 ? 'startet' : 'venter';
  } catch (feil) { console.error(feil); return 'venter'; }
}

// Rask oppdatering av resultatene på turneringsdagen: GitHub kjører sin egen tidsplan så sjelden som hver halvtime. Med denne starter
// Google bygging hvert minutt (GitHub kjører én om gangen, så det blir omtrent hvert 2.–3. minutt) bare innenfor dato og tid under.
// Krever GITHUB_TOKEN og GITHUB_REPO i Script properties (samme som for nyheter). Valgfritt: RASK_DATO (åååå-mm-dd), RASK_FRA og RASK_TIL (tt:mm).
function startRaskOppdatering() {   // kjør én gang
  stoppRaskOppdatering();
  ScriptApp.newTrigger('raskOppdatering').timeBased().everyMinutes(1).create();
}
function stoppRaskOppdatering() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'raskOppdatering').forEach(t => ScriptApp.deleteTrigger(t));
}
function raskOppdatering() {
  const eg = PropertiesService.getScriptProperties(), nå = Utilities.formatDate(new Date(), 'Europe/Oslo', 'yyyy-MM-dd HH:mm');
  const dato = eg.getProperty('RASK_DATO') || '2026-12-20', fra = eg.getProperty('RASK_FRA') || '09:30', til = eg.getProperty('RASK_TIL') || '18:00';
  if (nå.slice(0, 10) !== dato || nå.slice(11) < fra || nå.slice(11) > til) return;
  startBygging();
}

// ---------- Skjemaer ----------
function skjemaInn(p) {
  const skjema = DATA.skjema.find(s => s.id === p.skjema);
  if (!skjema) throw new Error('Ukjent skjema');
  if (skjema.id !== 'kontakt' && skjema.id !== 'ungsoknad' && skjema.id !== 'provetime') krev(p.kode, ['MEDLEMSKODE', 'UKKODE', 'STYREKODE']);
  if (['kontakt', 'ungsoknad', 'provetime'].indexOf(skjema.id) >= 0 && erSpam(p)) return {};   // later som alt er ok, så roboter ikke tilpasser seg
  const felter = [];
  for (const [navn, etikett, type, påkrevd] of skjema.felt) {
    const verdi = String(p[navn] || '').trim().slice(0, 3000);
    if (påkrevd && !verdi) throw new Error('Mangler: ' + etikett);
    if (type === 'number' && verdi && !(tall(verdi) >= 0)) throw new Error('Ugyldig tall: ' + etikett);
    felter.push([etikett, verdi]);
  }
  if (skjema.id.indexOf('kjoring') === 0) {         // beløpet regnes ut her, ikke i nettleseren
    const km = tall(p.km) * DATA.sats;
    felter.push(['Km x ' + kr(DATA.sats), kr(km)], ['Totalsum', kr(km + tall(p.bom || '0'))]);
  }
  const cache = CacheService.getScriptCache();
  const antall = Number(cache.get('antall') || 0);
  if (antall >= MAKS_PER_TIME) throw new Error('For mange innsendinger akkurat nå. Prøv igjen senere.');
  cache.put('antall', String(antall + 1), 3600);
  send(skjema, felter, p);
  return {};
}

// Filter mot søppelpost i de åpne skjemaene. Treff blir stille forkastet og logget (se Kjøringer).
const SPAM_UTTRYKK = /unsubscribe|backlink|guest post|your (new )?website|your web ?site|search engine|seo (service|expert|audit)|crypto|bitcoin|casino|viagra|loan offer|free of charge|whatsapp\s*\+|reply with|adrianastudio|adriana-systems/i;
function erSpam(p) {
  const tekst = Object.keys(p).filter(k => k !== 'kode').map(k => String(p[k])).join(' ');
  let grunn = '';
  if (String(p.firma_nettside || '').trim()) grunn = 'skjult felt utfylt';
  else if (!(Number(p._t) > 0) || Date.now() - Number(p._t) < 4000) grunn = 'sendt for raskt eller uten tidsstempel';
  else if (SPAM_UTTRYKK.test(tekst)) grunn = 'søppelord';
  else if ((tekst.match(/https?:\/\/|www\./gi) || []).length >= 3) grunn = 'mange lenker';
  if (grunn) console.log('Søppelpost stoppet (' + p.skjema + '): ' + grunn + ' - ' + String(p.epost || p.navn || '').slice(0, 60));
  return !!grunn;
}

function send(skjema, felter, p) {
  const tid = Utilities.formatDate(new Date(), 'Europe/Oslo', 'dd.MM.yyyy HH:mm');
  const hvem = String(p.navn || [p.fornavn, p.etternavn].filter(String).join(' ') || p.sign || '')
    .replace(/[\r\n]+/g, ' ').replace(/undefined/g, '').trim().slice(0, 80);
  const html = '<html><head><meta charset="utf-8"></head><body style="font-family:Arial">'
    + '<h2>Solør Bowlingklubb: ' + trygg(skjema.tittel) + '</h2><p>Mottatt ' + tid + '</p>'
    + '<table border="1" cellpadding="6" style="border-collapse:collapse">'
    + felter.map(r => '<tr><td><b>' + trygg(r[0]) + '</b></td><td>' + trygg(r[1]).replace(/\n/g, '<br>') + '</td></tr>').join('')
    + '</table></body></html>';
  const pdf = Utilities.newBlob(html, 'text/html', 'skjema.html').getAs('application/pdf')
    .setName(skjema.id + ' ' + tid.replace(/[.: ]/g, '-') + '.pdf');
  const post = { to: MOTTAKER, subject: skjema.tittel + (hvem ? ' - ' + hvem : ''), htmlBody: html, attachments: [pdf] };
  if (/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(p.epost || '')) post.replyTo = p.epost;
  MailApp.sendEmail(post);
}

function tall(v) { return Number(String(v).replace(/\s/g, '').replace(',', '.')); }
function kr(n) { return n.toFixed(2).replace('.', ',') + ' kr'; }
function trygg(t) { return String(t).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'); }
// ---------- Nettstedstall (anonym trafikkmåling) ----------
// Lagrer bare: tidspunkt, side, knappetekst, enhetstype, hvor man kom fra og en tilfeldig økt-id som aldri lagres på enheten.
// Ingen IP-adresser, ingen informasjonskapsler, ingen navn. Styret ser bare summer i Admin → Nettstedstall.
function spor(p) {
  try {
    const nå = new Date(), minutt = Utilities.formatDate(nå, 'Europe/Oslo', 'yyyyMMddHHmm'), cache = CacheService.getScriptCache();
    const n = Number(cache.get('spor' + minutt) || 0);
    if (n > 240) return { ok: true };                       // vern mot oversvømmelse
    cache.put('spor' + minutt, String(n + 1), 120);
    let liste = JSON.parse(String(p.d || '[]')); if (!Array.isArray(liste)) return { ok: true };
    const tid = Utilities.formatDate(nå, 'Europe/Oslo', 'yyyy-MM-dd HH:mm:ss'), dato = tid.slice(0, 10);
    const okt = ren(p.o, 12), enhet = ['mobil', 'nettbrett', 'pc'].indexOf(p.e) >= 0 ? p.e : '', kilde = ren(p.k, 40);
    const a = ark('Trafikk');
    liste.slice(0, 12).forEach(x => {
      const type = x.t === 'k' ? 'k' : x.t === 'd' ? 'd' : 'v';
      const side = ren(x.s, 80).toLowerCase(); if (!side || /^(admin|uk)(\/|$)/.test(side)) return;
      a.appendRow([tid, dato, type, side, ren(x.e, 60), enhet, kilde, okt, Math.min(Math.max(Number(x.q) || 0, 0), 900)]);
    });
  } catch (f) { console.error('spor: ' + f); }
  return { ok: true };
}
function trafikkHent(p) {
  const dager = Math.min(Math.max(Number(p.dager) || 30, 1), 365);
  const alle = rader('Trafikk');
  const idag = Utilities.formatDate(new Date(), 'Europe/Oslo', 'yyyy-MM-dd');
  const dagerTilbake = n => Utilities.formatDate(new Date(Date.now() - n * 864e5), 'Europe/Oslo', 'yyyy-MM-dd');
  const fra = dagerTilbake(dager - 1), forrigeFra = dagerTilbake(2 * dager - 1);
  const nå = { v: 0, k: 0, okt: {} }, før = { v: 0, okt: {} }, perDag = {}, sider = {}, nyheter = {}, medlem = {}, klikk = {}, enhet = {}, kilde = {}, varighet = {};
  for (let i = dager - 1; i >= 0; i--) perDag[dagerTilbake(i)] = { v: 0, okt: {} };
  const tell = (m, k, e) => { if (!m[k]) m[k] = { n: 0, e: '', okt: {} }; m[k].n++; if (e) m[k].e = e; return m[k]; };
  alle.forEach(r => {
    const d = dag(r[1]); if (d < forrigeFra) return;
    const type = String(r[2]), side = String(r[3]), et = String(r[4]), okt = String(r[7]);
    if (d < fra) { if (type === 'v') { før.v++; før.okt[okt] = 1; } return; }
    if (type === 'v') {
      nå.v++; nå.okt[okt] = 1; if (perDag[d]) { perDag[d].v++; perDag[d].okt[okt] = 1; }
      const m = side.indexOf('sak/') === 0 ? nyheter : side.indexOf('medlem/') === 0 ? medlem : sider;
      tell(m, side, et).okt[okt] = 1;
      if (r[5]) enhet[r[5]] = (enhet[r[5]] || 0) + 1;
      if (r[6] && (!kilde[okt])) kilde[okt] = String(r[6]);
    } else if (type === 'k') { nå.k++; const k = tell(klikk, et + '\u0001' + side, ''); k.side = side; k.et = et; }
    else if (type === 'd') { const v = varighet[side] || (varighet[side] = { s: 0, n: 0 }); v.s += Number(r[8]) || 0; v.n++; }
  });
  const kildeSum = {}; Object.keys(kilde).forEach(o => { kildeSum[kilde[o]] = (kildeSum[kilde[o]] || 0) + 1; });
  const topp = (m, n) => Object.keys(m).map(k => ({ side: k, tittel: m[k].e, n: m[k].n, okter: Object.keys(m[k].okt).length, sek: varighet[k] ? Math.round(varighet[k].s / varighet[k].n) : 0 })).sort((x, y) => y.n - x.n).slice(0, n);
  return { dager, fra, til: idag, visninger: nå.v, okter: Object.keys(nå.okt).length, klikkTotalt: nå.k, forrige: { visninger: før.v, okter: Object.keys(før.okt).length },
    perDag: Object.keys(perDag).sort().map(d => ({ d, v: perDag[d].v, o: Object.keys(perDag[d].okt).length })),
    sider: topp(sider, 20), nyheter: topp(nyheter, 15), medlem: topp(medlem, 40),
    klikk: Object.keys(klikk).map(k => ({ knapp: klikk[k].et, side: klikk[k].side, n: klikk[k].n })).sort((x, y) => y.n - x.n).slice(0, 30),
    enhet, kilde: kildeSum, rader: alle.length };
}
function trafikkRydd() {   // valgfritt: kjør av og til for å fjerne rader eldre enn 400 dager
  const a = ark('Trafikk'), grense = Utilities.formatDate(new Date(Date.now() - 400 * 864e5), 'Europe/Oslo', 'yyyy-MM-dd');
  const d = a.getDataRange().getValues(); let slett = 0; for (let i = 1; i < d.length && dag(d[i][1]) < grense; i++) slett++;
  if (slett) a.deleteRows(2, slett); console.log('Fjernet ' + slett + ' gamle trafikkrader');
}

function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Kjør denne én gang i editoren for å gi tillatelse til e-post og få en prøve.
function prøveSending() {
  send(DATA.skjema[0], [['Melding', 'Dette er en prøve æøå.']], { navn: 'Test' });
}


// ---------- E-postvarsler: medlemmer melder seg selv på (med medlemskoden), alle e-poster har lenke for å melde seg av ----------
const MAKS_ABONNENTER = 300;
function avmeldingslenke(token) { return ScriptApp.getService().getUrl() + '?del=avmeld&t=' + encodeURIComponent(token); }
function meldPåVarsler(p, avStyret) {
  const epost = String(p.epost || '').trim().toLowerCase();
  if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/.test(epost) || epost.length > 120) throw new Error('Skriv en gyldig e-postadresse');
  const navn = ren(p.navn, 80), uttak = p.uttak === 'ja' ? 'ja' : 'nei', meld = 'ja', tur = p.turneringer === 'ja' ? 'ja' : 'nei';   // meldinger fra styret kan ikke velges bort
  const alle = rader('Abonnenter'), i = alle.findIndex(r => String(r[2]).toLowerCase() === epost);
  if (p.av === 'ja') {   // bare en tydelig avmelding fjerner adressen
    if (i >= 0) ark('Abonnenter').deleteRow(i + 2);
    noterAvmeldt(epost);
    return { varsler: 'av' };
  }
  let token;
  fjernAvmeldt(epost);
  if (i >= 0) { token = String(alle[i][0]); ark('Abonnenter').getRange(i + 2, 2, 1, 5).setValues([["'" + navn, epost, uttak, meld, tur]]); }
  else {
    if (alle.length >= MAKS_ABONNENTER) throw new Error('Listen er full. Si fra til styret.');
    token = Utilities.getUuid().replace(/-/g, '');
    ark('Abonnenter').appendRow([token, "'" + navn, epost, uttak, meld, tur, "'" + idag()]);
  }
  const valg = [uttak === 'ja' ? 'laguttak' : '', 'meldinger fra styret og klubben (alltid)', tur === 'ja' ? 'nye turneringer' : ''].filter(String).join(', ');
  try {
    MailApp.sendEmail({ to: epost, name: 'Solør Bowlingklubb', replyTo: MOTTAKER, subject: 'Du får nå varsler fra Solør Bowlingklubb',
      body: 'Hei' + (navn ? ' ' + navn : '') + '!\n\n' + (avStyret ? 'Styret har lagt deg til på varsellisten til Solør Bowlingklubb. ' : '') + 'Du får e-post om: ' + valg + '.\n\nVil du ikke ha flere varsler, eller endre valgene? Meld deg av her:\n' + avmeldingslenke(token) + '\n\nHilsen Solør Bowlingklubb' });
  } catch (f) { console.error(f); }
  return { varsler: 'på' };
}
function avmeld(token) {
  const alle = rader('Abonnenter'), i = token ? alle.findIndex(r => String(r[0]) === token) : -1;
  if (i < 0) return 'Du er ikke på varsellisten (eller er allerede meldt av).';
  noterAvmeldt(String(alle[i][2]));
  ark('Abonnenter').deleteRow(i + 2);
  return 'Du er meldt av varslene fra Solør Bowlingklubb. Du kan melde deg på igjen på medlemssidene.';
}
// type: 'uttak' | 'meldinger' | 'turneringer'. En feil her skal aldri hindre at selve lagringen går gjennom.
function sendTilAbonnenter(type, emne, tekst) {
  try {
    const kol = { uttak: 3, meldinger: 4, turneringer: 5 }[type];
    const mottakere = rader('Abonnenter').filter(r => type === 'meldinger' || r[kol] === 'ja');   // styremeldinger går til alle som har meldt seg på
    let igjen = MailApp.getRemainingDailyQuota();
    mottakere.forEach(r => {
      if (igjen <= 0) return;
      try {
        MailApp.sendEmail({ to: String(r[2]), name: 'Solør Bowlingklubb', replyTo: MOTTAKER, subject: emne,
          body: tekst + '\n\n— Solør Bowlingklubb\nMeld deg av varslene: ' + avmeldingslenke(String(r[0])) });
        igjen--;
      } catch (f) { console.error(f); }
    });
  } catch (f) { console.error(f); }
}


// ---------- Personlig kode (valgfri): hver spiller kan låse «Min profil». Lagres bare som saltet kontrollsum. Styret kan nullstille. ----------
const PROFILKODE_MIN = 4, PROFILKODE_MAKS = 40, PROFIL_FORSOK = 5;
function pfHex(b) { return b.map(x => ('0' + (x & 255).toString(16)).slice(-2)).join(''); }
function pfHash(salt, kode) {   // mange runder gjør gjetting tregt
  let h = salt + ':' + kode;
  for (let i = 0; i < 300; i++) h = pfHex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h + ':' + salt));
  return h;
}
function kjenteSpillere() {   // id -> navn, fra medlemslisten, snittlisten og tidligere spillere
  const k = {};
  ['Tidligere', 'Snitt', 'Medlemmer'].forEach(n => utenFjernede(rader(n)).forEach(r => { if (r[0] && r[1]) k[String(r[0])] = String(r[1]).replace(/^'/, ''); }));
  return k;
}
function pfId(p) {
  const id = String(p.id || '');
  if (!/^[\w-]{1,20}$/.test(id) || !kjenteSpillere()[id]) throw new Error('Ukjent spiller');
  return id;
}
function pfRad(id) { return rader('Profilkoder').findIndex(r => String(r[0]) === id); }
function pfNyKode(v) {
  const k = String(v || '');
  if (k.length < PROFILKODE_MIN || k.length > PROFILKODE_MAKS) throw new Error('Koden må være minst ' + PROFILKODE_MIN + ' tegn');
  return k;
}
function profilkodeliste() {
  const k = kjenteSpillere();
  return rader('Profilkoder').map(r => ({ id: String(r[0]), navn: k[String(r[0])] || String(r[0]), opprettet: dag(r[3]) }))
    .sort((a, b) => a.navn.localeCompare(b.navn, 'nb'));
}
function profilLag(p) {
  const id = pfId(p), ny = pfNyKode(p.ny);
  if (pfRad(id) >= 0) throw new Error('Det finnes allerede en personlig kode for denne spilleren. Har du glemt den, be styret nullstille den.');
  if (rader('Profilkoder').length >= 500) throw new Error('Listen er full. Si fra til styret.');
  const salt = Utilities.getUuid().replace(/-/g, '');
  ark('Profilkoder').appendRow([id, salt, pfHash(salt, ny), "'" + idag()]);
  return { profilkoder: rader('Profilkoder').map(r => String(r[0])) };
}
function profilSjekk(p) {
  const id = pfId(p), cache = CacheService.getScriptCache(), nokkel = 'pf' + id, feil = Number(cache.get(nokkel) || 0);
  if (feil >= PROFIL_FORSOK) throw new Error('For mange forsøk. Vent en time, eller be styret nullstille koden.');
  const i = pfRad(id);
  if (i < 0) throw new Error('Spilleren har ingen personlig kode');
  const r = rader('Profilkoder')[i];
  if (pfHash(String(r[1]), String(p.pkode || '')) !== String(r[2])) { cache.put(nokkel, String(feil + 1), 3600); throw new Error('Feil personlig kode'); }
  cache.remove(nokkel);
}
function medlemLogg(p) {
  // Navn + personlig kode gir medlemskoden tilbake. Strengt begrenset: maks 20 feil totalt per time, og 5 per spiller.
  const cache = CacheService.getScriptCache(), feil = Number(cache.get('pflogin') || 0);
  if (feil >= 20) throw new Error('For mange forsøk. Bruk medlemskoden fra klubben, eller prøv igjen om en time.');
  const n = navnNokkel(p.navn), kjente = kjenteSpillere();
  const id = n ? Object.keys(kjente).find(i => navnNokkel(kjente[i]) === n && pfRad(i) >= 0) : '';
  try {
    if (!id) throw new Error('Feil navn eller personlig kode');
    profilSjekk({ id: id, pkode: p.pkode });
  } catch (f) {
    cache.put('pflogin', String(feil + 1), 3600);
    throw new Error(/For mange/.test(f.message) ? f.message : 'Feil navn eller personlig kode. Har du glemt koden, ber du styret nullstille den.');
  }
  const kode = PropertiesService.getScriptProperties().getProperty('MEDLEMSKODE');
  if (!kode) throw new Error('Innlogging er ikke satt opp');
  return { kode: kode };
}
function profilEndre(p) {
  profilSjekk({ id: p.id, pkode: p.gammel });
  const id = pfId(p), ny = pfNyKode(p.ny), salt = Utilities.getUuid().replace(/-/g, ''), i = pfRad(id);
  ark('Profilkoder').getRange(i + 2, 2, 1, 2).setValues([[salt, pfHash(salt, ny)]]);
  return {};
}
function profilNullstill(p) {
  const id = String(p.id || ''), i = pfRad(id);
  if (i < 0) throw new Error('Spilleren har ingen personlig kode');
  ark('Profilkoder').deleteRow(i + 2);
  CacheService.getScriptCache().remove('pf' + id);
  let varslet = false;   // spilleren får e-post om at koden er nullstilt (selve koden står aldri i e-posten)
  try {
    const kon = kontaktliste().find(x => x.id === id);
    if (kon && kon.epost) {
      MailApp.sendEmail({ to: kon.epost, name: 'Solør Bowlingklubb', replyTo: MOTTAKER, subject: 'Den personlige koden din er nullstilt',
        body: 'Hei ' + kon.navn + '!\n\nStyret i Solør Bowlingklubb har nullstilt den personlige koden din på nettsiden.\n\n'
          + 'Åpne Min profil på ' + SIDE_URL + ' neste gang du logger inn, så kan du lage en ny kode.\n\n'
          + 'Visste du ikke om dette, eller mistenker du at noen andre har brukt koden din? Svar på denne e-posten, så ser styret på det.\n\nHilsen Solør Bowlingklubb' });
      varslet = true;
    }
  } catch (feil) { console.log('Varsel om nullstilt kode: ' + feil); }
  return Object.assign({ profilkoder: profilkodeliste(), varslet: varslet }, styreData());
}

// Styret kan legge folk til og fjerne dem. Listen med e-postadresser vises bare for styret.
function abonnentliste() {
  return rader('Abonnenter').map(r => ({ navn: String(r[1]).replace(/^'/, ''), epost: String(r[2]), uttak: String(r[3]), turneringer: String(r[5]), opprettet: dag(r[6]) }))
    .sort((a, b) => (a.navn || a.epost).localeCompare(b.navn || b.epost, 'nb'));
}
function fjernAbonnent(epost) {
  const e = String(epost || '').trim().toLowerCase(), i = rader('Abonnenter').findIndex(r => String(r[2]).toLowerCase() === e);
  if (i < 0) throw new Error('Fant ikke adressen');
  ark('Abonnenter').deleteRow(i + 2);
  noterAvmeldt(e);
}
function noterAvmeldt(epost) {
  const e = String(epost || '').trim().toLowerCase();
  if (e && !rader('Avmeldte').some(r => String(r[0]).toLowerCase() === e)) ark('Avmeldte').appendRow(["'" + e, "'" + idag()]);
}
function fjernAvmeldt(epost) {
  const e = String(epost || '').trim().toLowerCase(), i = rader('Avmeldte').findIndex(r => String(r[0]).toLowerCase() === e);
  if (i >= 0) ark('Avmeldte').deleteRow(i + 2);
}
// Alle som har e-post i kontaktinfoen legges automatisk på varsellisten (laguttak). De kan melde seg av med lenken i hver e-post,
// og de som har meldt seg av (eller er fjernet av styret) legges ikke inn igjen. Kjøres ved lagring, ved import og hver natt.
function kontaktTilVarsler() {
  try {
    const abo = {}, av = {}, navn = kjenteSpillere();
    rader('Abonnenter').forEach(r => { abo[String(r[2]).toLowerCase()] = true; });
    rader('Avmeldte').forEach(r => { av[String(r[0]).replace(/^'/, '').toLowerCase()] = true; });
    let lagt = 0;
    rader('Kontakt').forEach(r => {
      const ep = String(r[2]).replace(/^'/, '').trim().toLowerCase();
      if (!ep || abo[ep] || av[ep] || MailApp.getRemainingDailyQuota() < 5) return;
      try { meldPåVarsler({ navn: navn[String(r[0])] || '', epost: ep, uttak: 'ja', turneringer: 'nei' }, true); abo[ep] = true; lagt++; } catch (f) { console.error(f); }
    });
    return lagt;
  } catch (f) { console.error(f); return 0; }
}
// Samme person med flere etternavn: samme fornavn og samme siste etternavn, og det korteste navnet står i det lengste i samme rekkefølge.
// «Jan Cato Sparby» og «Jan Ivar Sparby» er ikke samme person.
function erSammeNavn(a, b) {
  const x = navnNokkel(a).split(' ').filter(String), y = navnNokkel(b).split(' ').filter(String);
  if (!x.length || !y.length) return false;
  if (x.join(' ') === y.join(' ')) return true;
  const k = x.length <= y.length ? x : y, l = x.length <= y.length ? y : x;
  if (k.length < 2 || k[0] !== l[0] || k[k.length - 1] !== l[l.length - 1]) return false;
  let i = 0; l.forEach(t => { if (i < k.length && t === k[i]) i++; });
  return i === k.length;
}
function duplikater() {
  const m = rader('Medlemmer').map((r, i) => ({ id: String(r[0]), navn: String(r[1]).replace(/^'/, ''), lisens: String(r[2]).trim().toLowerCase(), rad: i + 2 })).filter(x => x.navn);
  const kjent = {}; ['Snitt', 'Ranking'].forEach(n => rader(n).forEach(r => { if (r[0]) kjent[String(r[0])] = true; }));
  const brukt = {}, ut = [];
  m.forEach((a, i) => {
    if (brukt[i]) return;
    const gr = [i]; m.forEach((b, j) => { if (j > i && !brukt[j] && erSammeNavn(a.navn, b.navn)) gr.push(j); });
    if (gr.length < 2 || !gr.every(x => gr.every(y => x === y || erSammeNavn(m[x].navn, m[y].navn)))) return;
    if (m.some((b, j) => !gr.includes(j) && gr.some(x => erSammeNavn(m[x].navn, b.navn)))) return;   // uklart: kan være flere personer
    gr.forEach(x => { brukt[x] = true; });
    const poeng = x => (kjent[x.id] ? 4 : 0) + (/^k\d+$/.test(x.id) ? 0 : 2) + (x.lisens ? 1 : 0);
    const l = gr.map(x => m[x]).sort((p, q) => poeng(q) - poeng(p) || p.rad - q.rad);
    ut.push({ behold: l[0], fjern: l.slice(1) });
  });
  return ut;
}
function fjernedeIder() { const f = {}; rader('Fjernede').forEach(r => { if (r[0]) f[String(r[0])] = true; }); return f; }
function utenFjernede(l, kol) { const f = fjernedeIder(); return l.filter(r => !f[String(r[kol || 0])]); }   // fjernede medlemmer vises ikke noe sted
function ryddEtterFjernet(id, navn, ogsåVarsler) {   // styret har fjernet medlemmet: bort fra snitt, ranking, historikk, kort, forfall og (om ønsket) varsellisten
  const ep = (kontaktliste().find(k => k.id === id) || {}).epost || '';
  ['Snitt', 'Ranking', 'Tidligere', 'Registreringer'].forEach(n => fjernRader(n, id));
  const rh = rader('Rankhist'); for (let i = rh.length - 1; i >= 0; i--) if (String(rh[i][1]) === id) ark('Rankhist').deleteRow(i + 2);
  const nk = navnNokkel(String(navn).replace(/^'/, ''));
  [['Kort', 0], ['Forfall', 1]].forEach(([n, kol]) => { const l = rader(n); for (let i = l.length - 1; i >= 0; i--) if (navnNokkel(String(l[i][kol]).replace(/^'/, '')) === nk) ark(n).deleteRow(i + 2); });
  if (ogsåVarsler) {
    const ab = rader('Abonnenter');
    for (let i = ab.length - 1; i >= 0; i--) {
      const e = String(ab[i][2]).toLowerCase();
      if (navnNokkel(String(ab[i][1]).replace(/^'/, '')) === nk || (ep && e === ep.toLowerCase())) {
        if (e && !rader('Avmeldte').some(r => String(r[0]).toLowerCase() === e)) ark('Avmeldte').appendRow([e, "'" + idag()]);   // legges ikke inn igjen automatisk
        ark('Abonnenter').deleteRow(i + 2);
      }
    }
  }
  try { CacheService.getScriptCache().remove('regdata'); } catch (feil) { /* ignorer */ }
}
function fjernRader(arkNavn, id) {
  const l = rader(arkNavn); for (let i = l.length - 1; i >= 0; i--) if (String(l[i][0]) === id) ark(arkNavn).deleteRow(i + 2);
}
function medlemFjern(p) {
  const id = String(p.id || ''), r = rader('Medlemmer').find(x => String(x[0]) === id);
  if (!r) throw new Error('Fant ikke medlemmet');
  ark('Fjernede').appendRow([id, "'" + String(r[1]).replace(/^'/, '')]);
  ryddEtterFjernet(id, String(r[1]), true);   // før kontaktinfoen slettes, så e-posten kan fjernes fra varsellisten
  fjernRader('Medlemmer', id); fjernRader('Kontakt', id); fjernRader('Profilkoder', id);
  return { oversikt: medlemsliste(), spillere: spillerliste(), kontakter: kontaktliste(), abonnenter: abonnentliste() };
}
function medlemRydd(p) {
  const d = duplikater();
  if (p.utfor !== 'ja') return { forslag: d.map(g => ({ behold: g.behold.navn, fjern: g.fjern.map(x => x.navn) })) };
  d.forEach(g => {
    const k = g.behold;
    g.fjern.forEach(f => {
      if (!k.lisens && f.lisens) { const i = rader('Medlemmer').findIndex(r => String(r[0]) === k.id); if (i >= 0) ark('Medlemmer').getRange(i + 2, 3).setValue(f.lisens); k.lisens = f.lisens; }
      ['Kontakt', 'Profilkoder'].forEach(n => {   // kontaktinfo og personlig kode flyttes over hvis den som beholdes ikke har egen
        const l = rader(n), fi = l.findIndex(r => String(r[0]) === f.id);
        if (fi >= 0 && !l.some(r => String(r[0]) === k.id)) ark(n).getRange(fi + 2, 1).setValue(k.id);
      });
      ark('Fjernede').appendRow([f.id, "'" + f.navn]);
      ryddEtterFjernet(f.id, f.navn, false);
      fjernRader('Medlemmer', f.id); fjernRader('Kontakt', f.id); fjernRader('Profilkoder', f.id);
    });
  });
  return { sammenslatt: d.length, oversikt: medlemsliste(), spillere: spillerliste(), kontakter: kontaktliste() };
}
function medlemsliste() {   // oversikt for styret: lisens, månedskort, personlig kode, kontaktinfo og om medlemmet er på varsellisten
  const kt = {}; kontaktliste().forEach(k => { kt[k.id] = k; });
  const koder = {}; rader('Profilkoder').forEach(r => { koder[String(r[0])] = true; });
  const kort = {}; kortliste().forEach(k => { kort[navnNokkel(k.navn)] = k; });
  const abo = {}; rader('Abonnenter').forEach(r => { abo[String(r[2]).toLowerCase()] = true; });
  return rader('Medlemmer').filter(r => r[1]).map(r => {
    const id = String(r[0]), navn = String(r[1]).replace(/^'/, ''), k = kt[id] || {}, kk = kort[navnNokkel(navn)];
    return { id, navn, lisens: String(r[2]).trim().toLowerCase(), telefon: k.telefon || '', epost: k.epost || '', kode: !!koder[id],
      kort: kk ? { utloper: kk.utloper, dager: kk.dager } : null, varsler: !!(k.epost && abo[String(k.epost).toLowerCase()]) };
  }).sort((a, b) => a.navn.localeCompare(b.navn, 'nb'));
}

// ---------- Kontaktinfo: telefon og e-post. Vises bare for medlemmer som har logget på med sin egen personlige kode ----------
function spillerliste() { const k = kjenteSpillere(); return Object.keys(k).map(id => ({ id, navn: k[id] })).sort((a, b) => a.navn.localeCompare(b.navn, 'nb')); }
function kontaktliste() {
  const k = kjenteSpillere();
  return rader('Kontakt').filter(r => r[0]).map(r => ({ id: String(r[0]), navn: k[String(r[0])] || String(r[0]), telefon: String(r[1]).replace(/^'/, ''), epost: String(r[2]).replace(/^'/, '') }))
    .sort((a, b) => a.navn.localeCompare(b.navn, 'nb'));
}
function minKort(id) {   // månedskortet til spilleren, koblet via navn. Bare til den som har låst opp med personlig kode
  const navn = kjenteSpillere()[id]; if (!navn) return null;
  const k = kortliste().find(x => navnNokkel(x.navn) === navnNokkel(navn));
  return k ? { kjopt: k.kjopt, utloper: k.utloper, dager: k.dager } : null;
}
function kontaktSvar(id) { const l = kontaktliste(); return { kontakt: l.find(x => x.id === id) || { id, telefon: '', epost: '' }, liste: l }; }
function lagreKontakt(id, telefon, epost, noAuto) {
  let tlf = String(telefon || '').replace(/[\s().-]/g, '');
  if (tlf && !/^\+?\d{8,15}$/.test(tlf)) throw new Error('Skriv et gyldig telefonnummer, for eksempel 986 36 801');
  if (/^\d{8}$/.test(tlf)) tlf = tlf.replace(/(\d{3})(\d{2})(\d{3})/, '$1 $2 $3');
  const ep = String(epost || '').trim().toLowerCase();
  if (ep && (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/.test(ep) || ep.length > 120)) throw new Error('Skriv en gyldig e-postadresse');
  const i = rader('Kontakt').findIndex(r => String(r[0]) === id);
  if (!tlf && !ep) { if (i >= 0) ark('Kontakt').deleteRow(i + 2); return; }   // tomme felt sletter kontaktinfoen
  const rad = [id, tlf ? "'" + tlf : '', ep ? "'" + ep : '', "'" + idag()];
  if (i >= 0) ark('Kontakt').getRange(i + 2, 1, 1, 4).setValues([rad]); else ark('Kontakt').appendRow(rad);
  if (ep && !noAuto) kontaktTilVarsler();
}


// ---------- Ungdomsprogram: klubbgrupper, kallenavn og PIN ----------
// Grupper (en per klubb eller trenerhold) opprettes av styret. Hver gruppe har en treningskode (for dem som er på trening) og en trenerkode.
// Spillerne har bare kallenavn og en firesifret PIN. Det lagres aldri ekte navn, og ingenting ligger på den åpne nettsiden.
const UNG_ALFA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const UNG_STANDARD = [
  ['Strikes', 10, 'Ta en strike'], ['Strikes', 25, 'Ta to strikes på rad'], ['Strikes', 50, 'Ta tre strikes på rad (kalkun)'], ['Strikes', 40, 'Ta en strike med motsatt hånd'],
  ['Spares', 5, 'Ta en spare'], ['Spares', 15, 'Ta to spares på rad'], ['Spares', 25, 'Ta en spare med motsatt hånd'], ['Spares', 60, 'Plukk en 7-10-splitt'],
  ['Teknikk', 30, 'Plukk en splitt'], ['Teknikk', 15, 'Spill en serie uten rennekast'], ['Teknikk', 20, 'Spill over eget snitt'], ['Teknikk', 20, 'Sett igjen kjegle 7 og plukk den'],
  ['Spill og moro', 10, 'Prøv Minus Bowling'], ['Spill og moro', 10, 'Prøv Sparetrening 15-10-5'], ['Spill og moro', 10, 'Prøv Bingo Bowling'], ['Spill og moro', 10, 'Heie på de andre i hele serien']
];
function ungKodeNy() {   // 10 tegn uten forvekslbare bokstaver
  const h = Utilities.getUuid().replace(/-/g, '');
  let s = '';
  for (let i = 0; i < 10; i++) s += UNG_ALFA.charAt(parseInt(h.substr(i * 2, 2), 16) % UNG_ALFA.length);
  return s;
}
function ungKodeVis(k) { return k.slice(0, 5) + '-' + k.slice(5); }
function ungKodeRen(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function ungKodeHash(salt, kode) { return pfHex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + kode)); }   // koden er tilfeldig og lang, så én runde holder
function ungGrupper() {
  return rader('UngGrupper').map((r, i) => ({ rad: i + 2, id: String(r[0]), navn: String(r[1]), salt: String(r[2]), hash: String(r[3]), tsalt: String(r[4]), thash: String(r[5]), opprettet: dag(r[6]), aktiv: String(r[7]) !== 'nei' })).filter(g => g.id);
}
function ungFeil() {
  const cache = CacheService.getScriptCache(), n = Number(cache.get('ungfeil') || 0);
  if (n >= 60) throw new Error('For mange forsøk. Vent en time.');
  return () => cache.put('ungfeil', String(n + 1), 3600);
}
function ungHjemmegruppe(valgt) {   // klubbens egen gruppe = den eldste aktive. Styret kan velge en annen med p.gruppe.
  const gr = ungGrupper().filter(g => g.aktiv);
  if (!gr.length) throw new Error('Ingen ungdomsgrupper er opprettet ennå. Styret lager dem i Admin.');
  return (valgt && gr.find(g => g.id === String(valgt))) || gr[0];
}
function ungFinn(kode, valgtGruppe) {
  const feil = ungFeil(), k = ungKodeRen(kode), egenskaper = PropertiesService.getScriptProperties();
  // Én inngang: medlemskoden åpner klubbens egen gruppe, styrekoden gir trenertilgang, UK-koden fungerer som medlemskode
  const rolle = ['STYREKODE', 'UKKODE', 'MEDLEMSKODE'].find(r => kode && egenskaper.getProperty(r) === kode);
  if (rolle) return { g: ungHjemmegruppe(valgtGruppe), rolle: rolle === 'STYREKODE' ? 'trener' : 'spiller', styre: rolle === 'STYREKODE' };
  if (k.length === 10) {
    for (const g of ungGrupper()) {
      if (!g.aktiv) continue;
      if (ungKodeHash(g.salt, k) === g.hash) return { g, rolle: 'spiller' };
      if (ungKodeHash(g.tsalt, k) === g.thash) return { g, rolle: 'trener' };
    }
  }
  feil();
  throw new Error('Feil kode, eller gruppen er stengt');
}
// Felles innlogging: avgjør hva en kode gir tilgang til, uten å telle som feil forsøk på feil sted
function innlogging(kode) {
  const egenskaper = PropertiesService.getScriptProperties();
  const rolle = ['STYREKODE', 'UKKODE', 'MEDLEMSKODE'].find(r => kode && egenskaper.getProperty(r) === kode);
  if (rolle) {
    const gr = ungGrupper().filter(g => g.aktiv);
    return { type: 'medlem', rolle, ungdom: gr.length > 0, grupper: rolle === 'STYREKODE' ? gr.map(g => ({ id: g.id, navn: g.navn })) : undefined };
  }
  const k = ungFinn(kode);
  return { type: 'ung', rolle: k.rolle, gruppe: k.g.navn };
}
function ungTrener(k) { if (k.rolle !== 'trener') throw new Error('Dette krever trenerkoden'); }
function ungNavn(v) {
  const n = String(v || '').trim().replace(/\s+/g, ' ');
  if (!/^[A-Za-zÆØÅæøå0-9][A-Za-zÆØÅæøå0-9 _\-]{1,13}$/.test(n)) throw new Error('Kallenavnet må ha 2 til 14 tegn, med bokstaver og tall');
  return n;
}
function ungPin(v) { if (!/^\d{4}$/.test(String(v || ''))) throw new Error('PIN må være fire siffer'); return String(v); }
function ungSpillere(gid) {
  return rader('UngSpillere').map(r => ({ gruppe: String(r[0]), id: String(r[1]), navn: String(r[2]), salt: String(r[3]), hash: String(r[4]), opprettet: dag(r[5]) })).filter(s => s.gruppe === gid && s.id);
}
function ungNy(p, g) {
  const navn = ungNavn(p.kallenavn), pin = ungPin(p.pin), alle = ungSpillere(g.id);
  if (alle.length >= 80) throw new Error('Gruppen er full. Si fra til treneren.');
  if (alle.some(s => s.navn.toLowerCase() === navn.toLowerCase())) throw new Error('Kallenavnet er tatt. Velg et annet, eller logg inn hvis det er ditt.');
  const salt = Utilities.getUuid().replace(/-/g, ''), id = 's' + Utilities.getUuid().replace(/-/g, '').slice(0, 10);
  ark('UngSpillere').appendRow([g.id, id, navn, salt, pfHash(salt, pin), "'" + idag()]);
  return id;
}
function ungInn(p, g) {
  const feil = ungFeil(), cache = CacheService.getScriptCache();
  const navn = String(p.kallenavn || '').trim().toLowerCase(), s = ungSpillere(g.id).find(x => x.navn.toLowerCase() === navn);
  if (!s) { feil(); throw new Error('Feil kallenavn eller PIN'); }
  const nk = 'ungpin' + s.id, n = Number(cache.get(nk) || 0);
  if (n >= 5) throw new Error('For mange forsøk på dette kallenavnet. Vent en time, eller be treneren nullstille PIN.');
  if (pfHash(s.salt, String(p.pin || '')) !== s.hash) { cache.put(nk, String(n + 1), 3600); feil(); throw new Error('Feil kallenavn eller PIN'); }
  cache.remove(nk);
  return s;
}
function ungNyPin(gid, id, pin) {
  const nytt = ungPin(pin), rad = rader('UngSpillere').findIndex(r => String(r[0]) === gid && String(r[1]) === String(id));
  if (rad < 0) throw new Error('Fant ikke spilleren');
  const salt = Utilities.getUuid().replace(/-/g, '');
  ark('UngSpillere').getRange(rad + 2, 4, 1, 2).setValues([[salt, pfHash(salt, nytt)]]);
  CacheService.getScriptCache().remove('ungpin' + id);
}
function ungSlettSpiller(gid, id) {
  [['UngSpillere', 1], ['UngFullfort', 1], ['UngSerier', 1], ['UngBonus', 1], ['UngProfil', 1]].forEach(([navn, kol]) => {
    const a = ark(navn), v = a.getDataRange().getValues();
    for (let i = v.length - 1; i >= 1; i--) if (String(v[i][0]) === gid && String(v[i][kol]) === String(id)) a.deleteRow(i + 1);
  });
}
function ungSpillerListe(gid) {
  const serier = rader('UngSerier').filter(r => String(r[0]) === gid), utf = rader('UngFullfort').filter(r => String(r[0]) === gid);
  return ungSpillere(gid).map(s => ({ id: s.id, navn: s.navn, opprettet: s.opprettet, serier: serier.filter(r => String(r[1]) === s.id).length, utfordringer: utf.filter(r => String(r[1]) === s.id).length }))
    .sort((a, b) => a.navn.localeCompare(b.navn, 'nb'));
}
function ungUtfordringer(bareAktive) {
  let v = rader('UngUtfordringer').filter(r => r[0]);
  if (!v.length) {   // første gang: legg inn startlisten
    UNG_STANDARD.forEach((x, i) => ark('UngUtfordringer').appendRow(['u' + (i + 1), x[2], x[1], x[0], 'ja']));
    v = rader('UngUtfordringer').filter(r => r[0]);
  }
  const ut = v.map(r => ({ id: String(r[0]), tekst: String(r[1]), poeng: Number(r[2]) || 0, kategori: String(r[3]), aktiv: String(r[4]) !== 'nei' }));
  return bareAktive ? ut.filter(u => u.aktiv) : ut;
}
// Poengregning for en hel serie (10 ruter). Kaster ugyldige serier.
function ungPoeng(kast) {
  const k = kast.slice();
  const n = (i) => { if (i >= k.length) throw new Error('Serien er ikke ferdig'); return k[i]; };
  let i = 0, sum = 0, strikes = 0, spares = 0, rekke = 0, maks = 0;
  for (let f = 0; f < 10; f++) {
    const a = n(i++);
    if (f < 9) {
      if (a === 10) { strikes++; sum += 10 + n(i) + n(i + 1); rekke++; maks = Math.max(maks, rekke); continue; }
      rekke = 0;
      const b = n(i++);
      if (b > 10 - a) throw new Error('Ugyldig serie');
      if (a + b === 10) { spares++; sum += 10 + n(i); } else sum += a + b;
    } else {
      const b = n(i++);
      if (a === 10) {
        strikes++; rekke++; if (b === 10) { strikes++; rekke++; }
        const c = n(i++);
        if (b === 10) { if (c === 10) { strikes++; rekke++; } } else if (c > 10 - b) throw new Error('Ugyldig serie');
        if (b < 10 && b + c === 10) spares++;
        sum += a + b + c;
      } else {
        if (b > 10 - a) throw new Error('Ugyldig serie');
        if (a + b === 10) { spares++; sum += 10 + n(i++); } else sum += a + b;
        rekke = 0;
      }
      maks = Math.max(maks, rekke);
    }
  }
  if (i !== k.length) throw new Error('For mange kast');
  return { sum, strikes, spares, renner: k.filter(x => x === 0).length, rekke: maks };
}
function ungKastListe(v) {
  const l = String(v || '').split(',').map(x => x.trim()).filter(x => x !== '').map(Number);
  if (l.length < 12 || l.length > 21 || l.some(x => !(x >= 0 && x <= 10) || x % 1)) throw new Error('Ugyldig serie');
  return l;
}
function ungLagreSerie(g, sid, kastTekst) {
  const kast = ungKastListe(kastTekst), r = ungPoeng(kast);
  const idagS = idag(), idag_ = rader('UngSerier').filter(x => String(x[0]) === g.id && String(x[1]) === sid && dag(x[2]) === idagS).length;
  if (idag_ >= 12) throw new Error('Mange serier i dag! Ta en pause, og prøv igjen i morgen.');
  ark('UngSerier').appendRow([g.id, sid, "'" + idagS, "'" + kast.join(','), r.sum, r.strikes, r.spares, r.renner]);
}
function ungFullfor(g, sid, uid) {
  const u = ungUtfordringer(true).find(x => x.id === String(uid));
  if (!u) throw new Error('Ukjent utfordring');
  const a = ark('UngFullfort'), v = a.getDataRange().getValues(), d = idag();
  for (let i = v.length - 1; i >= 1; i--) if (String(v[i][0]) === g.id && String(v[i][1]) === sid && String(v[i][2]) === u.id && dag(v[i][3]) === d) { a.deleteRow(i + 1); return; }   // trykk igjen samme dag for å angre
  a.appendRow([g.id, sid, u.id, "'" + d]);
}
// ----- statistikk, merker, perioder -----
function ungDato(s) { const p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
function ungStr(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function ungMandag(s) { const d = ungDato(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ungStr(d); }
function ungLeggDager(s, n) { const d = ungDato(s); d.setDate(d.getDate() + n); return ungStr(d); }
function ungSesongStart(s) { const p = s.split('-'); return p[0] + (+p[1] >= 8 ? '-08-01' : '-01-01'); }
const UNG_MERKER = ['serie1', 's100', 's150', 's200', 'strike', 'trestrike', 'ingenrenne', 'spare5', 'utf5', 'utf15', 'utf30', 'trofast5', 'trofast10', 'uker3', 'uker5', 'trener', 'p100', 'p500', 'p1000'];
const UNG_MAAL = ['s100', 's150', 's200', 'strike', 'trestrike', 'ingenrenne', 'spare5', 'utf5', 'utf15', 'trofast5', 'uker3', 'p100', 'p500'];
const UNG_AVATAR = { kule: '', kjegle: '', stjerne: 'strike', lyn: 's150', krone: 's200', flamme: 'trestrike' };   // krav om merke for å låse opp
function ungAlle() {
  return { utf: ungUtfordringer(false), fullfort: rader('UngFullfort'), serier: rader('UngSerier'), bonus: rader('UngBonus'), profil: rader('UngProfil'), innst: rader('UngInnstilling'),
    spillere: rader('UngSpillere').map(r => ({ gruppe: String(r[0]), id: String(r[1]), navn: String(r[2]) })).filter(s => s.id) };
}
function ungInnst(A, gid, nokkel) { let v = ''; A.innst.forEach(r => { if (String(r[0]) === gid && String(r[1]) === nokkel) v = String(r[2]); }); return v; }
function ungSettInnst(gid, nokkel, verdi) {
  const a = ark('UngInnstilling'), v = a.getDataRange().getValues();
  for (let i = v.length - 1; i >= 1; i--) if (String(v[i][0]) === gid && String(v[i][1]) === nokkel) { if (verdi === '') a.deleteRow(i + 1); else a.getRange(i + 1, 3).setValue(verdi); return; }
  if (verdi !== '') a.appendRow([gid, nokkel, verdi]);
}
function ungStat(g, A) {
  const idagS = idag(), f30 = ungLeggDager(idagS, -30), fSes = ungSesongStart(idagS), utfP = {};
  A.utf.forEach(u => utfP[u.id] = u.poeng);
  const S = {};
  A.spillere.filter(s => s.gruppe === g.id).forEach(s => S[s.id] = { navn: s.navn, poeng: 0, p30: 0, pSes: 0, idag: 0, beste: 0, serier: 0, utf: 0, dager: {}, strikes: 0, m: {}, sd: {}, sist: '', avatar: 'kule', maal: '', bonus: 0 });
  const legg = (s, p, d) => { s.poeng += p; if (d >= f30) s.p30 += p; if (d >= fSes) s.pSes += p; if (d === idagS) s.idag += p; };
  A.fullfort.filter(r => String(r[0]) === g.id).forEach(r => {
    const s = S[String(r[1])]; if (!s) return;
    const d = dag(r[3]), id = String(r[2]); let p = utfP[id] || 0;
    if (ungInnst(A, g.id, 'uke:' + ungMandag(d)) === id) p *= 2;   // ukens utfordring gir dobbelt
    legg(s, p, d); s.utf++; s.dager[d] = 1; if (d > s.sist) s.sist = d;
  });
  A.serier.filter(r => String(r[0]) === g.id).forEach(r => {
    const s = S[String(r[1])]; if (!s) return;
    const sum = Number(r[4]) || 0, d = dag(r[2]);
    s.serier++; s.beste = Math.max(s.beste, sum); s.dager[d] = 1; s.strikes += Number(r[5]) || 0; if (d > s.sist) s.sist = d;
    s.sd[d] = (s.sd[d] || 0) + 1; legg(s, s.sd[d] <= 3 ? Math.floor(sum / 10) : 0, d);   // bare de tre første seriene hver dag gir poeng
    if (Number(r[7]) === 0) s.m.ingenrenne = 1;
    if ((Number(r[6]) || 0) >= 5) s.m.spare5 = 1;
    try { if (ungPoeng(ungKastListe(String(r[3]).replace(/^'/, ''))).rekke >= 3) s.m.trestrike = 1; } catch (f) {}
  });
  A.bonus.filter(r => String(r[0]) === g.id).forEach(r => {
    const s = S[String(r[1])]; if (!s) return;
    const p = Number(r[2]) || 0; legg(s, p, dag(r[4])); s.bonus += p; if (p > 0) s.m.trener = 1;
  });
  A.profil.filter(r => String(r[0]) === g.id).forEach(r => { const s = S[String(r[1])]; if (!s) return; if (r[2]) s.avatar = String(r[2]); s.maal = String(r[3] || ''); });
  return Object.keys(S).map(id => {
    const s = S[id], m = s.m;
    if (s.serier >= 1) m.serie1 = 1;
    [100, 150, 200].forEach(x => { if (s.beste >= x) m['s' + x] = 1; });
    if (s.strikes >= 1) m.strike = 1;
    [5, 15, 30].forEach(x => { if (s.utf >= x) m['utf' + x] = 1; });
    const dager = Object.keys(s.dager).sort();
    [5, 10].forEach(x => { if (dager.length >= x) m['trofast' + x] = 1; });
    const uker = Object.keys(dager.reduce((o, d) => { o[ungMandag(d)] = 1; return o; }, {})).sort();
    let rad = uker.length ? 1 : 0, maks = rad;
    for (let i = 1; i < uker.length; i++) { rad = ungLeggDager(uker[i - 1], 7) === uker[i] ? rad + 1 : 1; maks = Math.max(maks, rad); }
    if (maks >= 3) m.uker3 = 1; if (maks >= 5) m.uker5 = 1;
    [100, 500, 1000].forEach(x => { if (s.poeng >= x) m['p' + x] = 1; });
    return { id, navn: s.navn, poeng: s.poeng, p30: s.p30, pSes: s.pSes, idag: s.idag, beste: s.beste, serier: s.serier, utf: s.utf, merker: Object.keys(m), avatar: s.avatar, maal: s.maal, sist: s.sist, bonus: s.bonus, uker: maks };
  });
}
function ungFellesNaa(A, g) {
  const v = ungInnst(A, g.id, 'felles'); if (!v) return null;
  const [type, maal] = v.split('|'), mnd = idag().slice(0, 7);
  let naa = 0;
  if (type === 'strikes' || type === 'spares' || type === 'serier') A.serier.filter(r => String(r[0]) === g.id && dag(r[2]).slice(0, 7) === mnd).forEach(r => { naa += type === 'strikes' ? Number(r[5]) || 0 : type === 'spares' ? Number(r[6]) || 0 : 1; });
  else if (type === 'utfordringer') naa = A.fullfort.filter(r => String(r[0]) === g.id && dag(r[3]).slice(0, 7) === mnd).length;
  return { type, maal: Number(maal) || 0, naa };
}
function ungData(g, sid, periode) {
  const A = ungAlle(), stat = ungStat(g, A), felt = periode === 'maaned' ? 'p30' : periode === 'sesong' ? 'pSes' : 'poeng';
  const top = stat.slice().sort((a, b) => b[felt] - a[felt] || b.beste - a.beste || a.navn.localeCompare(b.navn, 'nb'))
    .map(s => ({ navn: s.navn, poeng: s[felt], beste: s.beste, serier: s.serier, utf: s.utf, merker: s.merker.length, avatar: s.avatar }));
  const m30 = stat.slice().sort((a, b) => b.p30 - a.p30 || a.navn.localeCompare(b.navn, 'nb'))[0];
  const ut = { gruppe: g.navn, gid: g.id, utfordringer: ungUtfordringer(true), toppliste: top, periode: felt === 'p30' ? 'maaned' : felt === 'pSes' ? 'sesong' : 'alt',
    maaned: m30 && m30.p30 > 0 ? { navn: m30.navn, poeng: m30.p30, avatar: m30.avatar } : null,
    uke: ungInnst(A, g.id, 'uke:' + ungMandag(idag())), felles: ungFellesNaa(A, g) };
  if (sid) {
    const meg = stat.find(s => s.id === sid), d = idag();
    ut.meg = { navn: meg.navn, poeng: meg.poeng, beste: meg.beste, merker: meg.merker, avatar: meg.avatar, maal: meg.maal, uker: meg.uker,
      idag: A.fullfort.filter(r => String(r[0]) === g.id && String(r[1]) === sid && dag(r[3]) === d).map(r => String(r[2])),
      serier: A.serier.filter(r => String(r[0]) === g.id && String(r[1]) === sid).map(r => [dag(r[2]), Number(r[4])]).slice(-10).reverse(),
      kommentarer: A.bonus.filter(r => String(r[0]) === g.id && String(r[1]) === sid && r[3]).map(r => [dag(r[4]), Number(r[2]) || 0, String(r[3])]).slice(-5).reverse() };
  }
  return ut;
}
function ungProfil(g, sid, p) {
  const A = ungAlle(), meg = ungStat(g, A).find(s => s.id === sid), a = ark('UngProfil'), v = a.getDataRange().getValues();
  let avatar = meg.avatar, maal = meg.maal;
  if (p.avatar !== undefined && p.avatar !== '') {
    if (!(p.avatar in UNG_AVATAR)) throw new Error('Ukjent brikke');
    if (UNG_AVATAR[p.avatar] && meg.merker.indexOf(UNG_AVATAR[p.avatar]) < 0) throw new Error('Denne brikken er ikke låst opp ennå');
    avatar = p.avatar;
  }
  if (p.maal !== undefined) { if (p.maal !== '' && UNG_MAAL.indexOf(p.maal) < 0) throw new Error('Ukjent mål'); maal = p.maal; }
  for (let i = v.length - 1; i >= 1; i--) if (String(v[i][0]) === g.id && String(v[i][1]) === sid) { a.getRange(i + 1, 3, 1, 2).setValues([[avatar, maal]]); return; }
  a.appendRow([g.id, sid, avatar, maal]);
}
function ungBonus(g, p) {
  const poeng = Math.round(Number(p.poeng) || 0), tekst = ren(p.tekst, 80);
  if (poeng < 0 || poeng > 50) throw new Error('Bonuspoeng må være mellom 0 og 50');
  if (!poeng && !tekst) throw new Error('Skriv bonuspoeng eller en kommentar');
  if (!ungSpillere(g.id).some(s => s.id === String(p.id))) throw new Error('Fant ikke spilleren');
  ark('UngBonus').appendRow([g.id, String(p.id), poeng, tekst, "'" + idag()]);
}
function ungUke(g, uid) {
  if (uid && !ungUtfordringer(true).some(u => u.id === String(uid))) throw new Error('Ukjent utfordring');
  ungSettInnst(g.id, 'uke:' + ungMandag(idag()), uid ? String(uid) : '');
}
function ungFelles(g, p) {
  const maal = Math.round(Number(p.maal) || 0);
  if (!maal) { ungSettInnst(g.id, 'felles', ''); return; }
  if (['strikes', 'spares', 'serier', 'utfordringer'].indexOf(p.type) < 0 || maal < 1 || maal > 5000) throw new Error('Ugyldig felles mål');
  ungSettInnst(g.id, 'felles', p.type + '|' + maal);
}
function ungTrenerData(g) {
  const A = ungAlle(), stat = ungStat(g, A), d14 = ungLeggDager(idag(), -14);
  return { spillere: stat.map(s => ({ id: s.id, navn: s.navn, serier: s.serier, utfordringer: s.utf, poeng: s.poeng, sist: s.sist, bonus: s.bonus })).sort((a, b) => a.navn.localeCompare(b.navn, 'nb')),
    oppsummering: { spillere: stat.length, aktive14: stat.filter(s => s.sist >= d14).length, serier: stat.reduce((x, s) => x + s.serier, 0), utfordringer: stat.reduce((x, s) => x + s.utf, 0) },
    utfordringer: ungUtfordringer(true), uke: ungInnst(A, g.id, 'uke:' + ungMandag(idag())), felles: ungFellesNaa(A, g) };
}
function ungDagsliste(g) {
  return ungStat(g, ungAlle()).filter(s => s.idag > 0).map(s => ({ navn: s.navn, verdi: s.idag, tekst: s.idag + ' poeng i dag' }));
}
function ungKlubber() {
  const A = ungAlle(), f30 = ungLeggDager(idag(), -30);
  return ungGrupper().filter(g => g.aktiv).map(g => {
    const st = ungStat(g, A), sum = st.reduce((x, s) => x + s.p30, 0);
    return { navn: g.navn, spillere: st.length, aktive: st.filter(s => s.sist >= f30).length, poeng: sum, perSpiller: st.length ? Math.round(sum / st.length * 10) / 10 : 0 };
  }).filter(k => k.spillere > 0).sort((a, b) => b.perSpiller - a.perSpiller || b.poeng - a.poeng);
}
// ----- styret -----
function ungAdmin() {
  const A = ungAlle(), f30 = ungLeggDager(idag(), -30);
  return { grupper: ungGrupper().map(g => { const st = ungStat(g, A); return { id: g.id, navn: g.navn, aktiv: g.aktiv, opprettet: g.opprettet, spillere: st.length, aktive: st.filter(s => s.sist >= f30).length, serier: st.reduce((x, s) => x + s.serier, 0), poeng: st.reduce((x, s) => x + s.poeng, 0) }; }), utfordringer: ungUtfordringer(false) };
}
function ungGruppeNy(p) {
  const navn = ren(p.navn, 60);
  if (!navn) throw new Error('Skriv navnet på klubben eller gruppen');
  if (ungGrupper().length >= 40) throw new Error('Maks 40 grupper');
  if (ungGrupper().some(g => g.navn.toLowerCase() === navn.toLowerCase())) throw new Error('Det finnes allerede en gruppe med dette navnet');
  const id = 'g' + Utilities.getUuid().replace(/-/g, '').slice(0, 8), k1 = ungKodeNy(), k2 = ungKodeNy(), s1 = Utilities.getUuid().replace(/-/g, ''), s2 = Utilities.getUuid().replace(/-/g, '');
  ark('UngGrupper').appendRow([id, navn, s1, ungKodeHash(s1, k1), s2, ungKodeHash(s2, k2), "'" + idag(), 'ja']);
  return Object.assign(ungAdmin(), { koder: { gruppe: navn, trening: ungKodeVis(k1), trener: ungKodeVis(k2) } });
}
function ungGruppeRad(id) {
  const g = ungGrupper().find(x => x.id === String(id));
  if (!g) throw new Error('Fant ikke gruppen');
  return g;
}
function ungGruppeNyKode(p) {   // glemt eller lekket kode: lag nye (de gamle slutter å virke)
  const g = ungGruppeRad(p.id), k1 = ungKodeNy(), k2 = ungKodeNy(), s1 = Utilities.getUuid().replace(/-/g, ''), s2 = Utilities.getUuid().replace(/-/g, '');
  ark('UngGrupper').getRange(g.rad, 3, 1, 4).setValues([[s1, ungKodeHash(s1, k1), s2, ungKodeHash(s2, k2)]]);
  return Object.assign(ungAdmin(), { koder: { gruppe: g.navn, trening: ungKodeVis(k1), trener: ungKodeVis(k2) } });
}
function ungGruppeAktiv(p) { const g = ungGruppeRad(p.id); ark('UngGrupper').getRange(g.rad, 8).setValue(p.aktiv === 'ja' ? 'ja' : 'nei'); }
function ungGruppeSlett(p) {
  const g = ungGruppeRad(p.id);
  ['UngSpillere', 'UngFullfort', 'UngSerier', 'UngBonus', 'UngProfil', 'UngInnstilling'].forEach(navn => { const a = ark(navn), v = a.getDataRange().getValues(); for (let i = v.length - 1; i >= 1; i--) if (String(v[i][0]) === g.id) a.deleteRow(i + 1); });
  ark('UngGrupper').deleteRow(g.rad);
}
function ungUtfLagre(p) {   // én utfordring per linje: Kategori | poeng | Tekst
  const linjer = String(p.tekst || '').split('\n').map(l => l.trim()).filter(String);
  if (!linjer.length || linjer.length > 80) throw new Error('Legg inn mellom 1 og 80 utfordringer');
  const gamle = ungUtfordringer(false), rader_ = [];
  linjer.forEach((l, i) => {
    const m = l.match(/^([^|]{1,30})\|\s*(\d{1,3})\s*\|\s*(.{2,120})$/);
    if (!m) throw new Error('Linje ' + (i + 1) + ' må ha formen: Kategori | poeng | Tekst');
    const tekst = ren(m[3], 120), funnet = gamle.find(u => u.tekst === tekst);
    rader_.push([funnet ? funnet.id : 'u' + Utilities.getUuid().replace(/-/g, '').slice(0, 8), tekst, Number(m[2]), ren(m[1], 30), 'ja']);
  });
  const a = ark('UngUtfordringer');
  if (a.getLastRow() > 1) a.getRange(2, 1, a.getLastRow() - 1, 5).clearContent();
  a.getRange(2, 1, rader_.length, 5).setValues(rader_);
}
