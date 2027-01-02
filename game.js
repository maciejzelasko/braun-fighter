const view = document.getElementById('c'), ctx = view.getContext('2d');
const portrait = new Image();
portrait.src = PORTRAIT_SRC;
if (LANG === 'pl') {
  document.documentElement.lang = 'pl';
  view.setAttribute('aria-label', 'Braun Fighter: bijatyka. Strzałki lub WASD ruch, J gaśnica, I piana, K laser, L lub spacja skok, P pauza, M dźwięk, Enter start.');
}
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const far = buildFar(), near = buildNear();

// Postęp: najdalszy odblokowany etap, ulepszenia po etapach, rekord trybu bez końca.
const save = { unlocked: 0, picks: [], best: 0, levels: {}, stars: {}, times: {}, diff: 1 }; // levels: najdalszy poziom trybów spoza kampanii
try { Object.assign(save, JSON.parse(localStorage.getItem('braun-fighter'))); } catch { /* brak zapisu albo zablokowany */ }
if (!TRUD[save.diff]) save.diff = 1;
if (save.stars.campaign) save.unlocked = Math.max(save.unlocked, Math.min(save.stars.campaign.length, CAMPAIGN.length - 1)); // dołożone etapy czekają na tych, którzy już skończyli kampanię
function store() { try { localStorage.setItem('braun-fighter', JSON.stringify(save)); } catch { /* gra działa bez zapisu */ } }
const PERK_TEXT = [['CIĘŻSZA GAŚNICA', '+25% OBRAŻEŃ'], ['MOCNIEJSZE OKO', 'TAŃSZY I SILNIEJSZY LASER'], ['KULOODPORNY KRAWAT', '+25 ŻYCIA'], ['WIĘKSZA BUTLA', 'PIANA WRACA O 50% SZYBCIEJ']];
let gameSel = 0, free = false, nextScore = 0; // free: pojedyncza gra z menu, bez ulepszeń i zapisu postępu
const unlockedOf = i => i ? save.levels[GAMES[i].path] || 0 : save.unlocked;
const levelSel = GAMES.map((_, i) => unlockedOf(i));
let perkSel = 0, stageScore = 0, hintT = 0;

let g = newGame(), mode = 'title', clock = 0, shake = 0, fx = [], banner = null;

// Zastrzeżenie przy pierwszym uruchomieniu; do zamknięcia nic innego nie reaguje.
let note = !save.note;
for (const type of ['keydown', 'mousedown', 'click']) addEventListener(type, e => {
  if (!note || e.ctrlKey || e.metaKey || e.altKey) return;
  e.stopImmediatePropagation();
  if (type === 'mousedown' || e.repeat) return;
  e.preventDefault(); note = false; save.note = true; store();
}, true);

// --- sterowanie ---
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', KeyJ: 'hit', KeyZ: 'hit', KeyL: 'jump', KeyC: 'jump', Space: 'jump', KeyI: 'foam', KeyV: 'foam', KeyK: 'laser', KeyX: 'laser', KeyE: 'swap', KeyQ: 'swap' };
const held = {}, pressed = {}; let typed = '';
let mouse = null, look = 0, loose = false; // loose: przeglądarka odmówiła przechwycenia, mysz działa bez niego
// mouse: wskaźnik na planszy (do pierwszego klawisza ruchu), look: obrót myszą w 3D
const locked = () => document.pointerLockElement === view;
function grab() { if (g.maze && mode === 'play' && !locked()) Promise.resolve(view.requestPointerLock?.()).catch(() => {}); }
document.addEventListener('pointerlockerror', () => { loose = true; });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = KEYS[e.code];
  if (k || e.code === 'Enter') e.preventDefault();
  if (e.repeat) return;
  audio ??= new AudioContext();
  held[e.code] = true;
  if (k) held[k] = pressed[k] = true;
  if (['left', 'right', 'up', 'down'].includes(k)) mouse = null;
  if (e.code === 'KeyM') { muted = !muted; if (muted) clip?.pause(); }
  if (e.code === 'KeyP' && mode !== 'title' && g.state === 'play') mode = mode === 'play' ? 'pause' : 'play';
  const dir = (k === 'right' || k === 'down' ? 1 : 0) - (k === 'left' || k === 'up' ? 1 : 0);
  if (mode === 'title' && dir) gameSel = k === 'left' || k === 'right' ? gameSel ^ 1 : (gameSel + dir * 2 + MENU.length) % MENU.length; // siatka po dwa
  if (mode === 'title' && (typed = (typed + (e.key || '')).slice(-6).toUpperCase()) === 'KORWIN') { typed = ''; go('#/korwin'); return; } // tajna misja
  if (mode === 'title' && /^Digit\d$/.test(e.code)) levelSel[gameSel] = Math.min(unlockedOf(gameSel), (e.code[5] + 9) % 10);
  if (mode === 'title' && (e.code === 'KeyT' || k === 'swap')) { save.diff = (save.diff + 1) % TRUD.length; store(); }
  if (mode === 'play' && /^Digit\d$/.test(e.code)) pressed.num = +e.code[5];
  if (mode === 'perk' && dir) perkSel = (perkSel + dir + PERKS.length) % PERKS.length;
  if (mode === 'perk' && /^Digit[1-4]$/.test(e.code)) { perkSel = +e.code[5] - 1; takePerk(); return; }
  if (e.code === 'Escape' && (mode === 'pause' || (mode === 'play' && g.state !== 'play'))) go('');
  if (e.code === 'Enter') {
    if (mode === 'pause') { mode = 'play'; grab(); }
    else if (mode === 'play' && g.kontra?.pick) pressed.hit = true;
    else if (mode === 'title') go(routeOf(gameSel, levelSel[gameSel]));
    else if (mode === 'perk') takePerk();
    else if (g.state !== 'play' && g.endT > 40) {
      afterEnd();
    }
  }
});
addEventListener('keyup', e => {
  held[e.code] = false;
  if (KEYS[e.code]) held[KEYS[e.code]] = false; });
function afterEnd() {
  if (g.state === 'over') start(g.stage, g.level);
  else if (free || lastStep()) go('');
  else { mode = 'perk'; perkSel = 0; }
}
// mysz w grze: lewy bije, prawy pieni, środkowy strzela laserem; w 3D ruch obraca
const BUTTONS = ['hit', 'laser', 'foam'];
addEventListener('mousedown', e => {
  if (mode === 'title' || mode === 'perk') return;
  e.preventDefault(); audio ??= new AudioContext();
  if (mode === 'pause') { mode = 'play'; grab(); return; }
  if (g.state !== 'play') { if (g.endT > 40) afterEnd(); return; }
  if (g.maze && !locked()) { grab(); if (view.requestPointerLock && !loose) return; }
  if (e.target === view) mouse = { x: e.offsetX * W / view.clientWidth, y: e.offsetY * H / view.clientHeight };
  const k = BUTTONS[e.button]; if (k) held[k] = pressed[k] = true;
});
addEventListener('mouseup', e => { const k = BUTTONS[e.button]; if (k) held[k] = false; });
addEventListener('contextmenu', e => { if (mode !== 'title') e.preventDefault(); });
addEventListener('mousemove', e => { if (locked() || (loose && g.maze && mode === 'play')) look += clamp(e.movementX, -120, 120) * 0.0028; });
document.addEventListener('pointerlockchange', () => { if (locked()) loose = false; else if (g.maze && mode === 'play' && g.state === 'play') mode = 'pause'; });
// mysz w menu: najechanie zaznacza, klik uruchamia
for (const type of ['mousemove', 'click']) view.addEventListener(type, e => {
  const x = e.offsetX * W / view.clientWidth, y = e.offsetY * H / view.clientHeight, hit = mode === 'title' ? TILES.findIndex(b => inBox(b, x, y)) : -1;
  const box = mode === 'title' ? GAMES[gameSel].levels.findIndex((_, i) => i <= unlockedOf(gameSel) && inBox(STAGE_BOX(i), x, y)) : -1;
  const trud = mode === 'title' && inBox(TRUD_BOX, x, y);
  view.style.cursor = hit >= 0 || box >= 0 || trud ? 'pointer' : mode === 'play' && g.state === 'play' && miniOf(g)?.cursor || '';
  if (hit >= 0) gameSel = hit;
  if (mode === 'play') mouse = { x, y };
  if (type === 'mousemove' || mode !== 'title') return;
  audio ??= new AudioContext();
  if (box >= 0) levelSel[gameSel] = box;
  if (trud) { save.diff = (save.diff + 1) % TRUD.length; store(); }
  if (hit >= 0) go(routeOf(gameSel, levelSel[gameSel]));
});
addEventListener('blur', () => { for (const k in held) held[k] = false; if (mode === 'play' && g.state === 'play') mode = 'pause'; });

const campStep = () => levelSel[0], lastStep = () => campStep() === CAMPAIGN.length - 1; // krok kampanii
function start(stage, level = 0) {
  g = newGame(stage, free ? [] : save.picks.slice(0, campStep()), stageScore, free ? level : 0, free ? GAMES[gameSel].levels.length : 1, save.diff);
  if (g.castle && save.castle) loadCastle(g, save.castle);
  fx = []; mode = 'play'; shake = 0; hintT = 260; banner = null; mouse = null; look = 0; grab();
  clip?.pause(); intro();
}
function takePerk() {
  save.picks[campStep()] = perkSel; store();
  nextScore = g.score; go(routeOf(0, campStep() + 1));
}

