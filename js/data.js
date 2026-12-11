// Alle inhoud van de wereld. Cijfers komen uit Beroepsproduct A (concept 11-11-2026),
// gemeten op de oude Excel-planningsdata zoals ingelezen in het prototype (niet actueel).
// Geen namen van medewerkers: alleen rollen.

export const TITEL = 'Verdouw Bouwplanning';
export const ONDERTITEL = 'Beroepsproduct A · AI-ondersteunde projectanalyse';
export const STUDENT = 'Jesse de Kogel · HBO Procesmanagement · Essenzo Business School';

export const ANALYSEVRAAG =
  'Hoe goed is de kwaliteit van de planningsdata in het huidige Excel-proces van afdeling Deuren, ' +
  'waar ontstaan de grootste fouten, en welke invoeringsroute voor de Bouwplanning-app lost die ' +
  'knelpunten het best op vóór 30-04-2027?';

export const DEELVRAGEN = [
  { kort: 'Welke data zijn er?', tekst: 'Welke data en informatie zijn er over het planningsproces, en waar komen ze vandaan?', stations: [3, 4] },
  { kort: 'Hoe goed is de data?', tekst: 'Hoe scoort die data op bron, veiligheid, consistentie, tijdigheid en nauwkeurigheid?', stations: [5, 6] },
  { kort: 'Kloppen de aannames?', tekst: 'Kloppen de aannames uit mijn projectplan als ik ze naast de data leg?', stations: [7] },
  { kort: 'Welke route?', tekst: 'Welke invoeringsroute past het best, en hoe volg ik of die werkt?', stations: [8, 9, 10] },
];

export const PROJECTDOEL =
  'Op 30-04-2027 worden alle nieuwe opdrachten in de Bouwplanning-app gepland en is het Excel-planbord alleen-lezen.';

export const AI_INZET = [
  { naam: 'Data tellen en doorzoeken', oordeel: 'Ja', waarom: 'AI schreef de zoekopdrachten (SQL) op de database van het prototype: 318 projecten, 655 logboekregels en 43 datumwijzigingen. Snel en herhaalbaar: dezelfde meting kan elke maand opnieuw.' },
  { naam: 'Patronen zoeken', oordeel: 'Ja', waarom: 'AI vergeleek velden, jaren en ploegen en zocht naar opvallende verdelingen, bijvoorbeeld welke velden leeg zijn en wanneer.' },
  { naam: 'Bijna-dubbele namen vinden', oordeel: 'Ja', waarom: 'AI vergeleek 89 aannemers- en 146 plaatsnamen op gelijkenis. Met de hand mis je dat snel.' },
  { naam: 'Oplossingsrichtingen bedenken', oordeel: 'Deels', waarom: 'AI hielp de criteria op een rij te zetten. De richtingen en de scores komen uit mijn eigen marktverkenning en kennis van de afdeling.' },
  { naam: 'Controle en eindoordeel', oordeel: 'Nee', waarom: 'Elke bepalende uitkomst heb ik zelf nagelopen in de data en waar nodig voorgelegd aan de planner. De keuze en het oordeel zijn van mij.' },
  { naam: 'Persoonsgegevens', oordeel: 'Nee', waarom: 'Geen namen of adressen in de analyse of in het verslag. Alleen totalen.' },
];

export const PROCES = [
  { stap: 'Overtypen door de planner', knel: 'Typefouten, en de bron van de opdracht raakt kwijt.' },
  { stap: 'Excel-planbord', knel: 'Geen rechten, geen logboek, geen vaste back-up.' },
  { stap: 'Overzicht in het hoofd van de planner', knel: 'Valt de planner uit, dan staat alles stil.' },
  { stap: 'Datum naar aannemer en ploeg', knel: 'Een verschuiving wordt doorgegeven, maar de oorzaak wordt nergens vastgelegd.' },
];

