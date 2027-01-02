// Zasady gry bez DOM: ten sam plik (razem z ride.js) ładuje przeglądarka i test.js. Jeden krok = 1/60 s.
const W = 480, H = 270, FLOOR_TOP = 186, FLOOR_BOT = 260;
const LASER_COST = 35, LASER_TIME = 32, LASER_ON = 10;
// mode: walka | poscig | lot (dwa ostatnie w ride.js)
const STAGES = [
  { name: 'ULICA URZĘDÓW', hint: 'GAŚNICA [J], PIANA [I], LASER [K], SKOK [L], 2X STRZAŁKA: UNIK', mode: 'walka', scene: 'ulica',
    bins: [[400, 200], [800, 206], [1200, 198], [1620, 204], [2090, 200]], waves: [
  { at: 60, foes: ['eurokrata', 'eurokrata', 'posel'] },
  { at: 480, foes: ['eurokrata', 'posel', 'eurokrata', 'posel', 'eurokrata'] },
  { at: 900, foes: ['sledczy', 'sledczy', 'sledczy', 'eurokrata'] },
  { at: 1340, foes: ['posel', 'sledczy', 'sledczy', 'sledczy', 'eurokrata', 'posel'] },
  { at: 1780, foes: ['robespierre', 'eurokrata', 'posel', 'eurokrata'] },
] },
  { name: 'POŚCIG ZA BISMARCKIEM', hint: 'GÓRA/DÓŁ: PAS, SKOK [L] TAKŻE NA SKUTERY, ODBIJAJ TECZKI [J]', mode: 'poscig' },
  { name: 'CENTRALA ZUS', hint: 'BIJ, GDY OKIENKO JEST OTWARTE', mode: 'walka', scene: 'archiwum',
    bins: [[330, 200], [800, 206], [1250, 198], [1700, 204]], waves: [
      { at: 60, foes: ['urzednik', 'urzednik', 'ksef'] },
      { at: 520, foes: ['ksef', 'urzednik', 'granatnik', 'urzednik'] },
      { at: 980, foes: ['urzednik', 'ksef', 'ksef', 'granatnik', 'urzednik'] },
      { at: 1440, foes: ['zus', 'urzednik', 'ksef'] },
    ] },
  { name: 'PŁONĄCY BUDŻET', hint: 'GAŚ POŻARY PIANĄ [I], ZANIM SPŁONIE BUDŻET', mode: 'walka', scene: 'budzet', budget: true, time: 3600,
    bins: [[50, 200], [145, 238], [240, 196], [335, 240], [430, 204]], waves: [] },
  { name: 'LOT NAD PRZEPISAMI', hint: 'MYSZ LUB STRZAŁKI: LOT, KLIK [J]: STRZAŁ, SPACJA: LASER, ZBIERAJ DYSZE', mode: 'lot' },
  { name: 'SKARBIEC FISKUSA', hint: 'FALĘ UDERZENIOWĄ PRZESKOCZ [L]', mode: 'walka', scene: 'skarbiec',
    bins: [[330, 200], [760, 206], [1180, 198], [1640, 204], [2130, 200]], waves: [
      { at: 60, foes: ['poborca', 'poborca', 'lad'] },
      { at: 520, foes: ['lad', 'poborca', 'granatnik', 'poborca', 'poborca'] },
      { at: 980, foes: ['granatnik', 'lad', 'poborca', 'lad', 'poborca'] },
      { at: 1440, foes: ['poborca', 'poborca', 'lad', 'granatnik', 'poborca', 'lad'] },
      { at: 1900, foes: ['fiskus', 'poborca'] },
    ] },
  { name: 'OBRADY BEZ KOŃCA', hint: 'ILE FAL WYTRZYMASZ?', mode: 'walka', scene: 'sala', endless: true, bins: [[240, 192]], waves: [] },
  { name: 'SKOK NA BUDŻET', hint: 'SKOK [L], CIOS [J], PIANA [I], WŚLIZG [S], ODBIJAJ SIĘ OD ŚCIAN', mode: 'platforma' },
  { name: 'GABINETY 3D', hint: 'MYSZ: OBRÓT, WASD: RUCH, KLIK: CIOS I ODBICIE, PRAWY: PIANA, SPACJA: LASER', mode: 'labirynt' },
  { name: 'ZBIJANIE PODATKÓW', hint: 'MYSZ LUB STRZAŁKI: RUCH, KLIK [J]: PODBICIE, [K]: LASER, PRAWY [I]: WOLNIEJ', mode: 'cegly' },
  { name: 'KOLEJKA DO OKIENKA', hint: 'PROWADŹ KOLEJKĘ DO OKIENKA, ZŁOTY NUMEREK DAJE PROTEKCJĘ, LASER [K]', mode: 'kolejka' },
  { name: 'MUZEUM REWOLUCJI', hint: 'POMNIK LENINA KRUSZY PIANA [I]', mode: 'walka', scene: 'muzeum',
    bins: [[360, 200], [800, 206], [1260, 198], [1720, 204]], waves: [
      { at: 60, foes: ['agitator', 'czerwony', 'agitator', 'agitator'] },
      { at: 500, foes: ['marks', 'agitator', 'czerwony'] },
      { at: 960, foes: ['czerwony', 'czerwony', 'agitator', 'agitator', 'czerwony'] },
      { at: 1420, foes: ['trocki', 'agitator', 'czerwony'] },
      { at: 1880, foes: ['lenin', 'agitator'] },
    ] },
  { name: 'WYSPA VENTOTENE', hint: 'NAJPIERW POKONAJ FEDERALISTÓW, POTEM SPINELLEGO', mode: 'walka', scene: 'wyspa',
    bins: [[330, 200], [760, 206], [1200, 198]], waves: [
      { at: 60, foes: ['rys', 'federalista', 'rys', 'rys'] },
      { at: 520, foes: ['federalista', 'rys', 'federalista', 'rys'] },
      { at: 980, foes: ['rys', 'rys', 'federalista', 'federalista', 'rys'] },
      { at: 1440, foes: ['spinelli', 'federalista', 'federalista'] },
    ] },
  { name: 'WITTENBERGA', hint: 'ROZBIJ DRZWI Z TEZAMI: DOPÓKI STOJĄ, LUTER ZDROWIEJE', mode: 'walka', scene: 'wittenberga',
    bins: [[340, 200], [780, 206], [1220, 198]], waves: [
      { at: 60, foes: ['obrazoburca', 'rys', 'obrazoburca', 'rys'] },
      { at: 520, foes: ['obrazoburca', 'obrazoburca', 'rys', 'rys', 'obrazoburca'] },
      { at: 980, foes: ['rys', 'obrazoburca', 'rys', 'obrazoburca', 'rys'] },
      { at: 1440, foes: ['luter', 'obrazoburca', 'rys'] },
    ] },
  { name: 'BRUKSELSKA WIEŻA BABEL', hint: 'WIEŻA MIESZA JĘZYKI I STEROWANIE. UCISZ JĄ PIANĄ [I]', mode: 'walka', scene: 'bruksela',
    bins: [[350, 200], [800, 206], [1250, 198]], waves: [
      { at: 60, foes: ['tlumacz', 'kolchoz', 'tlumacz'] },
      { at: 520, foes: ['kolchoz', 'tlumacz', 'kolchoz', 'tlumacz', 'kolchoz'] },
      { at: 980, foes: ['tlumacz', 'tlumacz', 'kolchoz', 'kolchoz', 'tlumacz'] },
      { at: 1440, foes: ['babel', 'tlumacz', 'kolchoz'] },
    ] },
  { name: 'KWARANTANNA', hint: 'GDY ROŚNIE OKRĄG, ODSUŃ SIĘ ALBO SKACZ [L]', mode: 'walka', scene: 'kwarantanna',
    bins: [[340, 200], [800, 206], [1230, 198]], waves: [
      { at: 60, foes: ['kontroler', 'kolchoz', 'kontroler'] },
      { at: 520, foes: ['kolchoz', 'kontroler', 'kontroler', 'kolchoz'] },
      { at: 980, foes: ['kontroler', 'kontroler', 'kolchoz', 'kontroler', 'kolchoz'] },
      { at: 1440, foes: ['sanitaryzm', 'kontroler', 'kolchoz'] },
    ] },
  { name: 'WIELKI RESET W DAVOS', hint: 'BIJ MOCNO PODCZAS ODLICZANIA, ŻEBY PRZERWAĆ RESET', mode: 'walka', scene: 'davos',
    bins: [[350, 200], [790, 206], [1240, 198]], waves: [
      { at: 60, foes: ['lobbysta', 'swierszcz', 'swierszcz'] },
      { at: 520, foes: ['swierszcz', 'lobbysta', 'swierszcz', 'lobbysta'] },
      { at: 980, foes: ['lobbysta', 'swierszcz', 'swierszcz', 'swierszcz', 'lobbysta'] },
      { at: 1440, foes: ['reset', 'lobbysta', 'swierszcz'] },
    ] },
  { name: 'KUŹNICA KOŁŁĄTAJOWSKA', hint: 'POKONAJ JEDNEGO, A DRUGI PRZEJMIE JEGO SIŁY', mode: 'walka', scene: 'kuznica',
    bins: [[330, 200], [780, 206], [1220, 198]], waves: [
      { at: 60, foes: ['sankiulota', 'pamflecista', 'sankiulota'] },
      { at: 520, foes: ['pamflecista', 'sankiulota', 'pamflecista', 'sankiulota'] },
      { at: 980, foes: ['sankiulota', 'sankiulota', 'pamflecista', 'pamflecista', 'sankiulota'] },
      { at: 1440, foes: ['geremek', 'zycinski'] },
    ] },
  // Ukryta misja; hero: wygląd i broń bohatera (VARIANTS.hero), 1 to Korwin.
  { name: 'WOLNY RYNEK', hint: 'SZABLA [J], MUSZKA WRACA [K], WYKŁAD USYPIA [I]', mode: 'walka', scene: 'skarbiec', hero: 1, waves: [
      { at: 60, foes: ['poborca', 'urzednik'] },
      { at: 520, foes: ['ets', 'poborca', 'urzednik'] },
      { at: 980, foes: ['zus'] },
      { at: 1440, foes: ['poborca', 'ets', 'ksef'] },
      { at: 1900, foes: ['fiskus'] },
    ] },
  { name: 'SALON WOLTERA', hint: 'ODBIJAJ PAMFLETY GAŚNICĄ [J], TO PRZEBIJE IRONIĘ', mode: 'walka', scene: 'salon',
    bins: [[330, 200], [780, 206], [1220, 198]], waves: [
      { at: 60, foes: ['pamflecista', 'sankiulota'] },
      { at: 520, foes: ['pamflecista', 'sankiulota', 'pamflecista', 'sankiulota'] },
      { at: 980, foes: ['sankiulota', 'pamflecista', 'sankiulota', 'pamflecista', 'sankiulota'] },
      { at: 1440, foes: ['wolter', 'pamflecista'] },
    ] },
  { name: 'PAŁAC CARYCY', hint: 'BIJ CARYCĘ, ŻEBY ODZYSKAĆ ZABRANĄ ZIEMIĘ', mode: 'walka', scene: 'palac',
    bins: [[330, 200], [780, 206], [1220, 198]], waves: [
      { at: 60, foes: ['grenadier', 'targowiczanin', 'grenadier'] },
      { at: 520, foes: ['targowiczanin', 'grenadier', 'targowiczanin', 'grenadier'] },
      { at: 980, foes: ['grenadier', 'grenadier', 'targowiczanin', 'targowiczanin', 'grenadier'] },
      { at: 1440, foes: ['katarzyna', 'targowiczanin'] },
    ] },
  { name: 'ŁUBIANKA', hint: 'W CIEMNOŚCI SZUKAJ CZERWONYCH OCZU I ODSŁOŃ GO LASEREM [K]', mode: 'walka', scene: 'lubianka',
    bins: [[330, 200], [780, 206], [1220, 198]], waves: [
      { at: 60, foes: ['czekista', 'donosiciel', 'czekista'] },
      { at: 520, foes: ['donosiciel', 'czekista', 'donosiciel', 'czekista'] },
      { at: 980, foes: ['czekista', 'donosiciel', 'czekista', 'czekista', 'donosiciel'] },
      { at: 1440, foes: ['dzierzynski', 'czekista'] },
    ] },
  { name: 'ZAMEK EUROKOŁCHOZU', hint: 'ZMIANA BOHATERA [E], CIOS [J], DRZWI I RADA MĘDRCA [W], MAPA [P]', mode: 'zamek' },
  { name: 'KONTRA', hint: 'STRZAŁ [J] TRZYMAJ, CELUJ STRZAŁKAMI, SKOK [L], PADNIJ [S], SALWA [K]', mode: 'kontra' },
  { name: 'MINISTERSTWO RÓWNOŚCI', hint: 'PARYTET CIOSÓW: BIJ RAZ Z LEWEJ, RAZ Z PRAWEJ', mode: 'walka', scene: 'rownosc',
    bins: [[330, 200], [780, 206], [1220, 198]], waves: [
      { at: 60, foes: ['parytet', 'nowomowa', 'parytet'] },
      { at: 520, foes: ['nowomowa', 'parytet', 'nowomowa', 'parytet'] },
      { at: 980, foes: ['parytet', 'nowomowa', 'parytet', 'nowomowa', 'parytet'] },
      { at: 1440, foes: ['kollontaj', 'nowomowa'] },
    ] },
  // --- czolgi ---
  { name: 'WÓZ BOJOWY', hint: 'STRZAŁ [J], LASER [K]. OD OGONA: ZWROT PODATKU. OD CZOŁA: ROZSYPKA', mode: 'czolgi' },
  // --- kaczki ---
  { name: 'POLOWANIE NA DYREKTYWY', hint: 'CELUJ: MYSZ LUB STRZAŁKI, STRZAŁ: KLIK [J], PIANA: PRAWY PRZYCISK [I]', mode: 'kaczki' },
  // --- ring ---
  { name: 'RING IDEI', hint: 'UNIK STRZAŁKAMI, BLOK [S], KORPUS [J], GŁOWA [W]+[J]', mode: 'ring' },
  // --- lemingi ---
  { name: 'PODATNICY', hint: 'WYBIERZ ZADANIE I KLIKNIJ PODATNIKA. [L] PRZYSPIESZA', mode: 'lemingi' },
];
const ENDLESS = 6, CAMPAIGN = [0, 1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 24]; // etapy kampanii po kolei
// Gry do wyboru w menu; path to adres po #/, levels to nazwy poziomów (w kampanii poziomem jest etap).
const GAMES = [
  { path: 'campaign', name: 'KAMPANIA', par: 120, levels: CAMPAIGN.map(i => STAGES[i].name) },
  { path: 'platformer', name: 'PLATFORMÓWKA', stage: 7, par: 80, levels: ['NOCNA ZMIANA', 'BARYKADA TROCKIEGO', 'SZKLARNIA DYREKTYW', 'DACHY STOLICY', 'FABRYKA PRZEPISÓW', 'SKARBIEC FISKUSA', 'SYBERIA', 'MAUZOLEUM', 'MIASTO TEZ', 'WITTENBERGA', 'BRUKSELSKA SODOMA', 'MOST VENTOTENE', 'KOALICJA I OPOZYCJA', 'PAŁAC ZIMOWY', 'CZARNY RYNEK', 'PIWNICE ŁUBIANKI'] },
  { path: '3d', name: 'GABINETY 3D', stage: 8, par: 110, levels: ['CENTRALA ZUS', 'ARCHIWUM PODATKOWE', 'MINISTERSTWO KLIMATU', 'PODZIEMIA IZBY', 'MAUZOLEUM', 'BIBLIOTEKA MARKSA', 'WITTENBERGA'] },
  { path: 'breakout', name: 'ZBIJANIE PODATKÓW', stage: 9, par: 150, levels: ['PIERWSZY PIT', 'MUR Z FAKTUR', 'SZACHOWNICA', 'SKŁADKA ZUS', 'HANDEL EMISJAMI', 'PRZEPISY NIE DO RUSZENIA', 'TWIERDZA', 'SKARBIEC FISKUSA', 'PLAN PIĘCIOLETNI', 'KAPITAŁ', 'WIEŻA BABEL'] },
  { path: 'queue', name: 'KOLEJKA DO OKIENKA', stage: 10, par: 70, levels: ['POCZTA', 'URZĄD GMINY', 'WYDZIAŁ KOMUNIKACJI', 'URZĄD SKARBOWY', 'MINISTERSTWO KOLEJEK', 'KOLEJKA PO WSZYSTKO', 'BIURO POLITYCZNE'] },
  { path: 'endless', name: 'BIJATYKA BEZ KOŃCA', stage: ENDLESS, levels: [] },
  { path: 'chase', name: 'POŚCIG', stage: 1, par: 75, levels: ['KARETA BISMARCKA', 'ZUS NA KÓŁKACH', 'WALEC REWOLUCJI', 'POCIĄG PANCERNY', 'SANIE CARYCY', 'CZARNY SAMOCHÓD'] },
  { path: 'flight', name: 'LOT', stage: 4, par: 125, levels: ['STO KONKRETÓW', 'ZIELONY ŁAD', 'FISKUS W CHMURACH', 'FEDERACJA', 'GWIAZDA ŚMIERCI', 'WIEŻA W CHMURACH', 'SZCZYT W DAVOS'] },
  { path: 'castle', name: 'ZAMEK EUROKOŁCHOZU', stage: 22, par: 1500, levels: ['SZEŚĆ MOCY, SIEDMIU BOSSÓW'] },
  { path: 'contra', name: 'KONTRA', stage: 23, par: 110, levels: ['DŻUNGLA PRZEPISÓW', 'KANAŁY FISKUSA', 'DACHY INFLACJI', 'GNIAZDO PLANISTÓW'] },
  // --- czolgi ---
  { path: 'tanks', name: 'WÓZ BOJOWY', stage: 25, par: 120, levels: ['OBWODNICA', 'MOST SKŁADKOWY', 'SERWEROWNIA', 'BOCZNICA ZUS', 'HUTA EMISJI', 'LODOWISKO FAKTUR', 'PUSZCZA DYREKTYW', 'PLAC DEFILAD', 'TWIERDZA SAFE'] },
  // --- kaczki ---
  { path: 'hunt', name: 'POLOWANIE NA DYREKTYWY', stage: 26, par: 90, levels: ['ŚWIT NAD MIEDZĄ', 'GOŁĘBIE NAD STOLICĄ', 'MAGAZYN AKT', 'FARMA WIATRAKÓW', 'BRUKSELA NOCĄ', 'DRUKARNIA PRZEPISÓW', 'BURZA NAD URZĘDEM', 'WIELKA DYREKTYWA'] },
  // --- ring ---
  { path: 'ring', name: 'RING IDEI', stage: 27, par: 90, levels: ['ŻELAZNY NAROŻNIK', 'WIDMO W RINGU', 'TEZA ZA TEZĄ', 'RUNDA DEKRETÓW', 'FEDERACJA W NAROŻNIKU', 'GRANITOWA SZCZĘKA', 'REWOLUCJA NIE KLĘKA', 'WIELKA KUŹNICA'] },
  // --- lemingi ---
  { path: 'taxpayers', name: 'PODATNICY', stage: 28, par: 180, levels: ['PIERWSZY WNIOSEK', 'CEGŁA I BETON', 'MOST Z SEGREGATORÓW', 'MIĘKKIE LĄDOWANIE', 'CO DRUGI DO ZUS', 'BRAMA KSEF', 'TAŚMA I WINDA', 'SZANOWNY PAN KONTROLER', 'CHMURA ETS', 'OSTATNIA PROSTA'] },
  { path: 'korwin', name: 'TAJNA MISJA', stage: 18, par: 110, hidden: true, levels: ['WOLNY RYNEK'] }, // ukryte zawsze na końcu
];
// Adres -> { game, stage, level } albo null (menu); unlocked: najdalszy dostępny poziom każdej gry. Zablokowany albo brakujący numer cofa do niego.
function parseRoute(hash, unlocked) {
  const [path, n] = hash.replace(/^#?\/?/, '').split('/'), game = GAMES.findIndex(o => o.path === path);
  if (game < 0) return null;
  const level = clamp(/^\d+$/.test(n || '') ? n - 1 : unlocked[game], 0, Math.max(0, Math.min(unlocked[game], GAMES[game].levels.length - 1)));
  return { game, stage: GAMES[game].stage ?? CAMPAIGN[level], level };
}
const routeOf = (game, level) => '#/' + GAMES[game].path + (GAMES[game].levels.length ? '/' + (level + 1) : '');
const levelLength = s => (s.waves.length ? s.waves[s.waves.length - 1].at : 0) + W;
// Ulepszenia wybierane po etapie; każde można brać wielokrotnie.
const PERKS = ['gasnica', 'laser', 'pancerz', 'piana'];
const meleeMul = g => (1 + 0.25 * g.perks.gasnica) * (g.hot ? 1.6 : 1);
// Superstrażak: po grochówce albo po ugaszeniu kilku pożarów. Strój przyjmuje ciosy zamiast życia, ale szybciej się zużywa.
// Trudność: dmg - ciosy w gracza, hp - wytrzymałość wrogów, rate - gęstość wrogów na trasie, tempo - szybkość całej gry.
const TRUD = [{ name: 'ŁATWY', dmg: 0.6, hp: 0.8, rate: 0.8, tempo: 0.88 }, { name: 'NORMALNY', dmg: 1, hp: 1, rate: 1, tempo: 1 }, { name: 'TRUDNY', dmg: 1.3, hp: 1.15, rate: 1.25, tempo: 1.12 }];
const slot = (key, diff) => key + ['@1', '', '@3'][diff]; // osobne rekordy; normalny trzyma stare klucze
const HOT_TIME = 900, HOT_HIT = 300;
function suitUp(g) { g.hot = HOT_TIME; g.energy = g.foam = 100; g.events.push({ type: 'hero', x: g.player.x, y: g.player.y }); }
function suitTakes(g, dmg) {
  if (!g.hot) return dmg * TRUD[g.diff].dmg;
  g.hot = Math.max(1, g.hot - HOT_HIT); return 0;
}
const laserCost = g => Math.max(10, LASER_COST - 7 * g.perks.laser);
const KINDS = {
  eurokrata: { hp: 32, speed: 0.95, dmg: 6, reach: 40, windup: 20, score: 100, blind: 80 },
  komisarz: { hp: 46, speed: 0.75, dmg: 10, reach: 56, windup: 26, score: 200, blind: 80 },
  posel: { hp: 55, speed: 1.2, dmg: 8, reach: 50, windup: 22, score: 250, blind: 80 },
  sledczy: { hp: 44, speed: 1.05, dmg: 5, reach: 46, windup: 32, score: 150, blind: 80 },
  // eager: napiera zawsze, nie czeka w kolejce za innymi
  ksef: { hp: 40, speed: 0.9, dmg: 8, reach: 46, windup: 24, score: 300, blind: 80, eager: true },
  ets: { hp: 58, speed: 0.8, dmg: 9, reach: 50, windup: 26, score: 350, blind: 80 },
  lad: { hp: 80, speed: 0.7, dmg: 8, reach: 46, windup: 22, score: 400, blind: 60 },
  granatnik: { hp: 26, speed: 1.1, dmg: 22, reach: 34, windup: 75, blast: 66, score: 200, blind: 110, eager: true },
  zus: { hp: 210, speed: 0.6, dmg: 11, reach: 84, windup: 36, score: 1500, armor: true, boss: true, eager: true, blind: 25 },
  zielony: { hp: 260, speed: 0.75, dmg: 14, reach: 62, windup: 32, score: 1500, armor: true, boss: true, eager: true, blind: 20 },
  fiskus: { hp: 460, speed: 0.5, dmg: 15, reach: 78, windup: 34, score: 3000, armor: true, boss: true, eager: true, blind: 15 },
  urzednik: { hp: 40, speed: 0.7, dmg: 7, reach: 44, windup: 24, score: 150, blind: 80 }, // rzuca pieczątkami
  poborca: { hp: 52, speed: 0.95, dmg: 8, reach: 48, windup: 24, score: 220, blind: 80 }, // cios zajmuje punkty i laser
  czerwony: { hp: 46, speed: 0.9, dmg: 10, reach: 54, windup: 24, score: 200, blind: 80, eager: true }, // szarżuje
  federalista: { hp: 44, speed: 0.8, dmg: 8, reach: 46, windup: 30, score: 250, blind: 110 }, // tarcza z przodu: piana, tył albo moment jego ciosu
  obrazoburca: { hp: 50, speed: 0.75, dmg: 7, reach: 46, windup: 24, score: 200, blind: 80 }, // trafieniem przybija nową tezę i zdrowieje
  tlumacz: { hp: 42, speed: 0.95, dmg: 6, reach: 46, windup: 24, score: 220, blind: 80 }, // trafieniem na chwilę odwraca sterowanie
  kontroler: { hp: 50, speed: 0.85, dmg: 9, reach: 58, windup: 28, score: 220, blind: 80 }, // cios odrzuca na przepisowy dystans
  lobbysta: { hp: 46, speed: 0.8, dmg: 6, reach: 42, windup: 22, score: 300, blind: 80 }, // opłaca rannych kolegów
  swierszcz: { hp: 30, speed: 1.2, dmg: 8, reach: 84, windup: 32, score: 180, blind: 90 }, // białko przyszłości: doskakuje
  sankiulota: { hp: 44, speed: 0.95, dmg: 9, reach: 74, windup: 28, score: 220, blind: 80 }, // długa pika
  pamflecista: { hp: 34, speed: 1, dmg: 6, reach: 40, windup: 20, score: 200, blind: 80 }, // ulotki z daleka
  grenadier: { hp: 54, speed: 0.75, dmg: 10, reach: 76, windup: 30, score: 240, blind: 80 }, // długi bagnet
  targowiczanin: { hp: 40, speed: 1.1, dmg: 6, reach: 46, windup: 22, score: 220, blind: 80 }, // cios kradnie ładunek lasera
  czekista: { hp: 52, speed: 1, dmg: 9, reach: 48, windup: 24, score: 240, blind: 80, eager: true }, // cios zabiera pianę
  donosiciel: { hp: 34, speed: 1, dmg: 5, reach: 40, windup: 22, score: 200, blind: 90 }, // rzuca donosami, można je odbić
  parytet: { hp: 46, speed: 0.9, dmg: 8, reach: 50, windup: 26, score: 220, blind: 80 }, // cios wyrównuje laser i pianę do niższego paska
  nowomowa: { hp: 38, speed: 0.95, dmg: 6, reach: 42, windup: 22, score: 200, blind: 80 }, // rzuca feminatywami
  kollontaj: { boss: true, hp: 250, speed: 0.75, dmg: 12, reach: 58, windup: 30, score: 3500, armor: true, eager: true, blind: 25 },
  wolter: { boss: true, hp: 210, speed: 1, dmg: 10, reach: 50, windup: 26, score: 3500, armor: true, eager: true, blind: 25 },
  katarzyna: { boss: true, hp: 270, speed: 0.65, dmg: 13, reach: 66, windup: 30, score: 3500, armor: true, eager: true, blind: 20 },
  dzierzynski: { boss: true, hp: 220, speed: 0.8, dmg: 12, reach: 56, windup: 28, score: 3500, armor: true, eager: true, blind: 25 },
  kolchoz: { hp: 48, speed: 0.85, dmg: 9, reach: 60, windup: 26, score: 200, blind: 80 }, // z daleka rzuca ogórkiem o przepisowej krzywiźnie
  sanitaryzm: { boss: true, hp: 250, speed: 0.6, dmg: 12, reach: 70, windup: 32, score: 3500, armor: true, eager: true, blind: 20 },
  reset: { boss: true, hp: 260, speed: 0.55, dmg: 13, reach: 74, windup: 32, score: 3500, armor: true, eager: true, blind: 15 },
  // duet: gdy jeden padnie, drugi przejmuje jego siły i staje się Kołłątajem
  geremek: { boss: true, hp: 120, speed: 0.6, dmg: 11, reach: 58, windup: 30, score: 1500, armor: true, blind: 30 },
  zycinski: { boss: true, hp: 120, speed: 0.85, dmg: 10, reach: 54, windup: 26, score: 1500, armor: true, eager: true, blind: 30 },
  kollataj: { boss: true, hp: 230, speed: 0.75, dmg: 13, reach: 62, windup: 28, score: 4000, armor: true, eager: true, blind: 20 },
  agitator: { hp: 30, speed: 1.15, dmg: 6, reach: 46, windup: 22, score: 120, blind: 90 },
  rys: { hp: 42, speed: 1.55, dmg: 10, reach: 84, windup: 34, score: 250, blind: 90, eager: true }, // variant 0: udaje owcę, 1: zdemaskowany
  // wrogowie ideowi: widmo znika, pomnik trzeba skruszyć pianą, rewolucja wraca po klęsce, federacja osłania
  marks: { boss: true, hp: 200, speed: 0.65, dmg: 12, reach: 58, windup: 30, score: 2500, armor: true, eager: true, blind: 25 },
  lenin: { boss: true, hp: 200, speed: 0.6, dmg: 15, reach: 62, windup: 30, score: 3000, armor: true, eager: true, blind: 12 },
  trocki: { boss: true, hp: 170, speed: 0.9, dmg: 11, reach: 56, windup: 24, score: 2500, armor: true, eager: true, blind: 25 },
  bismarck: { boss: true, hp: 240, speed: 0.7, dmg: 13, reach: 60, windup: 28, score: 3000, armor: true, blind: 25 }, // jeździ w pościgu
  spinelli: { boss: true, hp: 210, speed: 0.7, dmg: 13, reach: 60, windup: 28, score: 3000, armor: true, eager: true, blind: 25 },
  luter: { boss: true, hp: 240, speed: 0.7, dmg: 12, reach: 60, windup: 28, score: 3000, armor: true, eager: true, blind: 25 },
  babel: { boss: true, hp: 300, speed: 0.4, dmg: 14, reach: 78, windup: 34, score: 4000, armor: true, eager: true, blind: 12 },
  drzwi: { hp: 32, speed: 0, dmg: 0, reach: 0, windup: 1, score: 95, armor: true, blind: 20 }, // stoją, dopóki ktoś ich nie rozbije
  robespierre: { boss: true, hp: 230, speed: 0.7, dmg: 16, reach: 64, windup: 30, score: 1000, armor: true, blind: 25 },
};
// Trzy ciosy gaśnicą; ostatni przewraca.
const THROWS = { kolchoz: 'ogorek', urzednik: 'stempel', pamflecista: 'paper', donosiciel: 'paper', nowomowa: 'slowo' }; // czym rzucają z daleka
const COMBO = [
  { dmg: 9, hit: 9, len: 21, reach: 64 },
  { dmg: 11, hit: 9, len: 22, reach: 64 },
  { dmg: 17, hit: 13, len: 32, reach: 70, knock: true },
];
const AIR_HIT = { dmg: 14, from: 4, reach: 58 };
const FOAM = { min: 10, drain: 1, refill: 0.12, reach: 150, band: 18, pulse: 6 };
// Płonące śmietniki: ugaszenie pianą leczy.
const BIN_FIRE = 6, BIN_HEAL = 20;
const DODGE_Z = 20; // powyżej tej wysokości ciosy wrogów chybiają
// Polski Ład: każda poprawka to inny atak (zwykły, długa taśma papieru, szarża).
const LAD_MODES = [{}, { reach: 88, dmg: 6, windup: 34 }, { speed: 1.6, dmg: 12, windup: 28 }];
const WARP_TIME = 44, WARP_EVERY = 170; // KSeF: czas zniknięcia i odstęp
function stats(f) {
  if (f.kind === 'lad') return { ...KINDS.lad, ...LAD_MODES[f.variant] };
  if (f.kind === 'rys' && !f.variant) return { ...KINDS.rys, speed: 0.55 };
  if (f.kind === 'zielony') return { ...KINDS.zielony, dmg: Math.round(6 + 14 * f.hp / f.maxHp) }; // im większa, tym mocniej bije
  if (f.kind === 'trocki' && f.clock % 230 < 70 && f.cd <= 0) return { ...KINDS.trocki, speed: 2.6 }; // szarża
  if (f.kind === 'czerwony' && f.clock % 220 < 55 && f.cd <= 0) return { ...KINDS.czerwony, speed: 2.2 };
  if ((f.kind === 'zycinski' || f.kind === 'kollataj') && f.clock % 240 < 60 && f.cd <= 0) return { ...KINDS[f.kind], speed: 2.5 };
  return KINDS[f.kind];
}
const COMBO_TIME = 130, COMBO_WAVE = 12; // seria ciosów bez oberwania; co COMBO_WAVE trafień fala piany
function stepCombo(g) {
  if (g.comboT > 0 && --g.comboT === 0) g.combo = 0;
  if (g.combo < COMBO_WAVE * ((g.waves || 0) + 1)) { if (!g.combo) g.waves = 0; return; }
  const combo = g.combo; g.waves = Math.floor(combo / COMBO_WAVE);
  g.score += combo * 20; g.foam = 100; g.energy = Math.min(100, g.energy + 30);
  g.events.push({ type: 'foamwave', x: g.player.x, y: g.player.y });
  for (const f of g.foes) if (f.x > g.cam - 20 && f.x < g.cam + W + 20) { crack(g, f, { x: f.x, y: f.y }); damage(g, f, 14, f.x < g.player.x ? -1 : 1, true); }
  g.combo = combo; // sama fala nie nabija serii
}
// Ryś w owczej skórze zdradza się przy pierwszym skoku albo ciosie.
function unmask(g, f, at) {
  if (f.kind !== 'rys' || f.variant) return;
  f.variant = 1; g.events.push({ type: 'unmask', ...at });
}
const LEAPS = ['rys', 'swierszcz'];
const POUNCE = 14; // tyle klatek leci ryś, zanim uderzy
const FLOORS_UP = 5, MIX_TIME = 260; // wieża Babel: piętra i czas pomieszania języków
const DISTANCE = 92, RESET_STOP = 26; // sanitarny dystans; tyle obrażeń przerywa odliczanie do resetu
const QUOTA = 40; // parytet Kołłontaj: przewaga obrażeń z jednej strony
const CRACK = 6; // tyle porcji piany kruszy pomnik
// Osłony szefów: pomnik Lenina i federacja Spinellego. Zwraca obrażenia, które naprawdę przejdą.
function shielded(g, f, dmg, foes, at) {
  const text = f.kind === 'lenin' && !f.variant ? 'TO POMNIK! UŻYJ PIANY!' : f.kind === 'spinelli' && foes.some(o => o !== f && o.hp > 0) ? 'CHRONI GO FEDERACJA!'
    : f.kind === 'wolter' && !(f.open > 0) ? 'IRONIA! ODBIJ PAMFLET!' : f.kind === 'dzierzynski' && !f.variant ? 'UKRYŁ SIĘ! UŻYJ LASERA!' : null;
  if (!text) return dmg;
  g.events.push({ type: 'clank', text, ...at });
  return dmg * 0.15;
}
function crack(g, f, at) {
  if (f.kind !== 'lenin' || f.variant || ++f.crack < CRACK) return;
  f.variant = 1; f.crack = f.clock = 0; g.events.push({ type: 'crack', ...at });
}
// Rewolucja permanentna: pierwszą klęskę Trocki przeżywa.
function revolts(g, f, at) {
  if (f.kind !== 'trocki' || f.hp > 0 || f.again) return;
  f.again = true; f.hp = f.maxHp / 2; g.events.push({ type: 'tax', text: 'REWOLUCJA TRWA!', ...at });
}
// Duet: pierwszy pokonany oddaje siły drugiemu. Gdy padają naraz, Kołłątaj i tak powstaje.
// Walczą poglądy, nie osoby: złączone dają Kołłątaja, wg powiedzenia „skrzyżowanie Geremka z Życińskim”.
const DUO = { geremek: 'zycinski', zycinski: 'geremek' };
function merges(g, f) {
  if (f.hp > 0 || !DUO[f.kind]) return;
  const other = g.foes.find(o => o.kind === DUO[f.kind] && o.hp > 0), heir = other || f;
  if (!other && !g.foes.some(o => o.kind === DUO[f.kind])) return; // walczył sam
  const hp = Math.round(KINDS.kollataj.hp * heir.maxHp / KINDS[heir.kind].hp);
  Object.assign(heir, { variant: heir.kind === 'zycinski' ? 1 : 0, kind: 'kollataj', hp, maxHp: hp, clock: 0, cd: 60, safe: 50 });
  if (heir !== f) setState(heir, 'idle');
  g.events.push({ type: 'boss', kind: 'kollataj' }, { type: 'boom', x: heir.x, y: heir.y });
}
// Dekrety Robespierre'a: złamany zakaz boli, a dotrzymany do końca obraca się przeciw niemu.
const DECREES = { jump: 'ZAKAZ SKAKANIA!', laser: 'ZAKAZ LASERA!', foam: 'ZAKAZ PIANY!' }, DECREE = 220, DECREE_WARN = 70;
function stepDecree(g, inp) {
  const d = g.decree, p = g.player, boss = d && g.foes.find(f => f.kind === 'robespierre' && f.hp > 0);
  if (!boss) { g.decree = null; return; }
  if (--d.t < DECREE && inp[d.ban]) { g.decree = null; damage(g, p, 10, -p.face, false); g.events.push({ type: 'clank', text: 'DEKRET ZŁAMANY!', x: p.x, y: p.y }); }
  else if (d.t <= 0) { g.decree = null; damage(g, boss, 25, -boss.face, false); g.events.push({ type: 'doused', text: 'DEKRET UPADŁ!', x: boss.x, y: boss.y }); }
}
const PARTITIONS = 3, PARTITION = 42, REGAIN = 40, RETREAT = 170; // rozbiory: ile, szerokość zaboru, obrażenia za odzyskanie; Wolter trzyma dystans
const LOCK_CYCLE = 400, LOCK_SHUT = 170; // ZUS: zamknięty przez LOCK_SHUT klatek z każdego cyklu
const BARWY = 5; // ile klubów ma poseł obrotowy
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function fighter(kind, x, y) {
  const hp = kind === 'hero' ? 100 : KINDS[kind].hp;
  return { kind, x, y, z: 0, vx: 0, vz: 0, face: 1, hp, maxHp: hp, state: 'idle', t: 0, combo: 0, queued: false, cd: 40, safe: 0, flash: 0, walk: 0, variant: 0, side: 1, warp: 100, clock: 0, crack: 0 };
}

// Małe gry w osobnych plikach: { init(g), step(g, inp), draw(), hud?(), thumb: [klatki, x, y, setup?], cursor? }; stan trzymają w g[nazwa trybu].
const MINI = {};
const miniOf = g => MINI[STAGES[g.stage].mode];
const initMode = g => (miniOf(g)?.init || MODE_INIT[STAGES[g.stage].mode])?.(g);
const MODE_INIT = { kontra: g => initKontra(g), zamek: g => initCastle(g), platforma: g => initPlat(g), labirynt: g => initMaze(g), cegly: g => initBricks(g), kolejka: g => initQueue(g), poscig: g => initRide(g), lot: g => initRide(g) };
// Koniec poziomu: chwila na wybuchy, potem następny poziom albo wygrana.
function clearLevel(g) { if (!g.cleared) { g.cleared = 70; g.events.push({ type: 'cleared' }); } }
function nextLevel(g) {
  const p = g.player;
  if (g.level + 1 >= g.levels) return finish(g);
  g.level++; g.boss = null; g.levelT = g.t;
  Object.assign(p, { hp: Math.min(p.maxHp, p.hp + 40), z: 0, vx: 0, vy: 0, vz: 0, push: 0, safe: 60, flash: 0 });
  initMode(g);
  g.events.push({ type: 'level' });
}

// picks: numery ulepszeń z PERKS wybranych po poprzednich etapach; level..levels: od którego poziomu i ile ich jest (kampania gra tylko pierwszy)
function newGame(stage = 0, picks = [], score = 0, level = 0, levels = 1, diff = 1) {
  const s = STAGES[stage], perks = Object.fromEntries(PERKS.map((name, i) => [name, picks.filter(n => n === i).length]));
  const g = { stage, level, levels, diff, cleared: 0, perks, t: 0, levelT: 0, combo: 0, comboT: 0, cam: 0, wave: 0, locked: false, rest: 0, score, energy: 100, foam: 100, state: 'play', endT: 0, margin: 0, hot: 0, doused: 0,
    player: fighter('hero', 70, 222), foes: [], items: [], shots: [], bins: (s.bins || []).map(([x, y]) => ({ x, y, fire: s.budget ? 0 : BIN_FIRE })), events: [] };
  g.player.variant = s.hero || 0;
  g.player.hp = g.player.maxHp = 100 + 25 * perks.pancerz + (s.hero ? 50 : 0);
  if (s.budget) Object.assign(g, { budget: 100, time: s.time, nextFire: 60, nextFoe: 200, bossOut: false });
  initMode(g);
  return g;
}

function setState(f, state) { f.state = state; f.t = 0; }

function damage(g, f, dmg, dir, knock) {
  if (f.kind === 'hero' && f.dash > 0) { // unik w porę: cios chybia i ładuje laser
    if (!f.dodged) { f.dodged = true; g.energy = Math.min(100, g.energy + 20); g.score += 50; g.events.push({ type: 'parry', text: 'UNIK!', x: f.x, y: f.y }); }
    return false;
  }
  if (f.state === 'down' || f.state === 'ghost' || f.safe > 0 || f.hp <= 0) return false;
  const shield = f.kind === 'federalista' && dir === -f.face && f.state !== 'attack' && f.state !== 'foamed';
  const armor = f.kind !== 'hero' && (KINDS[f.kind].armor || shield);
  if (shield) { dmg *= 0.35; g.events.push({ type: 'clank', text: 'TARCZA!', x: f.x, y: f.y }); }
  const shut = f.kind === 'zus' && f.variant === 0;
  if (shut) { dmg *= 0.25; g.events.push({ type: 'clank', x: f.x, y: f.y }); }
  if (f.kind !== 'hero') dmg = shielded(g, f, dmg, g.foes, { x: f.x, y: f.y });
  if (f.kind === 'kollontaj') { // parytet: żadna strona nie może zadać o QUOTA więcej niż druga
    if (f.bias * dir >= QUOTA) { dmg *= 0.15; g.events.push({ type: 'clank', text: 'PARYTET! TERAZ Z DRUGIEJ STRONY!', x: f.x, y: f.y }); }
    else f.bias = (f.bias || 0) + dir * dmg;
  }
  if (f.kind === 'hero') { if (g.hot) knock = false; dmg = suitTakes(g, dmg); } else dmg /= TRUD[g.diff].hp;
  f.hp = Math.max(0, f.hp - dmg);
  if (f.kind === 'hero') g.combo = 0; else { g.combo++; g.comboT = COMBO_TIME; }
  revolts(g, f, { x: f.x, y: f.y }); merges(g, f);
  unmask(g, f, { x: f.x, y: f.y });
  f.flash = 6;
  if (f.hp === 0 || (knock && !armor)) {
    setState(f, 'down'); f.vx = dir * 3; f.vz = 3.4; f.face = -dir;
  } else if (!armor || knock) {
    setState(f, 'hurt'); f.vx = dir * 1.6;
  }
  if (f.kind === 'posel' && f.hp > 0) { // zmienia klub i przechodzi na drugą stronę
    f.variant = (f.variant + 1) % BARWY; f.side = f.x > g.player.x ? -1 : 1; f.cd = 45;
    g.events.push({ type: 'switch', kind: f.kind, x: f.x, y: f.y });
  }
  if (f.kind === 'lad' && f.hp > 0) {
    f.variant = (f.variant + 1) % LAD_MODES.length;
    g.events.push({ type: 'switch', kind: f.kind, x: f.x, y: f.y });
  }
  if (f.hp === 0 && f.kind !== 'hero') { g.score += KINDS[f.kind].score; g.events.push({ type: 'quip', kind: f.kind, x: f.x, y: f.y }); }
  g.events.push({ type: 'hit', x: f.x, y: f.y, dir, knock: !!knock, hero: f.kind === 'hero' });
  return true;
}

// Bezwładność, lot i wstawanie; true, gdy postać nie panuje nad sobą.
function stunned(g, f) {
  f.t++; f.safe = Math.max(0, f.safe - 1); f.flash = Math.max(0, f.flash - 1);
  f.x += f.vx; f.z = Math.max(0, f.z + f.vz);
  if (f.z > 0) f.vz -= 0.25;
  else { if (f.vz < -1 && f.state === 'down') g.events.push({ type: 'thud', x: f.x, y: f.y }); f.vz = 0; f.vx *= 0.82; }
  if (f.state === 'hurt' && f.t > 18 && f.z === 0) setState(f, 'idle');
  if (f.state === 'foamed' && f.t > KINDS[f.kind].blind) setState(f, 'idle');
  if (f.state === 'down' && f.hp > 0 && f.t > 62) { setState(f, 'idle'); f.safe = f.kind === 'hero' ? 70 : 12; }
  return f.state === 'hurt' || f.state === 'down' || f.state === 'foamed';
}

function move(f, dx, dy, speed) {
  const n = Math.hypot(dx, dy);
  if (n < 0.01) { if (f.state === 'walk') setState(f, 'idle'); return; }
  if (f.state !== 'walk') setState(f, 'walk');
  f.x += dx / n * speed; f.y = clamp(f.y + dy / n * speed * 0.7, FLOOR_TOP, FLOOR_BOT);
  f.walk += speed;
}

function strike(g, p, reach, band, dmg, knock, laser) {
  let n = 0;
  for (const f of g.foes) {
    const ahead = (f.x - p.x) * p.face;
    if (ahead < -12 || ahead > reach || Math.abs(f.y - p.y) > band) continue;
    if (laser && f.kind === 'dzierzynski' && !f.variant && f.hp > 0 && f.state !== 'ghost') { f.variant = 1; f.lit = 300; g.events.push({ type: 'lock', open: true, text: 'MAM CIĘ!', x: f.x, y: f.y }); }
    if (laser && f.kind === 'ets' && f.hp > 0) { // laser to emisja: ETS na niej zarabia
      f.hp = Math.min(f.maxHp, f.hp + 20); g.events.push({ type: 'tax', text: 'OPŁATA ZA EMISJĘ!', x: f.x, y: f.y });
    } else if (damage(g, f, dmg, p.face, knock)) n++;
  }
  return n;
}

// Piana oślepia i odpycha; zostawia co najmniej 1 HP, dobić trzeba czymś innym.
function sprayFoam(g, p) {
  g.foam = Math.max(0, g.foam - FOAM.drain);
  g.events.push({ type: 'foam', x: p.x, y: p.y, dir: p.face, t: p.t });
  if (p.t % FOAM.pulse) return;
  for (const b of g.bins) {
    const ahead = (b.x - p.x) * p.face;
    if (!b.fire || ahead < 0 || ahead > FOAM.reach || Math.abs(b.y - p.y) > FOAM.band) continue;
    b.fire = g.hot ? 0 : b.fire - 1;
    if (b.fire === 0) { if (g.budget) g.budget = Math.min(100, g.budget + 5); p.hp = Math.min(p.maxHp, p.hp + (STAGES[g.stage].budget ? 4 : BIN_HEAL)); g.score += 50; g.events.push({ type: 'doused', x: b.x, y: b.y }); if (++g.doused % (STAGES[g.stage].budget ? 6 : 3) === 0) suitUp(g); }
  }
  for (const f of g.foes) {
    const ahead = (f.x - p.x) * p.face;
    if (ahead < 0 || ahead > FOAM.reach || Math.abs(f.y - p.y) > FOAM.band || f.state === 'down' || f.state === 'ghost' || f.safe > 0) continue;
    f.hp = Math.max(Math.min(f.hp, 1), f.hp - (g.hot ? 4 : 1));
    crack(g, f, { x: f.x, y: f.y });
    if (f.kind === 'babel') g.mix = 0;
    setState(f, 'foamed'); f.vx = p.face * (KINDS[f.kind].armor ? 0.3 : 1);
  }
}

// Unik: dwa szybkie wciśnięcia w tę samą stronę.
const DASH = 14, DASH_TAP = 15, DASH_REST = 45;
function stepDash(g, inp) {
  const p = g.player, tap = inp.x && inp.x !== p.heldX ? inp.x : 0;
  p.heldX = inp.x; p.dash = Math.max(-DASH_REST, (p.dash ?? -DASH_REST) - 1);
  if (!tap) return;
  if (tap === p.tapX && g.t - p.tapT < DASH_TAP && p.dash === -DASH_REST && (p.state === 'idle' || p.state === 'walk')) {
    p.dash = DASH; p.dodged = false; p.vx = tap * 10; p.face = tap; p.tapX = 0;
    g.events.push({ type: 'dash', x: p.x, y: p.y, dir: tap });
  } else { p.tapX = tap; p.tapT = g.t; }
}
function stepPlayer(g, inp) {
  const p = g.player;
  stepDash(g, inp);
  if (!stunned(g, p)) {
    if (p.state === 'attack') {
      const c = COMBO[p.combo];
      if (inp.hit && p.t > 4) p.queued = true;
      if (p.t === c.hit) {
        g.events.push({ type: 'swing', x: p.x + p.face * 50, y: p.y, dir: p.face, foam: !!c.knock && !p.variant });
        g.energy = Math.min(100, g.energy + 7 * strike(g, p, c.reach, 15, c.dmg * meleeMul(g), c.knock));
        if (!STAGES[g.stage].budget) for (const b of g.bins) if (!b.fire && (b.x - p.x) * p.face > -8 && (b.x - p.x) * p.face < c.reach && Math.abs(b.y - p.y) < 18) { b.vx = p.face * 5; b.hits = []; g.events.push({ type: 'roll' }); }
      }
      if (p.t >= c.len) {
        const next = p.queued && p.combo < 2 ? p.combo + 1 : -1;
        setState(p, next < 0 ? 'idle' : 'attack'); p.combo = Math.max(0, next); p.queued = false;
        if (inp.x) p.face = Math.sign(inp.x);
      }
    } else if (p.state === 'laser') {
      if (p.t === LASER_ON && p.variant) { g.bow = { x: p.x + p.face * 20, y: p.y, vx: p.face * 11, back: -p.face * 0.25, hits: [] }; g.events.push({ type: 'mucha' }); }
      else if (p.t === LASER_ON) { g.events.push({ type: 'laser' }); strike(g, p, W, 17, 36 + 8 * g.perks.laser, true, true); }
      if (p.t >= LASER_TIME) setState(p, 'idle');
    } else if (p.state === 'jump' || p.state === 'jumphit') {
      if (p.state === 'jump' && inp.hit) { setState(p, 'jumphit'); p.queued = false; }
      if (p.state === 'jumphit') {
        if (p.t === AIR_HIT.from) g.events.push({ type: 'swing', x: p.x + p.face * 45, y: p.y, dir: p.face });
        // queued: cios już trafił, jeden skok = jedno trafienie
        const n = p.t >= AIR_HIT.from && !p.queued ? strike(g, p, AIR_HIT.reach, 15, AIR_HIT.dmg * meleeMul(g), true) : 0;
        if (n) { p.queued = true; g.energy = Math.min(100, g.energy + 7 * n); }
      }
      if (p.z === 0) { setState(p, 'idle'); p.vx = 0; p.queued = false; }
    } else if (p.state === 'foam') {
      if (inp.x) p.face = Math.sign(inp.x);
      if (g.foam > 0 && (inp.foam || p.t < 10)) sprayFoam(g, p);
      else setState(p, 'idle');
    } else if (inp.foam && g.foam >= FOAM.min) {
      setState(p, 'foam');
    } else if (inp.jump) {
      if (inp.x) p.face = Math.sign(inp.x);
      setState(p, 'jump'); p.vz = 4.8; p.vx = inp.x * 2.4;
      g.events.push({ type: 'jump' });
    } else if (inp.laser && g.energy >= laserCost(g)) {
      g.energy -= laserCost(g); setState(p, 'laser');
    } else if (inp.hit) {
      setState(p, 'attack'); p.combo = 0; p.queued = false;
    } else {
      if (inp.laser) g.events.push({ type: 'empty' });
      if (inp.x) p.face = Math.sign(inp.x);
      move(p, inp.x, inp.y, 1.9);
    }
  }
  p.x = clamp(p.x, g.cam + 22 + g.margin, g.cam + W - 22 - g.margin);
  g.energy = Math.min(100, g.energy + 0.09);
  if (p.state !== 'foam') g.foam = Math.min(100, g.foam + FOAM.refill * (STAGES[g.stage].budget ? 3 : 1) * (1 + 0.5 * g.perks.piana));
}

// Komisja śledcza: otacza z dwóch stron i uderza jednocześnie, gdy wszyscy sprawni są na miejscu.
function stepProbe(g, f) {
  const p = g.player, k = KINDS.sledczy;
  const team = g.foes.filter(o => o.kind === 'sledczy' && o.hp > 0), slot = team.indexOf(f);
  const near = o => Math.abs(p.x - o.x) < k.reach && Math.abs(p.y - o.y) < 12;
  const able = team.filter(o => o.state === 'idle' || o.state === 'walk');
  f.face = p.x < f.x ? -1 : 1;
  f.cd--;
  const chase = p.state !== 'down' && p.hp > 0;
  // po 90 klatkach czekania na resztę uderza ten, kto może
  if (chase && f.cd <= 0 && near(f) && (f.cd < -90 || able.every(o => o.cd <= 0 && near(o)))) {
    const squad = f.cd < -90 ? [f] : able;
    for (const o of squad) { setState(o, 'attack'); o.face = p.x < o.x ? -1 : 1; }
    g.events.push({ type: 'question', x: f.x, y: f.y });
    return;
  }
  const gap = !chase ? 120 : f.cd > 0 ? 74 : 32, off = slot === 2 ? (p.y + 10 > FLOOR_BOT ? -10 : 10) : 0;
  const mx = clamp(p.x + (slot === 1 ? -gap : gap), g.cam + 14, g.cam + W - 14) - f.x, my = clamp(p.y + off, FLOOR_TOP, FLOOR_BOT) - f.y;
  move(f, Math.abs(mx) > 3 ? mx : 0, Math.abs(my) > 1 ? my : 0, k.speed);
}

// Granatnik: wybuch rani wszystkich w pobliżu, także innych wrogów.
function explode(g, f) {
  const k = KINDS.granatnik, p = g.player, near = o => Math.abs(o.x - f.x) < k.blast && Math.abs(o.y - f.y) < 26;
  g.events.push({ type: 'boom', x: f.x, y: f.y });
  f.hp = 0; f.state = 'down'; f.t = 80; // znika od razu
  if (near(p) && p.z < DODGE_Z) damage(g, p, k.dmg, p.x < f.x ? -1 : 1, true);
  for (const o of g.foes) if (o !== f && near(o)) damage(g, o, k.dmg, o.x < f.x ? -1 : 1, true);
}

// Zachowania szefów ponad zwykłą walkę; true = zajęty, pomiń resztę.
function stepBoss(g, f) {
  f.clock++;
  if (f.kind === 'zus') {
    const open = f.clock % LOCK_CYCLE >= LOCK_SHUT ? 1 : 0;
    if (open !== f.variant) { f.variant = open; g.events.push({ type: 'lock', open, x: f.x, y: f.y }); }
  }
  const idle = f.state === 'idle' || f.state === 'walk';
  if (f.kind === 'marks') {
    if (f.clock % 150 === 100 && idle) { g.shots.push({ x: f.x + f.face * 24, y: f.y, vx: f.face * 3, book: true }); g.events.push({ type: 'whoosh' }); }
    if (f.clock % 320 === 319 && idle) { setState(f, 'ghost'); g.events.push({ type: 'warp', x: f.x, y: f.y, text: 'WIDMO KRĄŻY!' }); }
  }
  if (f.kind === 'robespierre' && f.clock % 480 === 120) { const ban = Object.keys(DECREES)[Math.floor(f.clock / 480) % 3]; g.decree = { ban, t: DECREE + DECREE_WARN }; g.events.push({ type: 'decree' }); }
  if (f.kind === 'katarzyna') { // rozbiory: zabiera brzegi areny, ciosy je odzyskują
    f.parts ??= 0; f.mark ??= f.hp;
    if (f.clock % 400 === 150) {
      if (f.parts < PARTITIONS) { f.parts++; f.mark = f.hp; } else f.hp = f.mark = Math.min(f.maxHp, f.hp + 20);
      g.events.push({ type: 'lock', text: ['I ROZBIÓR!', 'II ROZBIÓR!', 'III ROZBIÓR!'][f.parts - 1], x: f.x, y: f.y });
    }
    if (f.parts && f.mark - f.hp >= REGAIN) { f.parts--; f.mark = f.hp; g.events.push({ type: 'doused', text: 'ZIEMIA ODZYSKANA!', x: f.x, y: f.y }); }
  }
  if (f.kind === 'wolter') { // z daleka sypie pamfletami; odbity odbiera mu ironię
    f.open = Math.max(0, (f.open || 0) - 1);
    if (f.clock % (f.hp < f.maxHp / 2 ? 85 : 115) === 60 && idle && !f.open) { g.shots.push({ x: f.x + f.face * 24, y: g.player.y, vx: f.face * 2.9, paper: true }); g.events.push({ type: 'whoosh' }); }
  }
  if (f.kind === 'kollontaj') {
    if (f.clock % 170 === 90 && idle) { g.shots.push({ x: f.x + f.face * 24, y: g.player.y, vx: f.face * 2.8, slowo: true }); g.events.push({ type: 'whoosh' }); }
    if (f.clock % 600 === 300 && g.foes.length < 3) { ['parytet', 'nowomowa'].forEach((k, i) => spawn(g, k, i)); g.events.push({ type: 'lock', text: 'PARYTET W SKŁADZIE!', x: f.x, y: f.y }); }
  }
  if (f.kind === 'dzierzynski') { // w mroku prawie nietykalny, światło lasera go odsłania
    if (!f.variant) g.energy = Math.min(100, g.energy + 0.14);
    else if (--f.lit <= 0 && idle) { f.variant = 0; setState(f, 'ghost'); g.events.push({ type: 'warp', text: 'ZNIKNĄŁ W MROKU!', x: f.x, y: f.y }); }
    if (f.clock % 560 === 260 && g.foes.length < 3) for (const i of [0, 1]) spawn(g, ['czekista', 'donosiciel'][i], i);
  }
  if (f.kind === 'trocki' && f.clock % 230 === 0) f.cd = 0;
  if ((f.kind === 'zycinski' || f.kind === 'kollataj') && f.clock % 240 === 0) f.cd = 0;
  if ((f.kind === 'geremek' || f.kind === 'kollataj') && f.clock % 190 === 130 && idle) { for (const d of f.kind === 'kollataj' ? [-26, 0, 26] : [0]) g.shots.push({ x: f.x + f.face * 24, y: f.y + d, vx: f.face * 2.8, paper: true }); g.events.push({ type: 'whoosh' }); }
  if (f.kind === 'sanitaryzm') { // lockdown zwęża arenę, okrąg dystansu odrzuca
    const p = g.player, c = f.clock % 260;
    f.lock = Math.max(0, (f.lock || 0) - 1);
    if (f.clock % 560 === 90) { f.lock = 250; g.events.push({ type: 'tax', text: 'LOCKDOWN!', x: f.x, y: f.y }); }
    f.pulse = c >= 170 && c < 230 ? c - 169 : 0;
    if (c === 170) g.events.push({ type: 'clank', text: 'DYSTANS 1,5 M!', x: f.x, y: f.y });
    if (c === 230) { g.events.push({ type: 'quake' }); if (Math.abs(p.x - f.x) < DISTANCE && Math.abs(p.y - f.y) < 34 && p.z < DODGE_Z) damage(g, p, 12, p.x < f.x ? -1 : 1, true); }
    if (f.pulse) { if (f.state === 'attack' || f.state === 'walk') setState(f, 'idle'); return true; }
  }
  if (f.kind === 'reset') { // odliczanie przerywa dopiero porządne lanie
    if (f.clock % 540 === 200) { f.count = 150; f.mark = f.hp; g.events.push({ type: 'tax', text: 'RESET ZA CHWILĘ!', x: f.x, y: f.y }); }
    if (f.count > 0) {
      if (f.mark - f.hp >= RESET_STOP) { f.count = 0; f.cd = 130; g.events.push({ type: 'doused', x: f.x, y: f.y, text: 'RESET PRZERWANY!' }); }
      else if (--f.count === 0) {
        f.hp = Math.min(f.maxHp, f.hp + 60); g.combo = 0; g.foam *= 0.5; g.energy *= 0.5;
        g.events.push({ type: 'warp', x: g.player.x, y: g.player.y, text: 'WIELKI RESET!' }); g.player.x = g.cam + 50; g.player.safe = Math.max(g.player.safe, 30);
      } else if (f.count % 30 === 0) g.events.push({ type: 'tick' });
    }
    if (f.clock % 180 === 110 && idle) { g.shots.push({ x: f.x + f.face * 30, y: g.player.y, vx: f.face * 2.9, snow: true }); g.events.push({ type: 'whoosh' }); }
  }
  if (f.kind === 'lenin') {
    if (f.variant && f.clock > 420) { f.variant = 0; f.clock = 0; g.events.push({ type: 'crack', x: f.x, y: f.y, back: true }); }
    if (g.t % 620 === 0 && g.foes.length < 4) for (const i of [0, 1]) spawn(g, ['agitator', 'czerwony'][i], i);
  }
  if (f.kind === 'spinelli' && f.clock % 700 === 0 && g.foes.length < 3) for (const i of [0, 1]) spawn(g, 'federalista', i);
  if (f.kind === 'babel') { // traci piętra, odbudowuje tylko bieżące; co jakiś czas miesza języki
    const part = f.maxHp / FLOORS_UP, floors = Math.max(1, Math.ceil(f.hp / part));
    if (floors < f.variant) { f.variant = floors; g.events.push({ type: 'floor', x: f.x, y: f.y }); }
    f.hp = Math.min(f.variant * part, f.hp + 0.05);
    if (f.clock % 520 === 160) { g.mix = MIX_TIME; g.events.push({ type: 'mix', x: f.x, y: f.y }); }
    if (f.clock % 210 === 120 && idle) { g.shots.push({ x: f.x + f.face * 40, y: g.player.y, vx: f.face * 2.9, word: Math.floor(f.clock / 210) }); g.events.push({ type: 'whoosh' }); }
  }
  if (f.kind === 'luter') { // przybija tezy do drzwi; każde stojące drzwi go leczą
    const doors = g.foes.filter(o => o.kind === 'drzwi' && o.hp > 0).length;
    f.hp = Math.min(f.maxHp, f.hp + doors * 0.05);
    if (f.clock % 420 === 90 && doors < 2) {
      g.foes.push(Object.assign(fighter('drzwi', clamp(f.x - f.face * 46, g.cam + 40, g.cam + W - 40), f.y), { face: f.face }));
      g.events.push({ type: 'nail', n: ++f.theses || (f.theses = 1), x: f.x, y: f.y });
    }
    if (f.clock % 200 === 150 && idle) { for (const d of [-26, 0, 26]) g.shots.push({ x: f.x + f.face * 24, y: f.y + d, vx: f.face * 2.8, paper: true }); g.events.push({ type: 'whoosh' }); }
  }
  if (f.kind === 'zielony') f.hp = Math.min(f.maxHp, f.hp + 0.1);
  if (f.kind === 'fiskus') {
    if (f.state === 'stomp') {
      if (f.t > 5 && f.z === 0) {
        for (const d of [-1, 1]) g.shots.push({ x: f.x + d * 30, y: f.y, vx: d * 3.4 });
        setState(f, 'idle'); g.events.push({ type: 'quake', x: f.x, y: f.y });
      }
      return true;
    }
    if (f.state !== 'attack' && f.clock >= (f.hp < f.maxHp / 2 ? 150 : 240)) { f.clock = 0; setState(f, 'stomp'); f.vz = 5; return true; }
    if (g.t % 560 === 0 && g.foes.length < 4) for (const i of [0, 1]) spawn(g, ['poborca', 'lad'][i], i);
  }
  return false;
}

// Kontra: pierwszy cios zaczęty tuż przed trafieniem wroga odbija jego atak.
const PARRY = 9;
function parries(g, f, k) {
  const p = g.player, d = f.x - p.x;
  if (p.state !== 'attack' || p.combo || p.t > PARRY || d * p.face < 0 || Math.abs(d) > k.reach + 6 || Math.abs(f.y - p.y) > 13) return false;
  g.energy = Math.min(100, g.energy + 25); g.score += 50; p.safe = Math.max(p.safe, 14);
  g.events.push({ type: 'parry', x: f.x, y: f.y });
  setState(f, 'idle'); f.cd = 80;
  damage(g, f, 20, p.face, true);
  return true;
}
// Muszka-bumerang: trafia w drodze tam i jeszcze raz z powrotem.
function stepBow(g) {
  const b = g.bow, p = g.player; if (!b) return;
  const was = b.vx; b.vx += b.back; b.x += b.vx;
  if (was * b.vx <= 0) b.hits = [];
  const home = b.vx * b.back > 0;
  if (home) b.y += clamp(p.y - b.y, -2, 2);
  for (const f of g.foes) if (!b.hits.includes(f) && Math.abs(f.x - b.x) < 20 && Math.abs(f.y - b.y) < 17 && damage(g, f, 26, Math.sign(b.vx), home)) b.hits.push(f);
  if (home && (b.x - p.x) * b.back > -12) g.bow = null;
}
// Ugaszony śmietnik po ciosie toczy się i przewraca wrogów.
function rollBins(g) {
  for (const b of g.bins) {
    if (!b.vx) continue;
    b.x += b.vx; b.vx *= 0.985;
    if ((b.x < g.cam + 16 && b.vx < 0) || (b.x > g.cam + W - 16 && b.vx > 0)) b.vx *= -0.6;
    if (Math.abs(b.vx) < 0.7) { b.vx = 0; continue; }
    for (const f of g.foes) if (!b.hits.includes(f) && Math.abs(f.x - b.x) < 24 && Math.abs(f.y - b.y) < 16 && damage(g, f, 22, Math.sign(b.vx), true)) b.hits.push(f);
  }
}
function stepFoe(g, f, i) {
  if (f.kind === 'drzwi') { // bez Lutra padają same
    f.t++; f.flash = Math.max(0, f.flash - 1);
    if (f.hp > 0 && !g.foes.some(o => o.kind === 'luter' && o.hp > 0)) { f.hp = 0; setState(f, 'down'); }
    else if (f.hp > 0 && f.state !== 'idle' && f.t > 20) setState(f, 'idle');
    return;
  }
  const p = g.player, k = stats(f);
  if (!stunned(g, f) && !(k.boss && stepBoss(g, f))) {
    const dx = p.x - f.x, dy = p.y - f.y;
    if (!k.boss) f.clock++;
    if (f.kind === 'lobbysta' && f.clock % 150 === 149) { const o = g.foes.find(o => o !== f && o.hp > 0 && o.hp < o.maxHp && !KINDS[o.kind].boss); if (o) { o.hp = Math.min(o.maxHp, o.hp + 15); g.events.push({ type: 'tax', text: 'ŁAPÓWKA!', x: o.x, y: o.y }); } }
    if (THROWS[f.kind] && f.state !== 'attack' && p.hp > 0 && --f.warp <= 0) { f.warp = 200; if (Math.abs(dx) > 70) { g.shots.push({ x: f.x + f.face * 20, y: f.y, vx: f.face * 2.6, [THROWS[f.kind]]: true }); g.events.push({ type: 'whoosh' }); } }
    if (f.state === 'ghost') {
      if (f.t >= WARP_TIME) { // wraca za plecami gracza
        f.x = p.x - p.face * 40; f.y = p.y; f.cd = 22; f.warp = WARP_EVERY;
        setState(f, 'idle'); g.events.push({ type: 'warp', x: f.x, y: f.y });
      }
    } else if (f.kind === 'ksef' && f.state !== 'attack' && p.hp > 0 && --f.warp <= 0) {
      setState(f, 'ghost'); g.events.push({ type: 'warp', x: f.x, y: f.y });
    } else if (f.state === 'attack' && f.kind === 'granatnik') {
      if (f.t % 15 === 0) g.events.push({ type: 'tick' });
      if (f.t >= k.windup) { explode(g, f); return; }
    } else if (f.state === 'attack' && f.t === k.windup && parries(g, f, k)) { // odbity
    } else if (f.state === 'attack') {
      if (LEAPS.includes(f.kind) && f.t === k.windup - POUNCE) { unmask(g, f, { x: f.x, y: f.y }); f.vz = 2.2; f.vx = f.face * clamp((Math.abs(dx) - 18) / POUNCE, 0.5, 5); g.events.push({ type: 'whoosh' }); }
      if (f.t === k.windup && dx * f.face > -10 && dx * f.face < (LEAPS.includes(f.kind) ? 40 : k.reach + 6) && Math.abs(dy) < 13 && p.z < DODGE_Z && damage(g, p, k.dmg, f.face, !!k.boss || f.kind === 'kontroler')) {
        if (f.kind === 'poborca') { g.score = Math.max(0, g.score - 150); g.energy = Math.max(0, g.energy - 15); g.events.push({ type: 'tax', text: 'ZAJĘCIE!', x: f.x, y: f.y }); }
        if (f.kind === 'obrazoburca') { f.hp = Math.min(f.maxHp, f.hp + 12); g.events.push({ type: 'tax', text: 'NOWA TEZA!', x: f.x, y: f.y }); }
        if (f.kind === 'targowiczanin') { g.energy = Math.max(0, g.energy - 15); g.events.push({ type: 'tax', text: 'ZDRADA!', x: f.x, y: f.y }); }
        if (f.kind === 'czekista') { g.foam = Math.max(0, g.foam - 25); g.events.push({ type: 'tax', text: 'REWIZJA!', x: f.x, y: f.y }); }
        if (f.kind === 'parytet') { g.energy = g.foam = Math.min(g.energy, g.foam); g.events.push({ type: 'tax', text: 'WYRÓWNANO W DÓŁ!', x: f.x, y: f.y }); }
        if (f.kind === 'tlumacz') { g.mix = 100; g.events.push({ type: 'mix', x: f.x, y: f.y }); }
        if (f.kind === 'zus') { g.energy = Math.max(0, g.energy - 25); f.hp = Math.min(f.maxHp, f.hp + 10); g.events.push({ type: 'tax', text: 'SKŁADKA POBRANA!', x: f.x, y: f.y }); }
        if (f.kind === 'fiskus') { g.score = Math.max(0, g.score - 300); g.events.push({ type: 'tax', text: 'PODATEK: -300 PKT', x: f.x, y: f.y }); }
      }
      if (f.t > k.windup + 18) { setState(f, 'idle'); f.cd = 45 + Math.random() * 60; }
    } else if (f.kind === 'sledczy') stepProbe(g, f);
    else {
      f.face = dx < 0 ? -1 : 1;
      f.cd--;
      // Naraz napiera najwyżej dwóch (łatwy: jeden, trudny: trzech), reszta krąży.
      const engaged = (i < 1 + g.diff || k.eager) && p.state !== 'down' && p.hp > 0;
      if (engaged && f.cd <= 0 && Math.abs(dx) < k.reach && Math.abs(dy) < 8) setState(f, 'attack');
      else {
        const gap = f.kind === 'wolter' && !(f.open > 0) ? RETREAT : engaged ? (f.cd > 0 ? k.reach + 22 : k.reach - 8) : 130;
        const tx = clamp(p.x + (f.kind === 'posel' ? f.side : -f.face) * gap, g.cam + 14, g.cam + W - 14), ty = engaged ? p.y : p.y + (i % 2 ? 34 : -34);
        const mx = tx - f.x, my = clamp(ty, FLOOR_TOP, FLOOR_BOT) - f.y;
        move(f, Math.abs(mx) > 3 ? mx : 0, Math.abs(my) > 3 ? my : 0, k.speed);
      }
    }
    for (const o of g.foes) if (o !== f && Math.abs(o.x - f.x) < 22 && Math.abs(o.y - f.y) < 9) {
      f.x += o.x > f.x || (o.x === f.x && g.foes.indexOf(o) > i) ? -0.5 : 0.5;
    }
  }
  f.x = clamp(f.x, g.cam - 60, g.cam + W + 60);
}

function spawn(g, kind, i) {
  const side = i % 2 ? -1 : 1;
  const f = fighter(kind, side > 0 ? g.cam + W + 30 + i * 12 : g.cam - 30 - i * 10, FLOOR_TOP + 12 + (i * 29) % 60);
  f.side = side; f.variant = kind === 'sledczy' ? i % 3 : 0;
  if (kind === 'babel') f.variant = FLOORS_UP;
  if (kind === 'zielony') f.hp = f.maxHp * 0.4;
  if (STAGES[g.stage].endless) f.hp = f.maxHp = Math.round(f.maxHp * (1 + g.wave * 0.04));
  if (KINDS[kind].boss) g.events.push({ type: 'boss', kind });
  g.foes.push(f);
}

const CAST = [['eurokrata', 'posel', 'sledczy'], ['urzednik', 'ksef', 'granatnik'], ['komisarz', 'ets', 'lad'], ['poborca', 'lad', 'granatnik'], ['agitator', 'czerwony'], ['rys', 'federalista'], ['obrazoburca', 'rys'], ['tlumacz', 'kolchoz'], ['kontroler', 'kolchoz'], ['lobbysta', 'swierszcz'], ['sankiulota', 'pamflecista'], ['grenadier', 'targowiczanin'], ['czekista', 'donosiciel'], ['parytet', 'nowomowa']];
// Tryb bez końca: coraz liczniejsze i trudniejsze fale, co piąta z szefem.
function endlessWave(n) {
  const pool = CAST[Math.floor(n / 5) % CAST.length]; // co pięć fal nowa obsada
  const foes = Array.from({ length: Math.min(8, 3 + Math.floor(n / 2)) }, () => pool[Math.floor(Math.random() * pool.length)]);
  const bosses = [['robespierre'], ['zus'], ['marks'], ['zielony'], ['trocki'], ['sanitaryzm'], ['fiskus'], ['lenin'], ['reset'], ['spinelli'], ['luter'], ['geremek', 'zycinski'], ['babel'], ['wolter'], ['katarzyna'], ['dzierzynski'], ['kollontaj']];
  if (n % 5 === 4) foes.splice(0, 3, ...bosses[Math.floor(n / 5) % bosses.length]);
  return { at: 0, foes };
}

// Gwiazdki: za ukończenie, za co najmniej połowę życia i za czas poniżej normy (w sekundach).
const levelTime = g => Math.floor((g.t - g.levelT) / 60);
const starsFor = (g, par) => 1 + (g.player.hp >= g.player.maxHp / 2) + (levelTime(g) <= par);
function finish(g) { g.state = 'win'; g.events.push({ type: 'win' }); }

function stepBudget(g) {
  const burning = g.bins.filter(b => b.fire).length;
  g.budget = Math.max(0, g.budget - burning * 0.014 * TRUD[g.diff].dmg);
  if (g.budget === 0) { g.state = 'over'; g.events.push({ type: 'over' }); return; }
  if (g.time > 0) {
    g.time--;
    if (--g.nextFire <= 0) {
      const cold = g.bins.filter(b => !b.fire), b = cold[Math.floor(Math.random() * cold.length)];
      if (b) { b.fire = BIN_FIRE; g.events.push({ type: 'ignite', x: b.x, y: b.y }); }
      g.nextFire = 150 + 80 * g.time / STAGES[g.stage].time;
    }
    if (--g.nextFoe <= 0 && g.foes.length < 3) {
      spawn(g, ['komisarz', 'ets', 'lad'][Math.floor(Math.random() * 3)], Math.floor(Math.random() * 4));
      g.nextFoe = 340;
    }
  } else if (!g.bossOut) { g.bossOut = true; spawn(g, 'zielony', 0); }
  else if (!g.foes.length) finish(g);
}

// Bez końca: po każdych pięciu falach losowe ulepszenie.
function boost(g) {
  const n = Math.floor(Math.random() * PERKS.length), p = g.player; g.perks[PERKS[n]]++;
  if (PERKS[n] === 'pancerz') { p.maxHp += 25; p.hp += 25; }
  g.events.push({ type: 'boost', n, x: p.x, y: p.y });
}
// Korwin wpada na pomoc raz na etap, gdy Braun słabnie (w trybie bez końca po każdym szefie od nowa).
const ALLY_TIME = 720;
function stepAlly(g) {
  const p = g.player, s = STAGES[g.stage];
  if (!g.ally) {
    if (g.helped || s.hero || s.budget || p.hp <= 0 || p.hp > p.maxHp * 0.4 || !g.foes.some(f => f.hp > 0)) return;
    g.helped = true; g.ally = Object.assign(fighter('hero', g.cam - 30, p.y), { variant: 1, left: ALLY_TIME });
    g.events.push({ type: 'korwin', x: g.cam + 90, y: p.y });
  }
  const a = g.ally, foe = --a.left > 0 && g.foes.filter(f => f.hp > 0 && f.state !== 'down' && f.state !== 'ghost').sort((x, y) => Math.abs(x.x - a.x) - Math.abs(y.x - a.x))[0];
  a.t++; a.cd--;
  if (a.state === 'attack') {
    if (a.t === COMBO[0].hit && a.foe.hp > 0 && Math.abs(a.foe.x - a.x) < 70) damage(g, a.foe, 12, a.face, false);
    if (a.t > COMBO[0].len + 8) setState(a, 'idle');
  } else {
    const to = foe || { x: a.left > 0 ? p.x - 40 : g.cam + W + 80, y: p.y }, dx = to.x - a.x, near = foe ? 46 : 6;
    a.face = Math.sign(dx) || 1;
    if (Math.abs(dx) > near || Math.abs(to.y - a.y) > 8) { a.x += Math.abs(dx) > near ? a.face * 1.9 : 0; a.y += clamp(to.y - a.y, -1, 1); a.walk += 2; if (a.state !== 'walk') setState(a, 'walk'); }
    else if (foe && a.cd <= 0) { a.cd = 46; a.foe = foe; setState(a, 'attack'); g.events.push({ type: 'swing', x: a.x, y: a.y, dir: a.face }); }
    else if (a.state !== 'idle') setState(a, 'idle');
  }
  if (a.left % 240 === 120) g.events.push({ type: 'korwin', x: a.x, y: a.y });
  if (a.left < 0 && (a.x > g.cam + W + 40 || a.left < -300)) g.ally = null;
}

function stepLevel(g) {
  const p = g.player, s = STAGES[g.stage], last = g.foes[g.foes.length - 1];
  g.foes = g.foes.filter(f => f.hp > 0 || f.t < 80);
  g.items = g.items.filter(it => {
    if (p.hp <= 0 || Math.abs(it.x - p.x) > 20 || Math.abs(it.y - p.y) > 12) return true;
    p.hp = Math.min(p.maxHp, p.hp + 35); g.events.push({ type: 'eat', x: p.x, y: p.y }); if (it.soup) suitUp(g);
    return false;
  });
  g.shots = g.shots.filter(o => { // fale uderzeniowe: przeskocz
    o.x += o.vx;
    const ahead = (o.x - p.x) * p.face;
    if (o.paper && !o.mine && p.state === 'attack' && p.t > 2 && p.t < 17 && ahead > 0 && ahead < 70 && Math.abs(o.y - p.y) < 22) { o.mine = true; o.vx = p.face * 5.5; g.events.push({ type: 'parry', text: 'ODBITE!', x: o.x, y: o.y }); }
    if (o.mine) { // odbity papier wraca do autorów
      const f = g.foes.find(f => f.hp > 0 && f.state !== 'down' && f.state !== 'ghost' && Math.abs(f.x - o.x) < 20 && Math.abs(f.y - o.y) < 26);
      if (f) { if (f.kind === 'wolter') f.open = 190; damage(g, f, 24, Math.sign(o.vx), false); return false; }
      return o.x > g.cam - 30 && o.x < g.cam + W + 30;
    }
    if (Math.abs(o.x - p.x) < 14 && Math.abs(o.y - p.y) < 22 && p.z < DODGE_Z && damage(g, p, 12, Math.sign(o.vx), true)) return false;
    return o.x > g.cam - 30 && o.x < g.cam + W + 30;
  });
  // zamknięty ZUS i lockdown zwężają arenę
  const squeeze = g.foes.some(f => f.hp > 0 && ((f.kind === 'zus' && f.variant === 0) || f.lock > 0)) ? 110 : PARTITION * Math.max(0, ...g.foes.map(f => f.hp > 0 && f.parts || 0));
  g.margin += clamp(squeeze - g.margin, -2, 1);
  if (p.hp <= 0) { if (p.t > 100) { g.state = 'over'; g.events.push({ type: 'over' }); } return; }
  if (s.budget) return stepBudget(g);

  if (!g.locked) {
    if (s.endless) g.next ??= endlessWave(g.wave);
    const wave = s.endless ? g.next : s.waves[g.wave];
    g.cam = clamp(p.x - W * 0.45, g.cam, Math.min(g.cam + 3, wave.at));
    if (g.cam >= wave.at && --g.rest <= 0) {
      g.locked = true;
      wave.foes.forEach((kind, i) => spawn(g, kind, i));
      if (!wave.foes.some(k => KINDS[k].boss) && wave.foes.includes('sledczy')) g.events.push({ type: 'probe' });
    }
  } else if (!g.foes.length) {
    g.locked = false; g.wave++; g.next = null;
    if (!s.endless && g.wave === s.waves.length) return finish(g);
    // Prawa część ekranu: kamera zaraz ruszy i lewą zasłoni.
    g.items.push({ x: clamp(last ? last.x : 0, g.cam + W * 0.6, g.cam + W - 40), y: last ? last.y : 222, soup: !s.hero && g.wave % 2 === 0 });
    if (s.endless) { g.rest = 90; g.bins.forEach(b => { b.fire = BIN_FIRE; }); g.events.push({ type: 'wave', n: g.wave + 1 }); if (g.wave % 5 === 0) { boost(g); g.helped = false; } }
    else g.events.push({ type: 'go' });
  }
}

// inp: x,y w -1..1; hit, laser i jump tylko w klatce wciśnięcia, foam przez cały czas trzymania
function update(g, inp) {
  g.t++;
  if (g.state !== 'play') { g.endT++; return; }
  if (g.cleared) { if (--g.cleared === 0) nextLevel(g); return; }
  if (g.hot) { g.foam = 100; if (--g.hot === 0) g.events.push({ type: 'suitoff' }); }
  if (miniOf(g)) return miniOf(g).step(g, inp);
  if (g.plat) return stepPlat(g, inp);
  if (g.maze) return stepMaze(g, inp);
  if (g.bricks) return stepBricks(g, inp);
  if (g.queue) return stepQueue(g, inp);
  if (g.ride) return stepRide(g, inp);
  if (g.kontra) return stepKontra(g, inp);
  if (g.mix > 0) { // pomieszanie języków: lewo to prawo
    g.mix = g.foes.some(f => (f.kind === 'babel' || f.kind === 'tlumacz') && f.hp > 0) ? g.mix - 1 : 0;
    if (g.mix) inp = { ...inp, x: -inp.x };
  }
  stepDecree(g, inp);
  stepPlayer(g, inp);
  rollBins(g);
  stepBow(g);
  stepCombo(g);
  g.foes.forEach((f, i) => stepFoe(g, f, i));
  stepAlly(g);
  stepLevel(g);
}