// --- router: adres jest źródłem prawdy, działa też przycisk wstecz i otwarcie z pliku ---
function go(hash) { if (location.hash === hash || (!hash && !location.hash)) applyRoute(); else location.hash = hash || '#/'; }
function applyRoute() {
  const route = parseRoute(location.hash, GAMES.map((_, i) => unlockedOf(i)));
  stageScore = nextScore; nextScore = 0;
  if (!route) { mode = 'title'; clip?.pause(); if (GAMES[gameSel].hidden) gameSel = 0; return; }
  gameSel = route.game; free = gameSel !== 0;
  levelSel[gameSel] = route.level; history.replaceState(null, '', routeOf(gameSel, route.level));
  start(route.stage, route.level);
}
addEventListener('hashchange', applyRoute);
let rating = null;
// Zapisuje najlepszy wynik poziomu: gwiazdki i czas osobno.
function rate() {
  const { par } = GAMES[gameSel], path = slot(GAMES[gameSel].path, g.diff), i = free ? g.level : campStep(), stars = starsFor(g, par), time = levelTime(g), old = save.times[path]?.[i];
  rating = { stars, time, record: old == null || time < old };
  (save.stars[path] ??= [])[i] = Math.max(stars, save.stars[path][i] || 0);
  if (rating.record) (save.times[path] ??= [])[i] = time;
  store();
}
function drawRating(y) {
  for (let i = 0; i < 3; i++) drawStar(W / 2 - 34 + i * 34, y, 13, i < rating.stars);
  text(ctx, tr('CZAS ') + clockText(rating.time) + (rating.record ? '   ' + tr('NOWY REKORD!') : ''), W / 2, y + 16, '#fff', 9, 'center');
}
function say(s, t) { banner = { s, t }; }

// --- głos: autentyczne wypowiedzi z mównicy Sejmu (9 i 22 maja 2024), całe frazy bez montażu ---
const VOICES = {
  ratuj: 'SZCZĘŚĆ BOŻE, RODACY! I RATUJ SIĘ KTO MOŻE',
  domiar: 'PROSZĘ DOWALIĆ DOMIAR EUROKOŁCHOZOWY',
  podlosc: 'OCZYWIŚCIE NIE MA TAKIEJ PODŁOŚCI, PRZED KTÓRĄ BY SIĘ COFNĄŁ RZĄD W POTRZEBIE PIENIĘDZY',
  zielony: 'W EUROKOŁCHOZIE ZIELONY ŁAD, DYREKTYWA BUDOWLANA',
  kaze: 'CZY DLATEGO, ŻE PANU EUROKOŁCHOZ KAŻE?',
  owce: 'SCHODZI JUŻ NA POZIOM STRZYŻENIA OWIEC PRZY SAMEJ SKÓRZE',
  dzuma: 'LECZENIE DŻUMY CHOLERĄ, SZANOWNI PAŃSTWO',
  donos: 'MECHANIZM INWIGILACJI I DONOSICIELSTWA',
  programy: 'TE WSZYSTKIE EUROKOŁCHOZOWE PROGRAMY, KTÓRE NAS TAK WIELE KOSZTUJĄ',
  waciki: 'WIELOKROTNOŚĆ TEGO WSZYSTKIEGO, COŚMY PRZEZ LATA CAŁE Z EUROKOŁCHOZU NA WACIKI DOSTAWALI',
  polska: 'TU JEST POLSKA I NIECH TAK ZOSTANIE',
  cholera: 'NIE WYBIERAJCIE WIĘC, SZANOWNI RODACY, MIĘDZY DŻUMĄ A CHOLERĄ',
  teorie: 'PO CO DO TEGO DORABIAĆ TAKIE RZEWNE TEORIE?',
  gnebic: 'I CHCECIE GNĘBIĆ MAŁYCH LUDZI',
  obalenie: 'PRZEPRASZAMY ZA UTRUDNIENIA, MAMY ZIELONY ŁAD DO OBALENIA',
  wegiel: 'WRACAJMY DO WĘGLA, WRACAJMY DO NORMALNOŚCI',
  precz: 'PRECZ Z EUROKOMUNĄ, PRECZ Z KOMUNĄ!',
  wolnosc: 'MÓWIMY ZAWSZE TO SAMO: WOLNOŚĆ TAK, PAŃSTWO POLICYJNE NIE',
  grzyb: 'PO KIEGO GRZYBA POLSKI SEJM MUSI SIĘ TYM ZAJMOWAĆ AKURAT TERAZ?',
  pustoslowie: 'DEKARBONIZACJA, ZIELONY ŁAD, TRANSFORMACJA ENERGETYCZNA I TEGO TYPU PUSTOSŁOWIE',
  klimat: 'WYDAJE SIĘ, ŻE RZĄD UWAŻA, ŻE GDYBY NIE BYŁO MINISTERSTWA KLIMATU, TO NIE BYŁOBY ŻADNEGO KLIMATU W OGÓLE',
  zimno: 'JEST TAK ZIMNO, BOŚMY WYDALI MASĘ PIENIĘDZY NA WALKĘ Z GLOBALNYM OCIEPLENIEM',
  buty: 'DLACZEGO W POLSCE MAMY BUTY? BO NIE MA MINISTERSTWA DO SPRAW BUTÓW, BO PAŃSTWO SIĘ TYM NIE ZAJMUJE I DLATEGO NIE MA ŻADNYCH PROBLEMÓW Z BUTAMI',
};
// Kto mówi; bez wpisu mówi Braun.
const SPEAKER = {
  obalenie: 'WŁODZIMIERZ SKALIK, SEJM 2024', wegiel: 'WŁODZIMIERZ SKALIK, SEJM 2025', precz: 'WŁODZIMIERZ SKALIK, SEJM 2024',
  wolnosc: 'ROMAN FRITZ, SEJM 2026', grzyb: 'ROMAN FRITZ, SEJM 2025', pustoslowie: 'ROMAN FRITZ, SEJM 2025',
  klimat: 'JANUSZ KORWIN-MIKKE, SEJM 2020', zimno: 'JANUSZ KORWIN-MIKKE, SEJM 2020', buty: 'JANUSZ KORWIN-MIKKE, SEJM 2020',
};
// Epizody: gość mówi raz na poziom, a Korwin albo Braun mu odpowiada.
const TALKS = {
  skalik: [['obalenie', 'klimat'], ['precz', 'cholera'], ['wegiel', 'zimno']],
  fritz: [['grzyb', 'buty'], ['wolnosc', 'gnebic'], ['pustoslowie', 'teorie']],
};
let talkN = Math.floor(Math.random() * 3);
const INTRO = {
  ratuj: ['ULICA URZĘDÓW', 'NOCNA ZMIANA', 'POŚCIG ZA BISMARCKIEM', 'KARETA BISMARCKA', 'LOT NAD PRZEPISAMI', 'STO KONKRETÓW', 'OBRADY BEZ KOŃCA', 'ŚWIT NAD MIEDZĄ', 'OBWODNICA'],
  domiar: ['CENTRALA ZUS', 'ZUS NA KÓŁKACH', 'SKŁADKA ZUS', 'PIERWSZY PIT', 'URZĄD SKARBOWY', 'MOST SKŁADKOWY', 'CO DRUGI DO ZUS'],
  podlosc: ['SKARBIEC FISKUSA', 'PŁONĄCY BUDŻET', 'ARCHIWUM PODATKOWE', 'FISKUS W CHMURACH', 'MUR Z FAKTUR', 'MAGAZYN AKT', 'LODOWISKO FAKTUR'],
  zielony: ['SZKLARNIA DYREKTYW', 'DACHY STOLICY', 'ZIELONY ŁAD', 'MINISTERSTWO KLIMATU', 'HANDEL EMISJAMI', 'FARMA WIATRAKÓW', 'HUTA EMISJI', 'CHMURA ETS'],
  kaze: ['FABRYKA PRZEPISÓW', 'PRZEPISY NIE DO RUSZENIA', 'FEDERACJA', 'BRUKSELSKA WIEŻA BABEL', 'WIEŻA BABEL', 'MOST VENTOTENE', 'DRUKARNIA PRZEPISÓW', 'PUSZCZA DYREKTYW'],
  owce: ['WYSPA VENTOTENE'],
  dzuma: ['KWARANTANNA'],
  donos: ['ŁUBIANKA', 'PODZIEMIA IZBY', 'URZĄD GMINY', 'WYDZIAŁ KOMUNIKACJI', 'SERWEROWNIA', 'BRAMA KSEF', 'SZANOWNY PAN KONTROLER'],
  programy: ['WIELKI RESET W DAVOS', 'KOLEJKA PO WSZYSTKO', 'BRUKSELSKA SODOMA', 'BRUKSELA NOCĄ', 'TWIERDZA SAFE'],
};
let clip = null, said = '', saidBy = '', bossSeen = false;
const heard = new Set(), speaking = () => !!clip && !clip.paused && !clip.ended;
const levelName = () => free && GAMES[gameSel].levels.length ? GAMES[gameSel].levels[g.level] : STAGES[g.stage].name;
function voice(k, reply) { // każda fraza raz na poziom, żeby powtórka po przegranej nie męczyła
  const id = k + levelName();
  if (!k || g.player.variant || !audio || muted || speaking() || heard.has(id)) return;
  heard.add(id); saidT = 0; said = VOICES[k]; saidBy = SPEAKER[k] || 'GRZEGORZ BRAUN, SEJM 2024'; clip = new Audio('glos/' + k + '.mp3'); clip.play().catch(() => {});
  if (reply) clip.onended = () => { if (mode === 'play' && g.state === 'play') voice(reply); };
}
function intro() { bossSeen = false; voice(Object.keys(INTRO).find(k => INTRO[k].includes(levelName()))); saidT = 0; quote(0); }
function outro() { if (bossSeen) quote(2); if (bossSeen) voice(['polska', 'waciki'][(g.level + (free ? 0 : campStep())) % 2]); }