export const BRONNEN = [
  { naam: 'Excel-planbord (ingelezen)', herkomst: 'Planner montage, met de hand gevuld', zegt: '318 projecten, 89 aannemers, 22 ploeg(combinatie)s, datums en orderwaarde', hiaat: 'Geen bron, geen oorzaak van wijzigingen, geen montageduur', vol: 0.62 },
  { naam: 'Mails, startgesprekken, uittrekstaten', herkomst: 'Aannemers', zegt: 'De echte opdracht en de wijzigingen', hiaat: 'Verspreid in mailboxen, niet gekoppeld aan het planbord', vol: 0.35 },
  { naam: 'Logboek prototype', herkomst: 'Bouwplanning-app, aug–sep 2026', zegt: '655 handelingen, 43 datumwijzigingen', hiaat: 'Alleen testgebruik door mij: de app is nog niet in gebruik', vol: 0.5 },
  { naam: 'Ploeggegevens', herkomst: 'Prototype', zegt: 'Bezetting per ploeg', hiaat: '8 van de 22 ploegen ontbreken', vol: 14 / 22 },
  { naam: 'Marktverkenning', herkomst: 'Eigen onderzoek, 20-08-2026', zegt: '7 pakketten met prijs en score', hiaat: 'Prijzen deels schatting', vol: 0.78 },
  { naam: 'Gesprekken', herkomst: 'Opdrachtgever, planners, ICT', zegt: 'Werkdruk, wensen, eisen aan de server', hiaat: 'Niet gemeten, wel ervaring', vol: 0.45 },
];

export const ONTBREEKT = [
  'Hoe vaak montagedata echt verschuiven',
  'Doorlooptijd van opdracht tot bevestigde datum',
  'Hoe vaak een dubbelboeking pas op de bouw blijkt',
];

export const KWALITEIT = [
  { dim: 'Bron', oordeel: 'Onvoldoende', tekst: 'Bij 13 van de 318 projecten (4%) is de mail met de opdracht bekend. In Excel staat niet waar een datum vandaan komt. Veel kennis zit alleen bij de planner.' },
  { dim: 'Veiligheid', oordeel: 'Onvoldoende', tekst: 'Eén Excel-bestand bij één persoon: geen rechten, geen logboek, geen vaste back-up. Namen, adressen en telefoonnummers staan in mails en bijlagen.' },
  { dim: 'Consistentie', oordeel: 'Matig', tekst: 'Geen einddatums vóór de startdatum en geen dubbele projectnummers. Wel bijna-dubbele namen en 8 ploegen zonder vaste gegevens. 87 overlappende boekingen; Excel waarschuwt daar niet voor.' },
  { dim: 'Tijdigheid', oordeel: 'Onvoldoende', tekst: 'Wijzigingen komen per mail binnen en worden later met de hand bijgewerkt, dus het planbord loopt achter. Er is geen manier om een project af te melden en geen datum van de laatste wijziging.' },
  { dim: 'Nauwkeurigheid', oordeel: 'Matig', tekst: '20 projecten (6%) zonder geldige datum, 82% zonder aantal deuren, en de montageduur staat er niet in. Overtypen geeft typefouten.' },
  { dim: 'Actie', oordeel: 'Onvoldoende', tekst: 'Op deze data kan nu niet worden bijgestuurd: de oorzaak van een verschuiving, de doorlooptijd en dubbelboekingen op de bouw worden niet vastgelegd. Actie: opschonen vanaf januari, en bron en oorzaak verplicht maken in de app (stations 8 tot en met 10).' },
];

export const BEPERKINGEN = [
  { naam: 'Actualiteit', tekst: 'Het is oude planningsdata uit Excel. De app is nog niet in gebruik, dus de data is sinds de import niet bijgewerkt. Het laat goed zien hoe het oude proces data vastlegt, maar de aantallen zijn geen actuele stand.' },
  { naam: 'Vertekening', tekst: 'Het logboek van het prototype is helemaal door mij gevuld tijdens het testen. Over hoe vaak planningen in het echt veranderen zegt het niets.' },
  { naam: 'Volledigheid', tekst: 'Wat niet in Excel stond, kan ik niet meten. Daarom ontbreken cijfers over doorlooptijd en dubbelboekingen op de bouw.' },
  { naam: 'Privacy', tekst: 'Ik werkte alleen met totalen. De AI-tool had op mijn laptop toegang tot een lokale kopie van de database; daarom zijn namen in de uitkomsten afgeschermd en is niets naar buiten gedeeld.' },
];

// Velden die leeg zijn in het oude planbord (Figuur 2 van het verslag)
export const LEGE_VELDEN = [
  ['Bron (mail)', 0.96], ['Aantal deuren', 0.82], ['Ploeg', 0.32], ['Start- en einddatum', 0.06], ['Orderwaarde', 0.06], ['Plaats', 0.01],
];