// --- dźwięk ---
let audio, muted = false;
function tone(from, to, dur, type = 'square', vol = 0.12, delay = 0) {
  if (!audio || muted) return;
  if (speaking()) vol *= 0.3;
  const t = audio.currentTime + delay, o = audio.createOscillator(), a = audio.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(a).connect(audio.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, freq, vol = 0.25, delay = 0) {
  if (!audio || muted) return;
  if (speaking()) vol *= 0.3;
  const n = Math.floor(audio.sampleRate * dur), b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), a = audio.createGain();
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; a.gain.value = vol;
  s.connect(f).connect(a).connect(audio.destination); s.start(audio.currentTime + delay);
}

// --- muzyka: 8 taktów w a-moll, krok = szesnastka, półtony od A ---
const _ = null;
const LEAD = [
  12, _, 12, 10, 12, _, 7, _,   3, 5, 7, _, 10, 7, 5, 3,     8, _, 8, 7, 8, _, 12, _,    10, _, 5, _, 2, 5, 10, _,
  12, _, 15, _, 14, 12, 10, 7,  12, _, 7, _, 3, 5, 7, _,     5, 8, 12, _, 17, _, 15, 12, 11, _, 14, _, 16, 14, 11, 7,
];
const BASS = [0, 0, -4, -2, 0, 0, 5, 7];
let step = 0, nextStep = 0;
function music() {
  if (!audio || mode === 'pause' || g.state !== 'play') return;
  nextStep = Math.max(nextStep, audio.currentTime);
  const len = g.ride || g.plat || g.boss || g.foes.some(f => KINDS[f.kind].boss) ? 0.095 : 0.115; // szef i jazda przyspieszają tempo
  while (nextStep < audio.currentTime + 0.15) {
    const d = nextStep - audio.currentTime, s = step % 16, hz = (base, n) => base * 2 ** (n / 12);
    const b = hz(110, BASS[step >> 4] + (s % 4 === 2 ? 12 : 0));
    if (s % 2 === 0) {
      tone(b, b, len * 1.8, 'sawtooth', 0.06, d);
      const n = LEAD[step >> 1];
      if (n !== null) { const f = hz(220, n); tone(f, f, len * 2.6, 'square', 0.035, d); tone(f * 1.005, f * 1.005, len * 2.6, 'square', 0.02, d); }
    }
    if (s % 8 === 0 || s === 10) tone(150, 42, 0.12, 'sine', 0.22, d);
    if (s % 8 === 4) noise(0.11, 3500, 0.1, d);
    if (s % 4 === 2) noise(0.03, 12000, 0.05, d);
    nextStep += len; step = (step + 1) % 128;
  }
}

// --- efekty ---
function spray(n, x, y, floor, dir, cols, power) {
  for (let i = 0; i < n; i++) fx.push({ x, y, floor, vx: dir * Math.random() * power + (Math.random() - 0.5) * 2, vy: -Math.random() * 3, t: 30 + Math.random() * 40, col: cols[i % cols.length], size: 1 + (i % 3) });
}
const BOSSES = { kollontaj: 'ALEKSANDRA KOŁŁONTAJ', mur: 'MUR REGULACJI', hydra: 'HYDRA PODATKOWA', helikopter: 'HELIKOPTER PIENIĘDZY', serce: 'SERCE BIUROKRACJI', robespierre: 'NIEPRZEKUPNY ROBESPIERRE', wolter: 'PAN WOLTER', katarzyna: 'KATARZYNA II', dzierzynski: 'ŻELAZNY FELIKS', bismarck: 'ŻELAZNY KANCLERZ', zus: 'MOLOCH ZUS', zielony: 'ZIELONY ŁAD', konkrety: 'STO KONKRETÓW', fiskus: 'FISKUS', marks: 'WIDMO MARKSA', lenin: 'POMNIK LENINA', trocki: 'TROCKI PERMANENTNY', spinelli: 'ALTIERO SPINELLI', luter: 'MARCIN LUTER', babel: 'WIEŻA BABEL', sanitaryzm: 'SANITARYZM', reset: 'WIELKI RESET', geremek: 'POGLĄDY GEREMKA', zycinski: 'POGLĄDY ŻYCIŃSKIEGO', kollataj: 'HUGO KOŁŁĄTAJ', czerska: 'GWIAZDA ŚMIERCI Z CZERSKIEJ' };
const QUIPS = {
  eurokrata: ['ZŁOŻĘ REZOLUCJĘ!', 'BEZ DYREKTYWY?!', 'WYRAŻAM ZANIEPOKOJENIE!', 'TO NIE PO PROCEDURZE!'],
  komisarz: ['MÓJ ŚLAD WĘGLOWY!', 'TO NIEEKOLOGICZNE!', 'A GDZIE KAUCJA?!'],
  posel: ['ZAWSZE BYŁEM Z WAMI!', 'ZAKŁADAM WŁASNY KLUB!', 'TO NIE BYŁ MÓJ PODPIS!'],
  sledczy: ['NIE MAM WIĘCEJ PYTAŃ!', 'PROSZĘ O PRZERWĘ!', 'RAPORT ZA PÓŁ ROKU!'],
  ksef: ['BŁĄD 500!', 'FAKTURA ODRZUCONA!', 'SYSTEM W PRZERWIE!'],
  ets: ['KONIEC UPRAWNIEŃ!', 'EMISJA WSTRZYMANA!'],
  zus: ['WNIOSEK ROZPATRZONY!'],
  zielony: ['WIĘDNĘ!'],
  fiskus: ['ZWROT PODATKU?!'],
  lad: ['CZEKAM NA NOWELIZACJĘ!', 'KSIĘGOWA PŁACZE!', 'KTO MNIE PISAŁ?!'],
  granatnik: ['TO BYŁ PREZENT!', 'MIAŁ BYĆ PUSTY!'],
  robespierre: ['TERROR ODWOŁANY!', 'DEKRET NIEWAŻNY!'],
  wolter: ['ZABRAKŁO MI RIPOSTY!'],
  katarzyna: ['ODDAJĘ ZABORY!'],
  dzierzynski: ['AKTA ZAMKNIĘTE!'],
  grenadier: ['ODWRÓT!', 'NIE MÓJ ZABÓR!'],
  targowiczanin: ['JA TYLKO PODPISAŁEM!', 'GDZIE MOJA PENSJA?!'],
  czekista: ['TO POMYŁKA!', 'PRZYZNAJĘ SIĘ!'],
  kollontaj: ['REWOLUCJA OBYCZAJOWA ODWOŁANA!'],
  parytet: ['ZABRAKŁO DRUGIEJ POŁOWY!', 'PROSZĘ O RÓWNE TRAKTOWANIE!', 'KWOTA NIEWYPEŁNIONA!'],
  nowomowa: ['TO SIĘ INACZEJ ODMIENIA!', 'JĘZYK MNIE WYKLUCZYŁ!'],
  donosiciel: ['DONIOSĘ NA CIEBIE!', 'JA NIC NIE WIDZIAŁEM!'],
  agitator: ['TO WSZYSTKO WSPÓLNE!', 'PRECZ Z GAŚNICAMI!', 'PROTESTUJĘ, TOWARZYSZU!'],
  rys: ['BEEE... TO ZNACZY MIAU!', 'JESTEM TYLKO OWIECZKĄ!', 'KTO MNIE OSTRZYGŁ?!'],
  marks: ['TO NIE BYŁ PRAWDZIWY SOCJALIZM!'],
  lenin: ['KTO ZGASIŁ ISKRĘ?!'],
  trocki: ['REWOLUCJA ODWOŁANA!'],
  spinelli: ['MANIFEST DO POPRAWKI!'],
  luter: ['TU LEŻĘ, INACZEJ NIE MOGĘ!'],
  babel: ['BRAK TŁUMACZENIA!'],
  urzednik: ['DRUK NIEWAŻNY!', 'JESTEM NA PRZERWIE!', 'BRAKUJE ZAŁĄCZNIKA!'],
  poborca: ['KWIT SIĘ NALEŻY!', 'UMARZAM POSTĘPOWANIE!'],
  czerwony: ['ZA POSTĘP!', 'ZGUBIŁEM KONIA!'],
  federalista: ['GDZIE MOJA DOTACJA?!', 'WETO!'],
  obrazoburca: ['TYLKO ŚCIANY ZOSTAWIŁEM!', 'MÓJ MŁOTEK!'],
  tlumacz: ['NIE PRZETŁUMACZĘ TEGO!', 'ŹLE MNIE ZROZUMIANO!'],
  kontroler: ['MANDAT WYSTAWIĘ!', 'ZA BLISKO!'],
  lobbysta: ['DOGADAMY SIĘ!', 'TO NIE MOJA WALIZKA!'],
  swierszcz: ['BIAŁKO PRZYSZŁOŚCI!', 'CYK, CYK, AŁA!'],
  sankiulota: ['WOLNOŚĆ ALBO GAŚNICA!', 'RÓWNOŚĆ BOLI!'],
  pamflecista: ['NAKŁAD WYCZERPANY!', 'CENZURA!'],
  kolchoz: ['NORMA NIEWYKONANA!', 'A DOPŁATY?!', 'OGÓREK BYŁ PROSTY!'],
  sanitaryzm: ['KONIEC OBOSTRZEŃ!'],
  reset: ['BĘDĘ MIAŁ NIC I BĘDĘ SZCZĘŚLIWY!'],
  geremek: ['TEZA ODWOŁANA!'],
  zycinski: ['FELIETON ZDJĘTY!'],
  kollataj: ['SKRZYŻOWANIE GEREMKA Z ŻYCIŃSKIM!', 'KUŹNICA WYGASZONA!'],
  bismarck: ['KULTURKAMPF PRZEGRANY!'],
  drzwi: ['DRZWI ZREFORMOWANE!', 'TEZA OBALONA!'],
};
Object.assign(BOSSES, { sterowiec: 'STEROWIEC ZIELONY ŁAD', wielka: 'WIELKA DYREKTYWA' });
Object.assign(BOSSES, { pociag: 'POCIĄG PANCERNY ZUS', twierdza: 'TWIERDZA SAFE' });
const shout = (word, x, y, t, col = '#fff') => fx.push({ word, x: clamp(x, g.cam + 90, g.cam + W - 90), y, t, col, size: 10 });
// Korwin mówi w dymkach; to parodia jego stylu, a nie cytaty.
const KORWIN_LINES = ['WOLNY RYNEK WCHODZI!', 'PODATKI PRECZ, PROSZĘ PAŃSTWA!', 'CHCĄCEMU NIE DZIEJE SIĘ KRZYWDA!', 'NIE MA DARMOWYCH OBIADÓW!', 'PROSZĘ ODSUNĄĆ TE DOTACJE!', 'SOCJALIZM? NIE, DZIĘKUJĘ!', 'TO PROSTE JAK PODATEK POGŁÓWNY!', 'PAŃSTWO? JAK NAJMNIEJ!'];
// Prawdziwe cytaty Korwina (za Wikicytatami) na początek poziomu Kontry, wejście szefa i zwycięstwo.
const KORWIN_SAYS = {
  'DŻUNGLA PRZEPISÓW': ['GÓRAL MÓGŁ SOBIE ROBIĆ OSCYPKI, JAKIE CHCIAŁ, A DZISIAJ STOI NAD NIM URZĘDNIK UNIJNY', 'UNIA EUROPEJSKA NIE JEST TAKĄ STREFĄ, A STREFĄ SZALEJĄCEJ BIUROKRACJI'], // Tok FM 2006, „Życie” 2002
  'KANAŁY FISKUSA': ['JEDYNĄ REFORMĄ JEST NIEUSTANNE MNOŻENIE POSAD, ZA KTÓRE PŁACI PODATNIK', 'JUŻ NIE MORDUJĄ, TYLKO KRADNĄ. ALE NADAL JEST TO SYSTEM ZŁY'],
  'DACHY INFLACJI': ['EKONOMISTA TŁUMACZĄCY, ŻE RYNEK POWINIEN BYĆ WOLNY, PODOBNY JEST DEALEROWI TŁUMACZĄCEMU, ŻE KOKAINA ZABIJA', 'PROSZĘ POŁOŻYĆ MRÓWKOM KAMIEŃ NA ICH ŚCIEŻCE, A ZOBACZYCIE PAŃSTWO BARDZO OŻYWIONĄ PRZEDSIĘBIORCZOŚĆ'], // blog 2008, „Najwyższy Czas!”
  'GNIAZDO PLANISTÓW': ['KAŻDY SOCJALIZM, Z EURO-SOCJALIZMEM WŁĄCZNIE, TO USTRÓJ NIEWOLNICZY', 'SOCJALIZM TO POTWÓR, KTÓRY PADNIE', 'SOCJALISTA MYLI SIĘ ZAWSZE'], // blog 2007, 2007, 2008
};
let saidT = 0;
function quote(i) { const s = g.kontra && g.player.variant && KORWIN_SAYS[levelName()]?.[i]; if (s) { said = s; saidT = 330; } return !!s; }
let lineN = Math.floor(Math.random() * KORWIN_LINES.length);
const EVENTS = {
  cameo() { voice(...TALKS[g.ride.fly ? 'skalik' : 'fritz'][talkN++ % 3]); },
  korwin(e) { tone(392, 523, 0.12, 'triangle', 0.14); tone(523, 659, 0.12, 'triangle', 0.14, 0.12); if (quote(0)) return; fx.push({ word: KORWIN_LINES[lineN++ % KORWIN_LINES.length], x: clamp(e.x, g.cam + 120, g.cam + W - 120), y: Math.max(60, e.y - 130), t: 130, col: '#ffe8a0', size: 10, slow: true }); },
  swing(e) { noise(0.12, 900, 0.12); if (e.foam) { noise(0.4, 5000, 0.15); spray(26, e.x, e.y - 40, e.y, e.dir, ['#fff', '#d8e4ec'], 4); } },
  hit(e) {
    noise(0.15, 1400, 0.4); tone(e.hero ? 150 : 420, 60, 0.18, 'square', 0.15);
    spray(e.knock ? 22 : 10, e.x, e.y - 72, e.y, e.dir, e.hero ? ['#c01820', '#e83038'] : ['#fff', '#e8e0c8', '#c8d4e8'], 3.5);
    fx.push({ word: e.hero ? 'AŁA!' : ['ŁUP!', 'BACH!', 'GONG!', 'TRZASK!'][g.t % 4], x: e.x, y: e.y - 105, t: 26, col: e.hero ? '#ff6058' : '#ffd840' });
    if (e.knock) shake = 8;
  },
  foam(e) {
    if (g.player.variant) { if (e.t % 8 === 1) { tone(180 + Math.random() * 120, 160, 0.07, 'square', 0.07); fx.push({ word: ['0%', 'PIT?', 'NIE!', 'WOLNOŚĆ'][(e.t >> 3) % 4], x: e.x + e.dir * (50 + Math.random() * 60), y: e.y - 60 - Math.random() * 40, t: 34, col: '#ffe8a0', size: 9 }); } return; }
    if (e.t % 4 === 0) noise(0.12, 6000, 0.1);
    for (let i = 0; i < 4; i++) fx.push({ x: e.x + e.dir * NOZZLE.x, y: e.y + NOZZLE.y, floor: e.floor ?? e.y + (Math.random() - 0.5) * 16, vx: e.dir * (2.5 + Math.random() * 2.5), vy: (Math.random() - 0.6) * 1.6, t: 24 + Math.random() * 40, col: i % 3 ? '#fff' : '#c4d4e0', size: 2 + i % 4 });
  },
  quip(e) {
    const q = QUIPS[e.kind];
    shout(q[Math.floor(Math.random() * q.length)], e.x, e.y - 128, 75);
  },
  switch(e) { tone(330, 660, 0.1, 'triangle', 0.15); if (e.kind === 'lad' || Math.random() < 0.5) shout(e.kind === 'lad' ? 'POPRAWKA!' : 'ZMIENIAM KLUB!', e.x, e.y - 128, 45, '#ffb050'); },
  question(e) { tone(500, 500, 0.08, 'square', 0.1); tone(700, 700, 0.12, 'square', 0.1, 0.1); shout('PYTANIE KOMISJI!', e.x, e.y - 124, 32, '#ff8070'); },
  crack(e) { noise(0.4, 1500, 0.4); tone(e.back ? 200 : 500, e.back ? 400 : 90, 0.3, 'square', 0.14); shake = 8; shout(e.back ? 'ZNÓW POMNIK!' : 'POMNIK PĘKŁ!', e.x, e.y - 140, 60, e.back ? '#c8c8d0' : '#80e070'); spray(20, e.x, e.y - 60, e.y, 1, ['#a0a0a8', '#74747c'], 3); },
  unmask(e) { tone(700, 250, 0.3, 'sawtooth', 0.14); shout('TO NIE OWCA, TO RYŚ!', e.x, e.y - 100, 50, '#ffb050'); voice('owce'); spray(16, e.x, e.y - 40, e.y, 0, ['#fff', '#e0d8c8'], 2); },
  warp(e) { if (e.text || Math.random() < 0.5) shout(e.text || 'AWARIA SYSTEMU!', e.x, e.y - 110, 40, '#ff8070'); tone(900, 200, 0.25, 'triangle', 0.12); spray(14, e.x, e.y - 50, e.y, 0, ['#90d8e8', '#58f088'], 0); },
  decree() { [392, 392, 523].forEach((f, i) => tone(f, f, 0.14, 'sawtooth', 0.12, i * 0.13)); },
  tick() { tone(1400, 1400, 0.04, 'square', 0.08); },
  boom(e) {
    noise(0.7, 700, 0.6); tone(120, 28, 0.6, 'sine', 0.4); shake = 16;
    for (const d of [-1, 1]) spray(34, e.x, e.y - 30, e.y, d, ['#f8a020', '#e84818', '#fff0a0', '#504848'], 6);
    fx.push({ word: 'BUM!', x: e.x, y: e.y - 90, t: 45, col: '#ff8030', size: 26 });
  },
  probe() { say('KOMISJA ŚLEDCZA', 130); tone(110, 70, 0.6, 'sawtooth', 0.2); },
  thud() { tone(90, 35, 0.2, 'sine', 0.4); shake = Math.max(shake, 5); },
  mucha() { noise(0.3, 2500, 0.15); tone(500, 1100, 0.3, 'triangle', 0.15); },
  laser() { tone(1800, 120, 0.4, 'sawtooth', 0.14); tone(900, 90, 0.4, 'square', 0.08); shake = 8; },
  jump() { tone(220, 520, 0.14, 'square', 0.08); },
  empty() { tone(160, 110, 0.1); },
  eat(e) { [440, 550, 660].forEach((f, i) => tone(f, f, 0.08, 'square', 0.1, i * 0.07)); fx.push({ word: 'MNIAM!', x: e.x, y: e.y - 105, t: 40, col: '#80e070' }); },
  doused(e) { noise(0.6, 4000, 0.2); [440, 660].forEach((f, i) => tone(f, f, 0.1, 'square', 0.1, i * 0.08)); fx.push({ word: e.text || 'UGASZONE!', x: e.x, y: e.y - 75, t: 45, col: '#80e070' }); },
  go() { say('NAPRZÓD! >>>', 110); tone(520, 780, 0.2); },
  boss(e) { bossSeen = true; say(BOSSES[e.kind], 130); quote(1); tone(80, 50, 0.9, 'sawtooth', 0.25); },
  foamwave(e) { shout(e.text || 'FALA PIANY!', e.x, e.y - 130, 60, '#fff'); noise(0.5, 2400, 0.35); tone(200, 900, 0.3, 'triangle', 0.15); shake = 10; for (let i = 0; i < 90; i++) fx.push({ x: e.x, y: e.y - 30 - Math.random() * 30, floor: e.y + 8, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 3, t: 30 + Math.random() * 25, col: i % 3 ? '#fff' : '#c4d4e0', size: 3 + Math.floor(Math.random() * 5) }); },
  room(e) { fx = [{ word: e.name, x: e.x, y: 92, t: 110, col: e.first ? '#ffd840' : '#c8c0d0', size: 13, slow: true }]; if (e.first) tone(330, 495, 0.3, 'triangle', 0.1); hintT = 0; },
  hydrant(e) { save.castle = g.castle.save; store(); noise(0.5, 5000, 0.2); [523, 659, 784].forEach((f, i) => tone(f, f, 0.1, 'triangle', 0.12, i * 0.08)); shout('ZAPISANO!', e.x, e.y - 120, 60, '#80e070'); },
  clank(e) { tone(1600, 900, 0.08, 'square', 0.1); shout(e.text || 'OKIENKO ZAMKNIĘTE!', e.x, e.y - 145, 20, '#c8d0b8'); },
  mix(e) { [300, 520, 240, 610, 350].forEach((f, i) => tone(f, f * 1.3, 0.09, 'sawtooth', 0.1, i * 0.08)); shout('POMIESZANIE JĘZYKÓW!', e.x, e.y - 138, 80, '#ff8070'); },
  floor(e) { noise(0.5, 500, 0.5); shake = 12; shout('PIĘTRO MNIEJ!', e.x, e.y - 138, 50, '#80e070'); spray(24, e.x, e.y - 100, e.y, 0, ['#d8b070', '#a87c48', '#f0dcb0'], 0); },
  rule(e) { say(e.text, 170); noise(1.2, 500, 0.4); tone(70, 45, 1, 'sawtooth', 0.2); },
  nail(e) { for (const d of [0, 0.14, 0.28]) { tone(1300, 500, 0.06, 'square', 0.14, d); noise(0.06, 2500, 0.25, d); } shout(tr('TEZA NR ') + e.n + '!', e.x, e.y - 130, 60, '#f0ece0'); },
  lock(e) { tone(e.open ? 300 : 200, e.open ? 600 : 80, 0.3, 'square', 0.14); shout(e.text || e.open ? e.text || 'NASTĘPNY PROSZĘ!' : 'PRZERWA!', e.x, e.y - 145, 60, e.open ? '#80e070' : '#ff8070'); },
  dash(e) { noise(0.14, 2200, 0.16); spray(16, e.x, e.y - 12, e.y, -e.dir, ['#fff', '#d8e4ec', '#a8b0b8'], 3); },
  graze(e) { tone(1400, 1900, 0.05, 'triangle', 0.08); spray(5, e.x, e.y, e.y + 40, 0, ['#fff', '#80e8ff'], 2); },
  parry(e) { tone(1900, 2600, 0.12, 'square', 0.16); tone(300, 90, 0.2, 'sawtooth', 0.16); shake = 10; shout(e.text || 'KONTRA!', e.x, e.y - 138, 45, '#80e8ff'); spray(18, e.x, e.y - 70, e.y, 0, ['#fff', '#80e8ff'], 3); },
  roll() { noise(0.4, 500, 0.35); tone(260, 120, 0.25, 'square', 0.1); },
  boost(e) { [523, 784, 1047].forEach((f, i) => tone(f, f, 0.12, 'square', 0.12, i * 0.09)); shout(e.text || PERK_TEXT[e.n][0], e.x, e.y - 138, 110, '#80e070'); },
  pound(e) { noise(0.35, 400, 0.5); tone(110, 35, 0.35, 'sine', 0.45); shake = 12; for (const d of [-1, 1]) spray(12, e.x, e.y - 4, e.y, d, ['#fff', '#c4d4e0'], 2); },
  quake() { noise(0.5, 300, 0.6); tone(70, 30, 0.5, 'sine', 0.5); shake = 14; },
  tax(e) { tone(900, 1300, 0.07, 'square', 0.12); tone(1300, 1700, 0.1, 'square', 0.12, 0.08); shout(e.text, e.x, e.y - 125, 60, '#ffd840'); spray(8, e.x, e.y - 60, e.y, 0, ['#f2c230', '#fff0a0'], 0); },
  ignite(e) { noise(0.4, 1200, 0.2); shout('POŻAR!', e.x, e.y - 70, 50, '#ff8030'); },
  wave(e) { say(tr('FALA ') + e.n, 90); tone(520, 780, 0.2); },
  coin() { tone(988, 988, 0.06, 'square', 0.09); tone(1319, 1319, 0.16, 'square', 0.09, 0.06); },
  puff(e) { if (clock % 5 === 0) noise(0.1, 5000, 0.08); for (let i = 0; i < 2; i++) fx.push({ x: e.x + (Math.random() - 0.5) * 8, y: e.y - 14, floor: H + 40, vx: (Math.random() - 0.5) * 1.5, vy: 2 + Math.random() * 2, t: 14 + Math.random() * 10, col: i ? '#fff' : '#c4d4e0', size: 2 + Math.floor(Math.random() * 3) }); },
  spritz() { if (clock % 5 === 0) noise(0.12, 6000, 0.1); },
  whoosh() { noise(0.14, 900, 0.14); },
  thump() { noise(0.15, 1400, 0.4); tone(420, 60, 0.18, 'square', 0.15); shake = 5; },
  ouch() { tone(150, 60, 0.2, 'square', 0.18); shake = 8; },
  stamp(e) { tone(520, 1040, 0.25, 'square', 0.12); say(e.n === STAMPS ? 'DRZWI OTWARTE!' : tr('PIECZĄTKI ') + e.n + '/' + STAMPS, 100); },
  hero(e) { say('SUPERSTRAŻAK!', 110); for (let i = 0; i < 4; i++) tone(i % 2 ? 660 : 880, i % 2 ? 880 : 660, 0.18, 'square', 0.12, i * 0.18); shake = 10; if (!g.maze && !g.queue) for (const d of [-1, 1]) spray(24, e.x, e.y - 50, e.y, d, ['#ffd840', '#ff5040', '#fff'], 5); },
  suitoff() { tone(660, 160, 0.4, 'triangle', 0.15); },
  cleared() { outro(); if (free) rate(); [523, 659, 784].forEach((f, i) => tone(f, f, 0.14, 'square', 0.12, i * 0.1)); if (g.level + 1 < g.levels) say('POZIOM ZALICZONY!', 70); },
  level() {
    const { path } = GAMES[gameSel];
    save.levels[path] = Math.max(unlockedOf(gameSel), g.level); store();
    levelSel[gameSel] = g.level; history.replaceState(null, '', routeOf(gameSel, g.level));
    fx = []; hintT = 200; if (!g.boss) banner = null; intro();
  },
  desk(e) { tone(e.open ? 400 : 300, e.open ? 800 : 120, 0.25, 'square', 0.12); say(e.open ? 'OKIENKO OTWARTE!' : 'PRZERWA!', 60); },
  served(e) { [523, 659, 784].forEach((f, i) => tone(f, f, 0.12, 'square', 0.12, i * 0.08)); say(tr('OBSŁUŻONO: ') + e.n, 70); },
  pew() { noise(0.06, 4000, 0.06); },
  pop(e) { noise(0.15, 2000, 0.25); tone(500, 120, 0.12, 'square', 0.1); spray(12, e.x, e.y, e.y + 60, 1, ['#fff', '#e8e0c8', '#c8d4e8'], 3); },
  bosshit(e) { noise(0.08, 1800, 0.2); spray(4, e.x, e.y, e.y + 50, -1, ['#fff', '#ffd840'], 3); },
  win() {
    outro(); if (g.castle) { delete save.castle; store(); }
    if (!free || STAGES[g.stage].mode === 'walka') rate();
    if (!free && !lastStep()) { save.unlocked = Math.max(save.unlocked, campStep() + 1); store(); } [392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.22, 'square', 0.12, i * 0.16)); },
  over() {
    if (g.stage === ENDLESS) { const key = slot('best', g.diff); save[key] = Math.max(save[key] || 0, g.wave); store(); }
    tone(300, 50, 1, 'sawtooth', 0.2); },
  // --- czolgi ---
  napis(e) { shout(tr(e.text) + e.n, e.x, e.y, 70, e.col); },
  // --- kaczki ---
  kaczkiStrzal() { tone(1500, 260, 0.13, 'sawtooth', 0.11); noise(0.06, 3000, 0.08); shake = Math.max(shake, 2); },
  // --- ring ---
  // --- lemingi ---
};