export const VRAGEN_AI = [
  {
    knop: 'Waar komt de opdracht vandaan?',
    query: "SELECT COUNT(*) FROM projecten\nWHERE bronmail IS NULL;",
    uitkomst: '305 van 318 projecten (96%) hebben geen gekoppelde mail. Alles wat via overtypen binnenkomt, verliest zijn herkomst.',
    bevinding: 'Bevinding 1: de bron raakt kwijt bij het overtypen',
  },
  {
    knop: 'Staat dezelfde ploeg dubbel?',
    query: "SELECT a.ploeg, a.id, b.id FROM projecten a\nJOIN projecten b ON a.ploeg = b.ploeg AND a.id < b.id\nWHERE a.start <= b.eind AND b.start <= a.eind;",
    uitkomst: '87 keer staat dezelfde ploeg op twee projecten tegelijk: 57 keer een week of korter (geel), 30 keer langer (rood). Excel waarschuwt hier niet voor.',
    bevinding: 'Bevinding 3: dubbelboekingen zijn in Excel onzichtbaar',
  },
  {
    knop: 'Wie levert de meeste opdrachten?',
    query: "SELECT aannemer, COUNT(*) AS n FROM projecten\nGROUP BY aannemer ORDER BY n DESC LIMIT 10;",
    uitkomst: 'De tien grootste van de 89 aannemers zijn samen goed voor 157 van de 318 projecten (49%). Komen hun opdrachten netjes via de app binnen, dan is de helft van de datakwaliteit al geregeld.',
    bevinding: 'Bevinding 4: de helft van de projecten komt van tien aannemers',
  },
  {
    knop: 'Welke projecten missen een ploeg?',
    query: "SELECT COUNT(*) FROM projecten WHERE ploeg IS NULL;\n-- controle: splits op startdatum t.o.v. de export",
    uitkomst: 'Eerste telling: 101 projecten (32%) zonder ploeg. Na controle: 67 starten pas na de export en waren gewoon nog niet ingepland (blauw). Echt gat in de data: 34 projecten (rood).',
    bevinding: 'Niet elk leeg veld is een fout',
  },
];

export const CLAIMS = [
  {
    claim: '“Ca. 40 verschuivingen in 5 weken.”',
    herkomst: 'Aanname uit mijn projectplan, onderbouwd met het logboek van het prototype.',
    juist: 'bijstellen',
    stempel: 'BIJGESTELD',
    uitleg: 'Per project en per dag nagekeken: 35 van de 45 startwijzigingen zijn bij één project gedaan, vooral op 25-09, met bronnen als “proef”. Het waren mijn eigen tests op oude data. Ik doe een echte nulmeting in de mailbox van de planner.',
  },
  {
    claim: '“32% van de projecten heeft geen ploeg.”',
    herkomst: 'Telling van AI op het planbord.',
    juist: 'bijstellen',
    stempel: 'BIJGESTELD',
    uitleg: 'Gesplitst naar startdatum: 67 van de 101 starten pas na de export en waren toen gewoon nog niet ingepland. Het echte probleem zijn 34 projecten.',
  },
  {
    claim: '“71 overlappingen bij combinatieploegen.”',
    herkomst: 'Patroon dat AI vond in de ploegnamen.',
    juist: 'bijstellen',
    stempel: 'FOUT VAN AI',
    uitleg: 'AI zag het teken “&” als een combinatie van twee ploegen, maar dat teken zit ook in gewone ploegnamen. Verwijderd. De 87 overlappingen blijven staan en loop ik na met de planner.',
  },
  {
    claim: '“96% van de projecten heeft geen bekende bron.”',
    herkomst: 'Telling van AI op het veld bronmail.',
    juist: 'klopt',
    stempel: 'KLOPT',
    uitleg: 'Steekproef: het veld voor de bronmail bestaat pas sinds het prototype; Excel had het niet. Het oude proces legt de bron dus echt niet vast.',
  },
  {
    claim: '“49% van de projecten komt van tien aannemers.”',
    herkomst: 'Groepering door AI op aannemer.',
    juist: 'klopt',
    stempel: 'KLOPT',
    uitleg: 'Opnieuw geteld met een andere zoekopdracht: dezelfde uitkomst, 157 van de 318.',
  },
];