// --- rysowanie ---
const NOZZLE = { x: 54, y: -76 }; // koniec węża w pozie „foam”
const LABELS = { ksef: ['KSeF', 108, 12], lad: ['POLSKI ŁAD', 116, 8], granatnik: ['GRANATNIK', 86, 8], ets: ['ETS', 118, 12], zus: ['ZUS', 119, 13], fiskus: ['PIT', 83, 10] }; // podpis, wysokość, rozmiar
const EYE = { x: 7, y: -102 }; // opaska; względem stóp w pozie „laser”
function drawFighter(f) {
  const x = Math.round(f.x - g.cam), y = Math.round(f.y), dead = f.hp <= 0;
  ctx.fillStyle = '#00000060'; ctx.beginPath(); ctx.ellipse(x, y, f.state === 'down' ? 40 : 20, 5, 0, 0, 7); ctx.fill();
  if (dead && f.kind !== 'hero' && f.t > 50 && f.t % 6 < 3) return;
  if (f.safe > 0 && f.kind === 'hero' && f.safe % 6 < 3) return;
  ctx.save();
  if (f.state === 'ghost') ctx.globalAlpha = Math.abs(f.t / (WARP_TIME / 2) - 1) * 0.7;
  ctx.translate(x, y - Math.round(f.z)); ctx.scale(f.kind === 'posel' && f.state === 'hurt' && f.t % 8 < 4 ? -f.face : f.face, 1); // poseł się obraca
  if (f.state === 'down') {
    const rise = !dead && f.t > 48 ? (62 - f.t) / 14 : 1;
    ctx.translate(0, -8); ctx.rotate(-Math.PI / 2 * Math.min(1, f.t / 14) * Math.max(0, rise)); ctx.translate(-10, 8);
  }
  if (f.kind === 'zielony') { const k = 0.65 + 0.5 * f.hp / f.maxHp; ctx.scale(k, k); }
  ctx.drawImage(sprite(f), -FX, -FY);
  if (f.kind === 'hero' && f.variant && f.state === 'attack' && f.t >= COMBO[f.combo].hit - 3 && f.t < COMBO[f.combo].hit + 6) { // smuga szabli
    const a = (f.t - COMBO[f.combo].hit + 3) / 9; for (const [rad, w, col] of [[58, 9, '#c8e4ff60'], [60, 3, '#ffffffd0']]) { ctx.strokeStyle = col; ctx.lineWidth = w * (1 - a * 0.6); ctx.beginPath(); ctx.arc(6, -62, rad, -1.3 + a * 0.9, 0.2 + a * 0.5); ctx.stroke(); }
  }
  ctx.restore();
  if (LABELS[f.kind] && f.hp > 0 && f.state !== 'down' && f.state !== 'ghost') text(ctx, LABELS[f.kind][0], x, y - Math.round(f.z) - LABELS[f.kind][1], '#ffe8a0', LABELS[f.kind][2], 'center');
  if (Math.abs(f.bias) >= QUOTA && f.hp > 0 && clock % 30 < 22) { const d = Math.sign(f.bias); text(ctx, d > 0 ? '◀' : '▶', x + d * 48, y - 64, '#ffd840', 18, 'center'); } // wolna strona
  if (f.state === 'foamed' && g.player.variant) text(ctx, 'ZZZ', x + 14, y - 112 - f.t % 30 / 4, '#c8d8ff', 11, 'center');
  if (f.kind === 'fiskus' && f.state !== 'down') { text(ctx, 'CIT', x, y - Math.round(f.z) - 61, '#ffe8a0', 10, 'center'); text(ctx, 'VAT', x, y - Math.round(f.z) - 39, '#ffe8a0', 10, 'center'); }
}
function drawBin(b) {
  const x = Math.round(b.x - g.cam), y = Math.round(b.y), r = (dx, dy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + dx, y + dy, w, h); };
  r(-16, -1, 34, 4, '#00000060'); r(-14, -31, 28, 32, '#080808'); r(-13, -30, 26, 30, '#4c5a54');
  for (let i = -9; i < 12; i += 6) r(i, -26, 2, 24, '#36423e');
  r(-15, -33, 30, 5, '#080808'); r(-14, -32, 28, 3, '#74847c');
  if (!b.fire) { r(-13, -36, 26, 5, '#c4d4e0'); r(-11, -39, 21, 6, '#fff'); r(8, -31, 4, 9, '#fff'); return; }
  for (let i = 0; i < 6; i++) { // płomień słabnie razem z b.fire
    const h = (12 + ((clock >> 2) * 7 + i * 5) % 13) * (0.4 + 0.6 * b.fire / BIN_FIRE), fxX = -12 + i * 4;
    r(fxX, -32 - h, 5, h, '#e84818'); r(fxX + 1, -32 - h * 0.65, 3, h * 0.65, '#f8a020'); r(fxX + 2, -32 - h * 0.3, 1, h * 0.3, '#fff0a0');
  }
}
function drawLaser(p) {
  if (g.bow) { const s = Math.abs(Math.sin(clock / 3)) * 9 + 2, x = Math.round(g.bow.x - g.cam), y = Math.round(g.bow.y) - 62; for (const [k, col] of [[2, '#111'], [0, '#e02030']]) for (const d of [-1, 1]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + d * (s + k), y - 7 - k); ctx.lineTo(x + d * (s + k), y + 7 + k); ctx.fill(); } }
  if (p.state !== 'laser' || p.variant) return;
  const x = Math.round(p.x - g.cam) + p.face * EYE.x, y = Math.round(p.y) + EYE.y;
  const glow = (r, col) => { ctx.fillStyle = col; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  if (p.t < LASER_ON) { glow(2 + (p.t >> 1), '#ff202060'); glow(2, '#ff3030'); return; }
  if (p.t > LASER_ON + 15) return;
  const end = p.face > 0 ? W : 0, k = p.t % 4 < 2 ? 1 : 0;
  for (const [h, col] of [[12 + k * 4, '#ff101040'], [6 + k * 2, '#ff2828'], [2, '#fff4e0']]) { ctx.fillStyle = col; ctx.fillRect(Math.min(x, end), y - h / 2, Math.abs(end - x), h); }
  glow(5, '#ff5040'); glow(2, '#fff');
}
function bar(x, y, w, v, col, back = '#3a1418') {
  ctx.fillStyle = '#080808'; ctx.fillRect(x - 2, y - 2, w + 4, 11); ctx.fillStyle = back; ctx.fillRect(x, y, w, 7);
  ctx.fillStyle = col; ctx.fillRect(x, y, Math.round(w * v), 7); ctx.fillStyle = '#ffffff50'; ctx.fillRect(x, y + 1, Math.round(w * v), 1);
}
function drawHud() {
  const p = g.player, ready = g.energy >= laserCost(g), ride = !!g.ride;
  ctx.fillStyle = '#080808'; ctx.fillRect(6, 6, 38, 46); ctx.fillStyle = '#5a5660'; ctx.fillRect(8, 8, 34, 42); if (p.variant) ctx.drawImage(sprite({ ...fighter('hero', 0, 0), variant: p.variant }), FX - 15, FY - 124, 34, 42, 8, 8, 34, 42); else ctx.drawImage(headImg, 10, 8);
  if (suitShown()) drawHelmet(ctx, 9, 9);
  if (g.hot) { ctx.fillStyle = '#080808'; ctx.fillRect(6, 52, 38, 5); ctx.fillStyle = '#ffd840'; ctx.fillRect(7, 53, Math.round(36 * g.hot / HOT_TIME), 3); }
  bar(50, 13, 120, p.hp / p.maxHp, p.hp > 30 ? '#e8b830' : '#e03030'); text(ctx, 'ŻYCIE', 174, 8, '#fff', 8);
  if (miniOf(g)) { text(ctx, levelText().trim(), W - 8, 24, '#fff', 8, 'right'); miniOf(g).hud?.(); }
  else if (g.kontra) { const m = mateOf(g.kontra, p); bar(50, 27, 120, m.hp / m.maxHp, '#58a0d0', '#1c2430'); text(ctx, m.variant ? 'KORWIN' : 'BRAUN', 174, 22, '#a8d0f0', 8); const full = g.energy >= 100; bar(50, 41, 120, g.energy / 100, full ? (clock % 20 < 10 ? '#fff' : '#ff6040') : '#a04838', '#201418'); text(ctx, full ? 'SALWA [K]' : 'SALWA', 174, 36, full ? '#ffd840' : '#a09090', 8); if (m.out) text(ctx, tr('WRACA ZA ') + Math.ceil(m.out / 60), 110, 22, '#fff', 8, 'center'); text(ctx, levelText().trim() + '   ' + tr('BROŃ: ') + tr({ zwykla: p.variant ? 'GARŁACZ' : 'GAŚNICA', rozprysk: 'ROZPRYSK', seria: 'SERIA', laser: 'LASER', fala: 'FALA' }[p.arm]), W - 8, 24, '#fff', 8, 'right'); }
  else { const beam = !g.castle || p.variant || able(g, 'laser'); if (beam) bar(50, 27, 120, g.energy / 100, ready ? '#ff3030' : '#803038', '#201418'); if (beam) text(ctx, p.variant ? 'MUSZKA' : 'LASER', 174, 22, ready ? '#ff8070' : '#a09090', 8);
  if (ride && g.ride.fly) { const n = g.hot ? 2 : g.ride.power; bar(50, 41, 120, (n + 1) / 3, '#f2c230', '#201c10'); text(ctx, 'STRUMIEŃ', 174, 36, '#f8e0a0', 8); }
  if (g.castle) { const m = 1 - p.variant, hp = g.castle.hp[m]; bar(50, 55, 120, hp / p.maxHp, hp < BACK ? '#806070' : '#58a0d0', '#1c2430'); text(ctx, '[E] ' + (m ? 'KORWIN' : 'BRAUN'), 174, 50, '#a8d0f0', 8); }
  if ((!ride || !g.ride.fly) && (!g.castle || able(g, 'foam'))) bar(50, 41, 120, g.foam / 100, g.foam >= FOAM.min ? '#e8f0f8' : '#707880', '#1c2430'); if ((!ride || !g.ride.fly) && (!g.castle || able(g, 'foam'))) text(ctx, p.variant ? 'WYKŁAD' : 'PIANA', 174, 36, '#d8e8f8', 8); }
  text(ctx, String(g.score).padStart(6, '0'), W - 8, 6, '#ffd840', 13, 'right');
  if (STAGES[g.stage].endless) text(ctx, tr('FALA ') + (g.wave + 1) + '   ' + tr('REKORD ') + ((save[slot('best', g.diff)] || 0) + 1), W - 8, 24, '#fff', 8, 'right');
  if (g.budget !== undefined) {
    text(ctx, 'BUDŻET', W / 2 + 30, 6, '#ffd840', 9, 'center'); bar(220, 24, 100, g.budget / 100, g.budget > 35 ? '#f2c230' : '#ff4030');
    if (g.time > 0) text(ctx, tr('DO KOŃCA ROKU: ') + Math.ceil(g.time / 60), W - 8, 24, '#fff', 8, 'right');
  }
  if (g.combo > 2) { text(ctx, tr('SERIA ') + g.combo, W - 8, 40, '#fff', 11, 'right'); bar(W - 68, 57, 60, (g.combo % COMBO_WAVE) / COMBO_WAVE, '#e8f0f8', '#1c2430'); }
  if (g.maze) drawMazeMap();
  if (g.castle?.tip) drawTip(g.castle.tip);
  if (g.castle && mode !== 'pause') drawCastleMap(W - 78, 38, 8, 7, false);
  if (g.bricks || (g.ride && g.levels > 1)) text(ctx, levelText().trim(), W - 8, 24, '#fff', 8, 'right');
  if (g.queue) text(ctx, levelText() + tr('OBSŁUŻONO: ') + g.queue.served + '/' + g.queue.need, W - 8, 24, '#fff', 8, 'right');
  if (g.plat) text(ctx, levelText() + (g.plat.allKeys ? tr('TEZY ') + g.plat.keys + '/' + g.plat.allKeys + '  ' : '') + tr('MONETY ') + g.plat.coins, W - 8, 24, '#fff', 8, 'right');
  const boss = (g.boss && g.boss.hp > 0 && g.boss) || g.ride?.boss || g.foes.find(f => KINDS[f.kind].boss && f.hp > 0);
  const duo = g.foes.filter(f => DUO[f.kind] && f.hp > 0);
  if (duo.length > 1) duo.forEach((f, i) => { const x = i ? 250 : 90; text(ctx, BOSSES[f.kind], x + 70, 243, '#fff', 8, 'center'); bar(x, 258, 140, f.hp / f.maxHp, '#d02838'); });
  else if (boss) { text(ctx, BOSSES[boss.kind], W / 2, 243, '#fff', 8, 'center'); bar(140, 258, 200, boss.hp / boss.maxHp, '#d02838'); }
  if (g.decree) text(ctx, DECREES[g.decree.ban], W / 2, 54, g.decree.t >= DECREE ? '#ffd840' : clock % 20 < 14 ? '#ff5040' : '#fff', 14, 'center');
  if (g.margin > 20 && g.foes.some(f => f.parts && f.hp > 0)) for (const x of [g.margin / 2, W - g.margin / 2]) text(ctx, 'ZABÓR', x, 130, '#ffd840', 9, 'center');
  if (g.mix > 0 && clock % 30 < 22) text(ctx, 'LEWO = PRAWO!', W / 2, 54, '#ff8070', 14, 'center');
  if (hintT > 0 && !g.kontra?.pick) {
    ctx.fillStyle = '#08060cb0'; ctx.fillRect(0, 64, W, 50);
    text(ctx, free && GAMES[gameSel].levels.length ? tr('POZIOM ') + (g.level + 1) + ': ' + tr(GAMES[gameSel].levels[g.level]) : (free ? '' : tr('ETAP ') + (campStep() + 1) + ': ') + tr(STAGES[g.stage].name), W / 2, 66, '#ffd840', 17, 'center');
    text(ctx, STAGES[g.stage].hint, W / 2, 94, '#fff', 9, 'center');
  }
}
function shade(a) { ctx.fillStyle = `rgba(8,6,12,${a})`; ctx.fillRect(0, 0, W, H); }