export const LES_CONTROLE =
  'AI is goed in tellen, maar weet niet hoe de afdeling werkt. Een leeg veld kan een fout zijn, of gewoon “nog niet aan de beurt”. Die kennis heb ik zelf, of de planner.';

export const RICHTINGEN = [
  {
    letter: 'A', naam: 'Overstap in één keer', sub: 'na oplevering Code for Good (huidig plan)',
    tekst: 'Excel blijft de planning tot de definitieve versie er is (uiterlijk 19-03-2027). Daarna acceptatietest, opleiding en overstap in week 14.',
    plus: 'Eén overstap, geen tussenversie.',
    min: 'Tot april verandert er niets aan de datakwaliteit, de nulmeting blijft een schatting, en bij vertraging van Code for Good schuift alles op.',
    lijn: [['dec', 0], ['jan', 0], ['feb', 0], ['mrt', 1], ['apr', 2]],
  },
  {
    letter: 'B', naam: 'Gefaseerd', sub: 'prototype nu op een ICT-server, daarna overstap',
    tekst: 'ICT zet in december het prototype op de server, met inloggen via het Windows-account en een dagelijkse back-up. Vanaf januari gebruiken de planners het om de data op te schonen en te meten. Excel blijft tot week 14 de officiële planning; daarna overstap op de versie van Code for Good, met dezelfde data.',
    plus: 'De knelpunten worden eerder aangepakt en er komen echte cijfers.',
    min: 'Ca. 20 uur extra werk (schatting) en twee keer overzetten.',
    lijn: [['dec', 2], ['jan', 2], ['feb', 2], ['mrt', 2], ['apr', 2]],
  },
  {
    letter: 'C', naam: 'Extern planningspakket', sub: 'bijvoorbeeld Plancraft',
    tekst: 'In plaats van de eigen app een pakket kopen, zoals Plancraft (€ 719 tot € 1.674 per jaar).',
    plus: 'Een leverancier doet het onderhoud.',
    min: 'Geen enkel pakket leest mails, startgesprekken of uittrekstaten in (marktverkenning, 2026). Het overtypen blijft, en daarmee het grootste datakwaliteitsprobleem.',
    lijn: [['dec', 0], ['jan', 1], ['feb', 1], ['mrt', 1], ['apr', 1]],
  },
];

export const CRITERIA = [
  { naam: 'Aansluiting op werkproces', kort: 'Werkproces', w: 3, waarom: 'Lost de richting het overtypen en de ontbrekende bron op? Dat is de kern van de analyse.' },
  { naam: 'Snel meetbaar effect', kort: 'Snel effect', w: 2, waarom: 'Kunnen we vóór 30-04 aantonen dat het beter gaat?' },
  { naam: 'Risico en afhankelijkheid', kort: 'Risico', w: 2, waarom: 'Wat gebeurt er als Code for Good later levert (risico R1 uit het projectplan)?' },
  { naam: 'Kosten', kort: 'Kosten', w: 1, waarom: 'Extra uren of licenties. Geld is in dit project niet de knellende factor.' },
  { naam: 'Datakwaliteit en veiligheid', kort: 'Data & veiligheid', w: 2, waarom: 'Rechten, logboek, back-up, en of de data eerder schoon is.' },
  { naam: 'Draagvlak', kort: 'Draagvlak', w: 1, waarom: 'Willen de planners ermee werken?' },
];
// scores 1-5 per richting, volgorde als CRITERIA
export const SCORES = { A: [5, 2, 2, 4, 3, 4], B: [5, 4, 4, 3, 4, 4], C: [2, 3, 3, 2, 3, 2] };

export const WAAROM_B = [
  ['Eerder effect', 'De grootste problemen zitten in het proces (overtypen, geen bron, geen oorzaak), niet in de techniek. Die kunnen we met het prototype al vanaf januari aanpakken.'],
  ['Betere meting', 'Mijn aanname over 40 verschuivingen bleek uit testdata te komen. Met B komen er in januari tot maart echte cijfers, zodat de eindmeting ergens mee vergeleken kan worden.'],
  ['Minder risico', 'Levert Code for Good later op, dan draait het prototype al veilig op de server en staan de opgeschoonde data klaar. Risico R1 wordt kleiner.'],
];

export const MEETPUNTEN = [
  { naam: 'Projecten compleet', sub: 'datum + ploeg, zonder “nog in te plannen”', nu: '67%', nuNoot: 'oude data', doel: '95%', hoe: 'Zoekopdracht in de app, maandelijks', bijsturen: 'Op 12-02 onder 85%: extra opschoonsessie met de planners', nuW: 0.67, doelW: 0.95, grens: 0.85 },
  { naam: 'Nieuwe opdrachten in de app', sub: 'projecten in de app t.o.v. ontvangen opdrachten', nu: '0%', doel: '100%', doelNoot: 'vanaf week 14', hoe: 'Projecten in de app vs. ontvangen opdrachten', bijsturen: 'Twee weken na de overstap onder 90%: gesprek met de planner over de oorzaak', nuW: 0, doelW: 1, grens: 0.9 },
  { naam: 'Verschuivingen met bron en oorzaak', sub: 'elke datumwijziging is te herleiden', nu: '0%', doel: '100%', hoe: 'Logboek van de app', bijsturen: 'Onder 90%: oorzaak verplicht maken in de app', nuW: 0, doelW: 1, grens: 0.9 },
  { naam: 'Dubbelboekingen pas op de bouw', sub: 'ploeg blijkt dubbel ingepland', nu: 'onbekend', doel: '0', hoe: 'Melding door de planner, geteld per maand', bijsturen: 'Eén geval: samen nagaan waarom de waarschuwing is gemist', nuW: null, doelW: 0, grens: null },
  { naam: 'Doorlooptijd opdracht → bevestiging', sub: 'laatste 20 opdrachten', nu: 'nulmeting', doel: 'na nulmeting', hoe: 'Laatste 20 opdrachten', bijsturen: 'Geen daling in maart: werkwijze bespreken', nuW: null, doelW: null, grens: null },
  { naam: 'Oplevering Code for Good', sub: 'definitieve versie van de app', nu: 'datum open', doel: 'uiterlijk 19-03-2027', hoe: 'Afstemmingsmoment', bijsturen: 'Vertraging gemeld op 12-02: prototype blijft, opdrachtgever beslist over nieuwe datum', nuW: null, doelW: null, grens: null },
];

export const MOMENTEN = ['27-11-2026', '12-02-2027', '02-04-2027', '30-04-2027'];

export const ROLLEN = [
  ['Ik (projectleider)', 'draai de metingen en houd het dashboard bij'],
  ['De planner', 'controleert of de cijfers kloppen met de praktijk'],
  ['De opdrachtgever', 'besluit over bijsturen'],
];

export const BIJSTELLING =
  'Activiteit 2.4 (server inrichten) krijgt het prototype erbij, de opschoonronde (3.2) start in januari in plaats van februari, en de nulmeting (3.1) wordt een echte meting in de mailbox in plaats van een schatting uit het logboek. De einddatum van 30-04-2027 blijft staan.';

export const VERANTWOORDING = [
  { vraag: 'Welke AI?', antwoord: 'Claude (Anthropic) in de Claude-app op mijn laptop. Eerder heb ik ChatGPT gebruikt om de opdracht en mijn prompt op een rij te zetten.' },
  { vraag: 'Waarvoor?', antwoord: 'Zoekopdrachten op de database schrijven en uitvoeren, patronen zoeken, bijna-dubbele namen vinden, figuren maken en de tekst structureren. Ook deze 3D-wereld is met Claude gebouwd: de code door AI, de inhoud en cijfers uit mijn eigen analyse.' },
  { vraag: 'Waarvoor niet?', antwoord: 'Het kiezen van de voorkeursrichting, de scores en het eindoordeel. Dat heb ik zelf gedaan, op basis van de data en mijn kennis van de afdeling.' },
  { vraag: 'Hoe gecontroleerd?', antwoord: 'Elke bepalende uitkomst opnieuw geteld of uitgesplitst. Drie uitkomsten bijgesteld, waarvan één echte AI-fout (het teken “&” in ploegnamen).' },
  { vraag: 'Privacy', antwoord: 'De AI werkte met een lokale kopie met oude planningsdata. In de uitkomsten, het verslag en deze wereld staan alleen totalen: geen namen, adressen of telefoonnummers.' },
  { vraag: 'Wat leer ik?', antwoord: 'AI maakt een analyse van honderden regels haalbaar, maar mist de context van de afdeling. Zonder controle had ik testdata (40 verschuivingen) als echte meting gebruikt.' },
];