function drawPerks() {
  ctx.fillStyle = '#17131c'; ctx.fillRect(0, 0, W, H); ctx.drawImage(near, 1760, 0, W, H, 0, 0, W, H); shade(0.78);
  text(ctx, 'WYBIERZ ULEPSZENIE', W / 2, 22, '#ffd840', 20, 'center');
  PERK_TEXT.forEach(([name, what], i) => {
    const y = 66 + i * 42, on = i === perkSel;
    ctx.fillStyle = on ? '#ffd840' : '#3c3844'; ctx.fillRect(78, y, 324, 36); ctx.fillStyle = on ? '#5e1c34' : '#1c1a22'; ctx.fillRect(80, y + 2, 320, 32);
    text(ctx, `${i + 1}. ${tr(name)}`, 90, y + 2, '#fff', 11); text(ctx, what, 108, y + 18, '#b8d8b0', 8);
  });
  text(ctx, 'STRZAŁKI + ENTER ALBO 1-4', W / 2, 242, '#b0a8b8', 9, 'center');
}

const ENDLESS_SCENES = ['sala', 'ulica', 'archiwum', 'skarbiec', 'budzet']; // nowe miejsce po każdym szefie
function draw() {
  ctx.imageSmoothingEnabled = false;
  if (mode === 'title') return drawTitle();
  if (mode === 'perk') return drawPerks();
  const cam = Math.round(g.cam);
  ctx.save();
  if (shake > 0 && !calm) ctx.translate(Math.round((Math.random() - 0.5) * shake), Math.round((Math.random() - 0.5) * shake));
  if (miniOf(g)) miniOf(g).draw();
  else if (g.ride) drawRide();
  else if (g.plat) drawPlat();
  else if (g.kontra) drawKontra();
  else if (g.maze) drawMaze();
  else if (g.bricks) drawBricks();
  else if (g.queue) drawQueue();
  else {
    ctx.fillStyle = '#322c46'; ctx.fillRect(-8, -8, W + 16, 40);
    ctx.drawImage(far, -Math.round(cam * 0.4), 22); ctx.drawImage(sceneOf(STAGES[g.stage].endless ? STAGES.find(s => s.scene === ENDLESS_SCENES[Math.floor(g.wave / 5) % ENDLESS_SCENES.length]) : STAGES[g.stage]), -cam, 0);
  }
  for (const it of g.items) {
    if (it.soup) { drawSoup(Math.round(it.x) - cam, Math.round(it.y - Math.abs(Math.sin(clock / 15)) * 4)); continue; }
    const x = Math.round(it.x) - cam, y = Math.round(it.y - 4 - Math.abs(Math.sin(clock / 15)) * 4);
    ctx.fillStyle = '#00000060'; ctx.fillRect(x - 11, Math.round(it.y), 22, 3);
    ctx.fillStyle = '#080808'; ctx.fillRect(x - 13, y - 9, 26, 10); ctx.fillStyle = '#b04428'; ctx.fillRect(x - 12, y - 8, 24, 8);
    ctx.fillStyle = '#e88858'; ctx.fillRect(x - 10, y - 7, 20, 2); ctx.fillStyle = '#702010'; for (let i = -8; i < 9; i += 5) ctx.fillRect(x + i, y - 5, 1, 4);
  }
  const brawl = STAGES[g.stage].mode === 'walka';
  if (brawl) for (const o of [g.player, ...(g.ally ? [g.ally] : []), ...g.foes, ...g.bins].sort((a, b) => a.y - b.y)) o.kind ? drawFighter(o) : drawBin(o);
  const felix = brawl && g.foes.find(f => f.kind === 'dzierzynski' && f.hp > 0 && !f.variant);
  if (felix) { // mrok z kręgiem światła wokół bohatera, widać tylko oczy
    const x = g.player.x - cam, y = g.player.y - 50, glow = ctx.createRadialGradient(x, y, 40, x, y, 135);
    glow.addColorStop(0, '#04050a00'); glow.addColorStop(1, '#04050af0'); ctx.fillStyle = glow; ctx.fillRect(-8, -8, W + 16, H + 16);
    if (felix.state !== 'ghost') for (const d of [2, 9]) { ctx.fillStyle = clock % 90 < 6 ? '#601010' : '#ff3028'; ctx.fillRect(Math.round(felix.x - cam) + felix.face * d - 1, Math.round(felix.y) - 102, 3, 3); }
  }
  if (brawl) { drawLaser(g.player); drawShots(); drawGates(); }
  for (const p of fx) {
    if (p.word) text(ctx, p.word, p.x - cam, p.y, p.col, p.size ?? 14, 'center');
    else { ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x) - cam, Math.round(p.y), p.size, p.size); }
  }
  ctx.restore();
  drawHud(); if (g.kontra?.pick && mode === 'play') drawPick();
  if (speaking() || saidT > 0 && mode === 'play') drawSaid();
  if (g.maze && mode === 'play' && g.state === 'play' && !locked() && !loose && thumbs.length && view.requestPointerLock) text(ctx, 'KLIKNIJ, ŻEBY STEROWAĆ MYSZĄ', W / 2, 150, clock % 60 < 40 ? '#ffd840' : '#fff', 10, 'center');
  if (banner && (banner.t > 60 || banner.t % 10 < 7)) text(ctx, banner.s, W / 2, speaking() ? 122 : 84, '#ffd840', 26, 'center');
  if (g.cleared && free) drawRating(136);
  if (mode === 'pause' && g.castle) { shade(0.85); text(ctx, 'MAPA ZAMKU', W / 2, 8, '#ffd840', 16, 'center'); drawCastleMap(24, 38, 48, 28, true); text(ctx, 'ENTER - GRAJ DALEJ   ESC - MENU', W / 2, 256, '#ffd840', 8, 'center'); }
  else if (mode === 'pause') { shade(0.6); text(ctx, tr('POZIOM TRUDNOŚCI: ') + tr(TRUD[g.diff].name), W / 2, 205, '#c8c0d0', 9, 'center'); text(ctx, 'PAUZA', W / 2, 95, '#fff', 30, 'center'); text(ctx, 'ENTER - GRAJ DALEJ   ESC - MENU', W / 2, 145, '#ffd840', 11, 'center'); if (g.plat || STAGES[g.stage].mode === 'walka') text(ctx, g.plat ? 'W POWIETRZU W DÓŁ [S] - UDERZENIE Z GÓRY' : 'UDERZ TUŻ PRZED CIOSEM WROGA - KONTRA', W / 2, 166, '#80e8ff', 9, 'center'); text(ctx, 'NIKT TU NIE GINIE: GASIMY IDEE, NIE LUDZI', W / 2, 186, '#b0a8b8', 8, 'center'); }
  if (g.state !== 'play') {
    shade(Math.min(0.72, g.endT / 60));
    const won = g.state === 'win', last = won && !free && lastStep();
    text(ctx, last ? 'PAŃSTWO ODCHUDZONE!' : won && free ? 'TRYB UKOŃCZONY!' : won ? 'ETAP ZALICZONY!' : g.budget === 0 ? 'BUDŻET SPŁONĄŁ!' : 'KONIEC GRY', W / 2, won ? 88 : 72, won ? '#80e070' : '#e83038', last ? 26 : 30, 'center');
    text(ctx, tr('PUNKTY: ') + g.score + (g.stage === ENDLESS ? '   ' + tr('FALA ') + (g.wave + 1) : ''), W / 2, 124, '#fff', 14, 'center');
    if (won) drawRating(56);
    if (last) text(ctx, 'TAJNA MISJA: W MENU WPISZ KORWIN', W / 2, 150, '#fff', 8, 'center');
    if (g.endT > 40) { text(ctx, won ? 'ENTER - DALEJ' : 'ENTER - JESZCZE RAZ', W / 2, 170, '#ffd840', 12, 'center'); text(ctx, 'ESC - MENU', W / 2, 192, '#b0a8b8', 9, 'center'); }
  }
}

function tick() {
  clock++;
  if (mode === 'play') {
    const on = k => held[k] || pressed[k] ? 1 : 0;
    update(g, { x: on('right') - on('left'), y: on('down') - on('up'), hit: !!pressed.hit, hitHeld: !!on('hit'), laser: !!pressed.laser, jump: !!pressed.jump, foam: !!on('foam'), jumpHeld: !!(on('jump') || on('up')), upTap: !!pressed.up, swap: !!pressed.swap, num: pressed.num || 0,
      mouse, look, turn: (held.ArrowRight ? 1 : 0) - (held.ArrowLeft ? 1 : 0), side: (held.KeyD ? 1 : 0) - (held.KeyA ? 1 : 0) });
    look = 0;
    if (locked() && (!g.maze || g.state !== 'play')) document.exitPointerLock();
    for (const e of g.events) EVENTS[e.type](e);
    g.events.length = 0;
    shake = Math.max(0, shake - 1); hintT = Math.max(0, hintT - 1);
    if (g.ride && g.state === 'play') { // odrzut piany napędza krzesło i lot
      const p = g.player, fly = g.ride.fly;
      for (let i = 0; i < 2; i++) fx.push({ x: p.x - (fly ? 58 : 44), y: p.y - p.z - (fly ? -12 : 44) + Math.random() * 5, floor: fly ? H + 20 : p.y, vx: -3 - Math.random() * 3, vy: (Math.random() - 0.5) * 1.5, t: 14 + Math.random() * 12, col: i ? '#fff' : '#c4d4e0', size: 2 + Math.floor(Math.random() * 4) });
    }
    if (banner && --banner.t <= 0) banner = null;
    for (const p of fx) {
      p.t--;
      if (p.word) p.y -= p.slow ? 0.12 : 0.6;
      else if (p.y < p.floor) { p.x += p.vx; p.y += p.vy; p.vy += 0.18; }
    }
    fx = fx.filter(p => p.t > 0);
  }
  for (const k in pressed) pressed[k] = false;
}

// Pad wciska te same klawisze co klawiatura, więc działa w każdym trybie i w menu.
const PAD = { 0: 'KeyL', 1: 'KeyI', 2: 'KeyJ', 3: 'KeyK', 4: 'KeyE', 5: 'KeyE', 12: 'KeyW', 13: 'KeyS', 14: 'KeyA', 15: 'KeyD' }, padHeld = {};
function readPad() {
  const pad = [...navigator.getGamepads?.() || []].find(Boolean); if (!pad) return;
  const now = {}, [x = 0, y = 0, rx = 0] = pad.axes;
  for (const b in PAD) if (pad.buttons[b]?.pressed) now[PAD[b]] = true;
  if (x < -0.5) now.KeyA = true; if (x > 0.5) now.KeyD = true; if (y < -0.5) now.KeyW = true; if (y > 0.5) now.KeyS = true;
  if (pad.buttons[9]?.pressed) now[padHeld.KeyP || (mode === 'play' && g.state === 'play' && !padHeld.Enter) ? 'KeyP' : 'Enter'] = true;
  if (pad.buttons[0]?.pressed && (padHeld.Enter || (!padHeld.KeyL && (note || mode !== 'play' || g.state !== 'play')))) { delete now.KeyL; now.Enter = true; }
  if (pad.buttons[8]?.pressed) now.Escape = true;
  for (const code of new Set([...Object.keys(now), ...Object.keys(padHeld)])) if (!!now[code] !== !!padHeld[code]) { padHeld[code] = now[code]; dispatchEvent(new KeyboardEvent(now[code] ? 'keydown' : 'keyup', { code, cancelable: true })); }
  if (g.maze && mode === 'play' && Math.abs(rx) > 0.15) look += rx * 0.05;
}

let last = performance.now(), acc = 0;
function frame(now) {
  acc = Math.min(acc + (now - last) * (mode === 'play' ? TRUD[g.diff].tempo : 1), 100); last = now; readPad();
  while (acc >= 1000 / 60) { if (note) clock++; else tick(); acc -= 1000 / 60; }
  music();
  note ? drawNote() : draw();
  requestAnimationFrame(frame);
}
Promise.all([headImg.decode(), portrait.decode()]).then(() => { makeThumbs(); applyRoute(); requestAnimationFrame(frame); });
