// Ring idei: pojedynki na argumenty. Najpierw zasady bez DOM, rysowanie niżej.
const RING_RUNDA = 3600, RING_RUND = 3, RING_BLYSK = 32; // klatki rundy, liczba rund, ile klatek przed ciosem błyska „TERAZ!”
const RING_KARTA = 420, RING_WEJSCIE = 110, RING_SPOKOJ = 40; // kontra wymaga tylu klatek bez bicia na oślep
const RING_UNIK = { czas: 36, chroni: 33, koszt: 15 }, RING_PIANA = 50;
const RING_CIOS = { k: { czas: 16, trafia: 6, dmg: 5 }, g: { czas: 20, trafia: 8, dmg: 7 } }; // korpus szybki, głowa mocniejsza
const RING_WSTAJE = [[7, 11], [10, 16], [13, 20]]; // ile wciśnięć podnosi gracza, na trudność i kolejny upadek
// Atak: napis, poza (L, P: ręka z lewej, z prawej; G: z góry; N: szeroko; S: popis), odp: jedyna pełna odpowiedź
// (P: unik w prawo, L: w lewo, U: dowolny unik, B: blok, X: piana), zap: długość zapowiedzi, otw: co potem odsłania (g głowa, k korpus, o wszystko).
const ringAtak = (nap, poza, odp, zap, dmg, otw, reszta) => ({ nap, poza, odp, zap, dmg, otw, dlugo: 70, ...reszta });
const RING_CHWILA = 9; // odstęp między ciosami serii
const ringSeria = (m, ...ids) => ids.map((id, i) => ({ ...m.r.def.ataki[id], id, ...(i && { zap: Math.max(RING_BLYSK + 4, m.r.def.ataki[id].zap * 0.6) }), ...(i < ids.length - 1 && { dalej: true }) }));
const ringLos = a => a[Math.floor(Math.random() * a.length)];

const RING_RYWALE = [
  { kind: 'bismarck', haslo: 'KULTURKAMPF', rada: ['HEŁM CHRONI MU GŁOWĘ. BIJ W KORPUS,', 'AŻ SPADNIE, A POTEM BIJ W GŁOWĘ.'], hp: 120, wstaje: [0.5], przerwa: 64, uczy: true,
    ataki: { lewa: ringAtak('LEWA FLANKA', 'L', 'P', 74, 13, 'o', { dlugo: 86 }), prawa: ringAtak('PRAWA FLANKA', 'P', 'L', 74, 13, 'o', { dlugo: 86 }), marsz: ringAtak('ŻELAZNY UŚCISK', 'N', 'B', 78, 16, 'o', { dlugo: 86 }) },
    // pedant: zawsze ta sama musztra, więc pierwszy poziom da się wykuć na pamięć
    plan: (g, m) => [['lewa'], ['prawa'], ['marsz'], ['lewa', 'prawa'], ['marsz'], ['lewa', 'prawa', 'lewa']][(m.r.nr - 1) % 6],
    start: r => { r.helm = 3; },
    krok(g, m) { const r = m.r; if (r.goly > 0 && --r.goly === 0) { r.helm = 3; g.events.push({ type: 'clank', text: 'HEŁM WRACA!', x: 240, y: 205 }); } },
    przyjmij(g, m, gdzie) {
      const r = m.r;
      if (gdzie === 'g' && r.helm > 0) return 'HEŁM! BIJ W KORPUS!';
      if (gdzie === 'k' && r.helm > 0 && --r.helm === 0) { r.goly = 600; g.events.push({ type: 'doused', text: 'HEŁM SPADŁ!', x: 240, y: 160 }); }
      return gdzie === 'g' ? 2 : 1;
    } },
  { kind: 'marks', haslo: 'WIDMO KRĄŻY PO RINGU', rada: ['GDY JEST WIDMEM, CIOSY PRZELATUJĄ.', 'CZEKAJ, AŻ SIĘ ZMATERIALIZUJE.'], hp: 140, wstaje: [0.5], przerwa: 46,
    ataki: { lewa: ringAtak('TEZA', 'L', 'P', 54, 13, 'k'), prawa: ringAtak('ANTYTEZA', 'P', 'L', 54, 13, 'k'), tom: ringAtak('TOM PIERWSZY', 'G', 'U', 62, 18, 'g'), dodatek: ringAtak('WARTOŚĆ DODATKOWA', 'N', 'B', 60, 12, 'g', { kradnie: 14 }),
      strach: ringAtak('STRASZY...', 'G', '-', 46, 0, '', { zwod: true }) },
    plan: (g, m) => m.r.duch ? ['strach'] : ringLos([['lewa', 'prawa'], ['prawa', 'lewa'], ['tom'], ['dodatek'], ['lewa', 'tom']]),
    start: r => { r.forma = 420; },
    krok(g, m) {
      const r = m.r;
      if (--r.forma > 0 || r.stan !== 'spokoj') return;
      r.duch = !r.duch; r.forma = r.duch ? 200 : 460; r.t = 0; r.przerwa = r.duch ? 40 : 26; // wraca od razu z ciosem
      g.events.push({ type: 'warp', text: r.duch ? 'WIDMO KRĄŻY!' : 'MARKS WRACA!', x: 240, y: 190 });
    },
    przyjmij: (g, m) => m.r.duch ? 'PRZENIKA! CZEKAJ!' : 1 },
  { kind: 'luter', haslo: 'PRZYBIJAM, WIĘC JESTEM', rada: ['KAŻDA PRZYBITA TEZA GO PRZYSPIESZA.', 'PRZERWIJ PRZYBIJANIE PIANĄ [I].'], hp: 150, wstaje: [0.5], przerwa: 50,
    ataki: { lewa: ringAtak('OBUCHEM', 'L', 'P', 52, 13, 'k'), prawa: ringAtak('TRZONKIEM', 'P', 'L', 52, 12, 'k'), mlot: ringAtak('MŁOT Z GÓRY', 'G', 'U', 60, 17, 'g'), ramy: ringAtak('FUTRYNA', 'N', 'B', 58, 15, 'g'),
      teza: ringAtak('PRZYBIJA TEZĘ!', 'S', 'X', 130, 0, 'o', { piana: true, dlugo: 100 }) },
    plan: (g, m) => m.r.nr % 3 === 0 && m.r.tezy < 5 ? ['teza'] : ringLos([['mlot'], ['lewa', 'mlot'], ['ramy'], ['mlot', 'mlot', 'mlot'], ['prawa', 'lewa'], ['prawa', 'ramy']]),
    start: r => { r.tezy = 1; },
    udany(g, m, a) { if (a.id === 'teza') { m.r.tezy++; g.events.push({ type: 'nail', n: m.r.tezy, x: 240, y: 180 }); } },
    zerwany(g, m, a) { if (a.id === 'teza') { m.r.tezy = Math.max(0, m.r.tezy - 1); g.events.push({ type: 'doused', text: 'TEZA ODPADŁA!', x: 110, y: 190 }); } },
    szybciej: m => 1 - 0.06 * m.r.tezy },
  { kind: 'robespierre', haslo: 'NA WSZYSTKO MAM DEKRET', rada: ['NIE RÓB TEGO, CZEGO DEKRET ZABRANIA.', 'DOTRZYMANY ZAKAZ OBRÓCI SIĘ PRZECIW NIEMU.'], hp: 150, wstaje: [0.5], przerwa: 48,
    ataki: { lewa: ringAtak('LEWICA', 'L', 'P', 50, 14, 'o'), prawa: ringAtak('PRAWICA', 'P', 'L', 50, 14, 'o'), gora: ringAtak('GŁOS LUDU', 'G', 'U', 58, 18, 'o'), komitet: ringAtak('KOMITET OCALENIA', 'N', 'B', 56, 16, 'o'),
      dekret: ringAtak('OGŁASZA DEKRET!', 'S', 'X', 80, 0, 'o', { piana: true }) },
    plan(g, m) {
      const z = m.r.dekret?.co;
      if (!z && m.r.nr % 3 === 0) return ['dekret'];
      return ringLos(z === 'blok' ? [['lewa'], ['prawa', 'lewa'], ['gora']] : z === 'uniki' ? [['komitet'], ['komitet', 'komitet']] : [['lewa', 'prawa'], ['gora'], ['komitet'], ['prawa', 'komitet'], ['lewa', 'gora']]);
    },
    udany(g, m, a) { if (a.id === 'dekret') { m.r.dekret = { co: ringLos(Object.keys(RING_DEKRETY).filter(k => k !== m.r.byl)), t: 480, hp: g.player.hp }; m.r.byl = m.r.dekret.co; g.events.push({ type: 'decree' }); } },
    krok(g, m) {
      const r = m.r; if (!r.dekret || r.stan === 'lezy' || --r.dekret.t > 0) return;
      const caly = g.player.hp >= r.dekret.hp; r.dekret = null; // dotrzymany liczy się tylko bez oberwania, inaczej wygrywałaby bierność
      if (!caly || r.stan === 'zamroczony' || r.stan === 'otwarty') return;
      g.events.push({ type: 'doused', text: 'DEKRET UPADŁ!', x: 240, y: 140 }); ringOtworz(m, 'zamroczony', 'o', 110);
    },
    ruch(g, m, co) { // każdy ruch gracza przechodzi przez urząd
      const r = m.r; if (r.dekret?.co !== co) return;
      r.dekret = null; g.events.push({ type: 'clank', text: 'DEKRET ZŁAMANY!', x: 240, y: 290 }); ringOberwij(g, m, 12);
    } },
  { kind: 'spinelli', haslo: 'RAZEM BRONIMY SIEBIE', rada: ['ZASŁANIAJĄ GO POMOCNICY. UNIKNIJ ICH CIOSU', 'I ODEŚLIJ ICH DO DOMU, ZANIM WEZWIE NOWYCH.'], hp: 150, wstaje: [0.5], przerwa: 44,
    ataki: { pomL: ringAtak('KOMISARZ Z LEWEJ', 'l', 'P', 50, 11, 'k', { pom: 0, dlugo: 62 }), pomP: ringAtak('KOMISARZ Z PRAWEJ', 'p', 'L', 50, 11, 'k', { pom: 1, dlugo: 62 }),
      lewa: ringAtak('SUBSYDIUM', 'L', 'P', 48, 14, 'k'), prawa: ringAtak('DYREKTYWA', 'P', 'L', 48, 14, 'k'), gora: ringAtak('MANIFEST', 'G', 'U', 56, 18, 'g'), unia: ringAtak('CORAZ ŚCIŚLEJSZY', 'N', 'B', 54, 16, 'g'),
      traktat: ringAtak('NOWY TRAKTAT!', 'S', 'X', 100, 0, 'o', { piana: true }) },
    plan(g, m) {
      const [l, p] = m.r.pom, zywi = [l > 0 && 'pomL', p > 0 && 'pomP'].filter(Boolean);
      if (zywi.length) return zywi.length > 1 && Math.random() < 0.4 ? ringLos([['pomL', 'pomP'], ['pomP', 'pomL']]) : Math.random() < 0.25 ? ['unia'] : [ringLos(zywi)];
      return ++m.r.sam > 4 ? ['traktat'] : ringLos([['lewa', 'prawa'], ['gora'], ['unia'], ['prawa', 'gora'], ['lewa', 'unia']]);
    },
    start: r => { r.pom = [3, 3]; r.sam = 0; },
    udany(g, m, a) { if (a.id === 'traktat') { m.r.pom = [3, 3]; m.r.sam = 0; g.events.push({ type: 'tax', text: 'FEDERACJA WRACA!', x: 240, y: 190 }); } },
    zerwany(g, m, a) { if (a.id === 'traktat') m.r.sam = 0; },
    przyjmij(g, m, gdzie, laser) {
      const r = m.r, i = laser ? r.pom.findIndex(n => n > 0) : r.atak?.pom ?? -1;
      if (i >= 0 && r.pom[i] > 0) {
        r.pom[i] = laser ? 0 : r.pom[i] - 1; g.score += 50;
        if (!r.pom[i]) { g.events.push({ type: 'doused', text: 'WRACA DO DOMU!', x: i ? 350 : 130, y: 200 }); if (!r.pom.some(n => n > 0)) ringOtworz(m, 'zamroczony', 'o', 90); }
        return 0;
      }
      return r.pom.some(n => n > 0) ? 'CHRONI GO FEDERACJA!' : 1;
    } },
  { kind: 'lenin', haslo: 'WIECZNIE ŻYWY Z GRANITU', rada: ['CIOSY NIE RUSZĄ POMNIKA. SKRUSZ GO PIANĄ [I],', 'A UNIKI NAPEŁNIĄ BUTLĘ. BLOK NIE ZATRZYMA KAMIENIA.'], hp: 130, wstaje: [0.6], przerwa: 46,
    ataki: { lewa: ringAtak('GRANITOWA LEWA', 'L', 'P', 62, 18, 'k', { ciezki: true }), prawa: ringAtak('GRANITOWA PRAWA', 'P', 'L', 62, 18, 'k', { ciezki: true }), cokol: ringAtak('COKOŁEM!', 'G', 'U', 70, 22, 'g', { ciezki: true }),
      czapka: ringAtak('CZAPKĄ!', 'L', 'P', 42, 12, 'k'), kciuk: ringAtak('Z DRUGIEJ RĘKI!', 'P', 'L', 42, 12, 'k'), wiec: ringAtak('WSKAZUJE KIERUNEK', 'S', 'B', 48, 15, 'g'), uscisk: ringAtak('NACJONALIZACJA', 'N', 'B', 46, 15, 'g') },
    plan: (g, m) => ringLos(m.r.pomnik ? [['lewa'], ['prawa'], ['cokol'], ['lewa', 'cokol']] : [['czapka', 'kciuk'], ['kciuk', 'czapka', 'kciuk'], ['wiec'], ['uscisk'], ['czapka', 'wiec']]),
    start: r => { r.pomnik = 4; },
    wstal(g, m) { m.r.pomnik = 3; g.events.push({ type: 'crack', back: true, x: 240, y: 200 }); },
    psik(g, m) {
      const r = m.r; if (!r.pomnik) return false;
      if (--r.pomnik) g.events.push({ type: 'clank', text: 'POMNIK PĘKA!', x: 240, y: 190 });
      else { g.events.push({ type: 'crack', x: 240, y: 200 }); ringOtworz(m, 'zamroczony', 'o', 120); }
      return true;
    },
    przyjmij: (g, m) => m.r.pomnik ? 'TO POMNIK! UŻYJ PIANY!' : 1 },
  { kind: 'trocki', haslo: 'REWOLUCJA PERMANENTNA', rada: ['NIE PRZESTAJE ATAKOWAĆ. PRZERWIJ MU KONTRĄ:', 'UDERZ W BŁYSK. I NIE WIERZ, ŻE JUŻ LEŻY.'], hp: 120, wstaje: [0.7, 0.45], przerwa: 34,
    ataki: { lewa: ringAtak('ISKRA', 'L', 'P', 46, 11, 'k', { dlugo: 56 }), prawa: ringAtak('PŁOMIEŃ', 'P', 'L', 46, 11, 'k', { dlugo: 56 }), gora: ringAtak('POŻAR ŚWIATA', 'G', 'U', 52, 15, 'g', { dlugo: 58 }), glos: ringAtak('MEGAFON!', 'S', 'B', 50, 13, 'g', { dlugo: 58, piana: true }) },
    plan(g, m) { const ids = ['lewa', 'prawa', 'gora', 'glos'], n = 3 + m.r.upadki; return Array.from({ length: n }, () => ringLos(ids)); },
    wstal(g) { g.events.push({ type: 'tax', text: 'REWOLUCJA TRWA!', x: 240, y: 190 }); },
    szybciej: m => 1 - 0.06 * m.r.upadki },
  { kind: 'kollataj', haslo: 'KUŹNICA', rada: ['MA DWA STYLE. Z KSIĘGĄ MYLI ZWODAMI: CZEKAJ NA BŁYSK.', 'Z MŁOTEM JEST SZYBKI, A ROZŻARZONY GAŚ PIANĄ [I].'], hp: 170, wstaje: [0.6, 0.4], przerwa: 42,
    ataki: { ksiega: ringAtak('CIĘŻKI TOM', 'G', 'U', 56, 18, 'g'), wyklad: ringAtak('WYKŁAD', 'N', 'B', 54, 15, 'g'), zakladka: ringAtak('PRZYPIS Z LEWEJ', 'L', 'P', 50, 13, 'k'), zwod: ringAtak('ZWÓD...', 'G', '-', 34, 0, '', { zwod: true }), zwodL: ringAtak('ZWÓD...', 'L', '-', 30, 0, '', { zwod: true }),
      lewa: ringAtak('KUJ!', 'L', 'P', 42, 13, 'k'), prawa: ringAtak('PÓKI GORĄCE!', 'P', 'L', 42, 13, 'k'), kowadlo: ringAtak('KOWADŁO', 'G', 'U', 48, 17, 'k'), zar: ringAtak('ROZŻARZA MŁOT!', 'S', 'X', 84, 24, 'o', { piana: true, dlugo: 100 }),
      zmiana: ringAtak('ZMIANA STYLU!', 'N', '-', 40, 0, '', { zwod: true }) },
    plan(g, m) {
      const r = m.r;
      if (r.nr % 5 === 0) return ['zmiana'];
      return ringLos(r.styl ? [['lewa', 'prawa', 'lewa'], ['prawa', 'lewa'], ['kowadlo'], g.foam >= RING_PIANA ? ['zar'] : ['prawa'], ['lewa', 'kowadlo']] : [['zwod', 'ksiega'], ['zwodL', 'wyklad'], ['ksiega'], ['wyklad'], ['zakladka', 'ksiega'], ['zwod', 'zakladka']]);
    },
    start: r => { r.styl = 0; },
    udany(g, m, a) { if (a.id === 'zmiana') { m.r.styl = 1 - m.r.styl; g.events.push({ type: 'warp', text: m.r.styl ? 'STYL: MŁOT!' : 'STYL: KSIĘGA!', x: 240, y: 190 }); } } },
];
const RING_DEKRETY = { blok: 'ZAKAZ BLOKU!', uniki: 'ZAKAZ UNIKÓW!', g: 'ZAKAZ BICIA W GŁOWĘ!', k: 'ZAKAZ BICIA W KORPUS!' };

const ringPauza = (g, m) => m.r.def.przerwa * (0.7 + Math.random() * 0.6) * [1.3, 1, 0.85][g.diff];
const ringBlysk = g => RING_BLYSK + [6, 0, -2][g.diff];
function ringStan(r, stan) { r.stan = stan; r.t = 0; }
// Rywal odsłonięty: co można bić, jak długo i ile razy, zanim wróci za gardę.
function ringOtworz(m, stan, co, dlugo) { const r = m.r; ringStan(r, stan); r.co = co; r.dlugo = dlugo; r.razy = stan === 'zamroczony' ? 6 : 4; r.plan = []; }
function ringDalej(g, m) { ringStan(m.r, 'spokoj'); m.r.atak = null; m.r.przerwa = m.r.plan.length ? RING_CHWILA : ringPauza(g, m); }

function ringInit(g) {
  const def = RING_RYWALE[g.level], maxHp = Math.round(def.hp * TRUD[g.diff].hp);
  const r = { def, kind: def.kind, hp: maxHp, maxHp, stan: 'spokoj', t: 0, przerwa: 50, nr: 0, plan: [], atak: null, upadki: 0, blysk: 0, blyski: 0 };
  def.start?.(r);
  g.boss = r;
  g.ring = { faza: 'karta', t: 0, czas: RING_RUNDA, runda: 1, r, ja: { stan: 'stoi', t: 0, dir: 0, bufor: null, bicie: 0 }, oddech: 100, puenty: 0, upadki: 0, xByl: 0, pianaByla: true, klaszcze: 0 };
}

function ringOberwij(g, m, dmg) {
  const p = g.player;
  p.hp = Math.max(0, p.hp - suitTakes(g, dmg)); p.flash = 10; m.oddech = Math.max(0, m.oddech - 12);
  m.ja = { stan: 'trafiony', t: 0, dir: m.ja.dir, bufor: null, bicie: 0 };
  if (m.r.dekret) m.r.dekret.hp = Infinity; // po wstaniu życie rośnie, więc samo porównanie by nie wystarczyło
  g.events.push({ type: 'ouch' });
  if (p.hp > 0) return;
  ringStan(m.r, 'triumf'); m.r.plan = []; m.r.atak = null;
  if (++m.upadki > 2) { g.state = 'over'; g.events.push({ type: 'over' }); return; }
  m.faza = 'leze'; m.t = 0; m.wstaje = 0; g.events.push({ type: 'thud' });
}

// Obrażenia rywala po przejściu przez jego własną zasadę; false, gdy odbite.
function ringTraf(g, m, gdzie, dmg, laser) {
  const r = m.r, ile = r.def.przyjmij?.(g, m, gdzie, laser) ?? 1;
  if (typeof ile === 'string') { g.events.push({ type: 'clank', text: ile, x: 240, y: 190 }); return false; }
  r.blysk = 6; r.bity = gdzie; r.klepT = 12; g.events.push({ type: 'thump' }, { type: 'bosshit', x: 240, y: gdzie === 'g' ? 75 : 130 });
  if (!ile) return true;
  r.hp = Math.max(0, r.hp - dmg * ile); g.score += Math.round(dmg * ile) * 10;
  if (r.hp > 0) return true;
  ringStan(r, 'lezy'); r.plan = []; r.atak = null; r.dekret = null; r.duch = false; m.faza = 'lezy'; m.t = 0; m.klaszcze = 200;
  g.score += 500; g.events.push({ type: 'thud' });
  return true;
}

function ringUderz(g, m, gdzie) {
  const r = m.r, a = r.atak, ja = m.ja, spokojny = ja.bicie > RING_SPOKOJ;
  ja.bicie = 0;
  r.def.ruch?.(g, m, gdzie);
  if (m.faza !== 'walka' || m.ja !== ja) return;
  const pudlo = text => { m.oddech = Math.max(0, m.oddech - 12); ja.odbity = 14; g.events.push({ type: 'clank', text, x: 240, y: 190 }); };
  if (r.stan === 'otwarty' || r.stan === 'zamroczony') {
    if (r.co !== 'o' && r.co !== gdzie) return pudlo(r.co === 'g' ? 'ZASŁONIŁ KORPUS!' : 'ZASŁONIŁ GŁOWĘ!');
    if (!ringTraf(g, m, gdzie, RING_CIOS[gdzie].dmg)) return pudlo('GARDA!');
    ja.bicie = RING_SPOKOJ; // celne ciosy nie psują kontry
    if (r.stan !== 'lezy' && --r.razy <= 0) { r.plan = []; ringDalej(g, m); }
    return;
  }
  // kontra: w błysku, w odsłonięte miejsce i nie na oślep
  const odsl = a && (/[GLP]/i.test(a.poza) ? 'k' : 'g'), zostalo = a ? r.zap - r.t : 99;
  if (r.stan === 'zapowiedz' && !a.zwod && !r.duch && !r.pomnik && a.pom == null && spokojny && gdzie === odsl && zostalo <= ringBlysk(g)) {
    m.puenty = Math.min(3, m.puenty + 1); g.score += 200; g.events.push({ type: 'parry', text: 'KONTRA! +1 PUENTA', x: 240, y: 200 });
    r.def.zerwany?.(g, m, a); r.atak = null; ringOtworz(m, 'zamroczony', 'o', 90);
    ringTraf(g, m, gdzie, 6); return;
  }
  pudlo(r.duch ? 'PRZENIKA! CZEKAJ!' : r.pomnik ? 'TO POMNIK! UŻYJ PIANY!' : 'GARDA!');
}

function ringLaser(g, m) {
  const r = m.r; g.events.push({ type: 'laser' });
  const a = r.atak; if (a) r.def.zerwany?.(g, m, a);
  if (ringTraf(g, m, 'g', 26, true) && r.stan !== 'lezy' && r.stan !== 'zamroczony') { r.atak = null; ringOtworz(m, 'zamroczony', 'o', 60); }
}

function ringPsik(g, m) {
  const r = m.r;
  if (r.def.psik?.(g, m)) return;
  if (r.duch) { g.events.push({ type: 'clank', text: 'PRZENIKA! CZEKAJ!', x: 240, y: 190 }); return; }
  if (r.stan === 'zapowiedz' && r.atak.piana) { const a = r.atak; r.def.zerwany?.(g, m, a); r.atak = null; ringOtworz(m, 'zamroczony', 'o', a.dlugo); r.wPianie = 90; g.score += 100; g.events.push({ type: 'parry', text: 'PRZERWANE!', x: 240, y: 200 }); }
  else if (r.stan === 'zapowiedz' && r.atak.pom != null) { r.pom[r.atak.pom] = 1; r.def.przyjmij(g, m, 'k'); if (r.stan !== 'zamroczony') ringDalej(g, m); }
  else if (r.stan === 'spokoj') { r.przerwa += 80; r.wPianie = 80; } // oślepiony dłużej zbiera myśli
}

function ringCiosRywala(g, m) {
  const r = m.r, a = r.atak, ja = m.ja, unik = ja.stan === 'unik' && ja.t <= RING_UNIK.chroni * (m.zadyszka ? 0.4 : 1) ? (ja.dir > 0 ? 'P' : 'L') : '', blok = ja.stan === 'blok' && m.oddech > 0;
  if (a.zwod || !a.dmg) { r.def.udany?.(g, m, a); if (!a.zwod) ringStan(r, 'triumf'); else ringDalej(g, m); return; }
  const dobrze = a.odp === 'B' ? blok : a.odp === 'U' ? unik : a.odp === unik;
  ringStan(r, 'cios'); r.trafil = !dobrze; g.events.push({ type: 'whoosh' });
  if (dobrze) {
    if (unik) { m.oddech = Math.min(100, m.oddech + RING_UNIK.koszt + 10); g.foam = Math.min(100, g.foam + 14); } else m.oddech = Math.max(0, m.oddech - 6);
    g.score += 30; if (blok) g.events.push({ type: 'clank', text: 'ZABLOKOWANE!', x: 240, y: 300 });
  } else if (blok) { // gaśnica łagodzi każdy cios, ale kosztuje oddech i nic nie otwiera
    m.oddech = Math.max(0, m.oddech - 22); const p = g.player, d = suitTakes(g, a.dmg * (a.ciezki ? 0.8 : 0.45));
    if (p.hp - d <= 0) return ringOberwij(g, m, a.dmg);
    p.hp -= d; p.flash = 6; g.events.push({ type: 'thump' });
  } else {
    if (a.kradnie) { r.hp = Math.min(r.maxHp, r.hp + a.kradnie); g.events.push({ type: 'tax', text: 'WARTOŚĆ DODATKOWA!', x: 240, y: 190 }); }
    const d = a.dmg * (1 + 0.06 * (r.tezy || 0)); r.plan = []; ringOberwij(g, m, d);
  }
}

function ringRywalKrok(g, m) {
  const r = m.r; r.t++; r.klepT = Math.max(0, (r.klepT || 0) - 1); r.wPianie = Math.max(0, (r.wPianie || 0) - 1);
  r.def.krok?.(g, m);
  if (r.stan === 'spokoj' && r.t >= r.przerwa) {
    if (!r.plan.length) { r.nr++; r.plan = ringSeria(m, ...r.def.plan(g, m)); }
    r.atak = r.plan.shift(); r.zap = Math.round(Math.max(ringBlysk(g) + 4, r.atak.zap * (r.def.szybciej?.(m) ?? 1) * [1.15, 1, 0.94][g.diff])); ringStan(r, 'zapowiedz');
  } else if (r.stan === 'zapowiedz') {
    if (!r.atak.zwod && r.zap - r.t === ringBlysk(g)) g.events.push({ type: 'tick' });
    if (r.atak.id === 'teza' && r.t % 32 === 20) g.events.push({ type: 'thump' });
    if (r.t >= r.zap) ringCiosRywala(g, m);
  } else if (r.stan === 'cios' && r.t > 16) {
    const a = r.atak;
    if (r.trafil || a.dalej) { const plan = r.plan; ringDalej(g, m); r.plan = plan; } else ringOtworz(m, 'otwarty', a.otw, a.dlugo);
  } else if ((r.stan === 'otwarty' || r.stan === 'zamroczony') && r.t > r.dlugo * [1.2, 1, 0.9][g.diff]) ringDalej(g, m);
  else if (r.stan === 'triumf' && r.t > 50) ringDalej(g, m);
}

// Ruchy gracza: wciśnięcie czeka do 9 klatek w buforze, żeby unik tuż po ciosie nie ginął.
function ringGracz(g, m, inp) {
  const ja = m.ja, unik = inp.x && inp.x !== m.xByl ? inp.x : 0;
  ja.t++; ja.bicie++; ja.odbity = Math.max(0, (ja.odbity || 0) - 1);
  const co = unik ? { co: 'unik', dir: unik } : inp.foam && !m.pianaByla ? { co: 'piana' } : inp.laser ? { co: 'laser' } : inp.hit ? { co: 'cios', g: inp.y < 0 } : null;
  if (co) ja.bufor = { ...co, t: 9 }; else if (ja.bufor && --ja.bufor.t <= 0) ja.bufor = null;
  if (ja.stan === 'cios') { const c = RING_CIOS[ja.gdzie]; if (ja.t === c.trafia) { ringUderz(g, m, ja.gdzie); if (m.ja !== ja) return; } if (ja.t >= c.czas + ja.odbity) ja.stan = 'stoi'; }
  else if (ja.stan === 'unik' && ja.t >= RING_UNIK.czas) ja.stan = 'stoi';
  else if (ja.stan === 'laser') { if (ja.t === 14) ringLaser(g, m); if (ja.t > 30) ja.stan = 'stoi'; }
  else if (ja.stan === 'piana') { g.events.push({ type: 'spritz' }); if (ja.t === 9) ringPsik(g, m); if (ja.t > 26) ja.stan = 'stoi'; }
  else if (ja.stan === 'trafiony' && ja.t > 26) ja.stan = 'stoi';
  if (ja.stan !== 'stoi' && ja.stan !== 'blok') return;
  const b = ja.bufor; m.oddech = Math.min(100, m.oddech + (ja.stan === 'blok' ? 0.03 : 0.11));
  if (m.zadyszka && m.oddech >= 35) m.zadyszka = false; else if (m.oddech <= 0 && !m.zadyszka) { m.zadyszka = true; g.events.push({ type: 'empty' }); }
  if (!b) { const stan = inp.y > 0 ? 'blok' : 'stoi'; if (stan !== ja.stan) { ja.stan = stan; ja.t = 0; if (stan === 'blok') m.r.def.ruch?.(g, m, 'blok'); } return; }
  ja.bufor = null;
  if (b.co === 'unik') { Object.assign(ja, { stan: 'unik', t: 0, dir: b.dir }); m.oddech = Math.max(0, m.oddech - RING_UNIK.koszt); // pusty unik męczy, celny oddaje z nawiązką
    g.events.push({ type: 'whoosh' }); m.r.def.ruch?.(g, m, 'uniki'); }
  else if (b.co === 'cios') { if (m.zadyszka) { g.events.push({ type: 'empty' }); return; } Object.assign(ja, { stan: 'cios', t: 0, gdzie: b.g ? 'g' : 'k', reka: !ja.reka }); }
  else if (b.co === 'laser') { if (!m.puenty) { g.events.push({ type: 'empty' }); return; } m.puenty--; Object.assign(ja, { stan: 'laser', t: 0 }); }
  else { if (g.foam < RING_PIANA) { g.events.push({ type: 'empty' }); return; } g.foam -= RING_PIANA; Object.assign(ja, { stan: 'piana', t: 0 }); }
}

// Ile sił zostało, licząc przyszłe powstania: o tym orzekają sędziowie po trzech rundach.
const ringZostalo = (g, m) => { const r = m.r, w = r.def.wstaje, suma = a => a.reduce((s, n) => s + n, 0); return { on: (r.hp / r.maxHp + suma(w.slice(r.upadki))) / (1 + suma(w)), ja: (g.player.hp / g.player.maxHp + 0.5 * (2 - m.upadki)) / 2 }; };
const RING_LICZ = 40; // klatek na jedno „raz, dwa, trzy”
function ringKrok(g, inp) {
  const m = g.ring, r = m.r, p = g.player; m.t++; p.flash = Math.max(0, p.flash - 1); m.klaszcze = Math.max(0, m.klaszcze - 1); r.blysk = Math.max(0, r.blysk - 1);
  const wcisk = inp.hit || inp.laser || inp.jump;
  if (m.faza === 'karta') { if (m.t > RING_KARTA || (m.t > 25 && wcisk)) { m.faza = 'wejscie'; m.t = 0; g.events.push({ type: 'boss', kind: r.kind }); } }
  else if (m.faza === 'wejscie') { if (m.t > RING_WEJSCIE) { m.faza = 'walka'; m.t = 0; g.events.push({ type: 'coin' }); } }
  else if (m.faza === 'walka') {
    g.foam = Math.min(100, g.foam + 0.07);
    ringGracz(g, m, inp);
    if (m.faza === 'walka') ringRywalKrok(g, m);
    if (m.faza === 'walka' && g.state === 'play' && --m.czas <= 0) {
      m.faza = 'przerwa'; m.t = 0; g.events.push({ type: 'coin' });
      if (m.runda >= RING_RUND) { m.werdykt = ringZostalo(g, m).ja > ringZostalo(g, m).on ? 'WYGRYWA BRAUN!' : 'PRZEWAGA RYWALA'; m.klaszcze = 200; }
    }
  } else if (m.faza === 'przerwa') {
    if (m.werdykt && m.t > 150) { if (m.werdykt === 'WYGRYWA BRAUN!') clearLevel(g); else { g.state = 'over'; g.events.push({ type: 'over' }); } }
    else if (!m.werdykt && (m.t > 240 || (m.t > 40 && wcisk))) {
      m.runda++; m.czas = RING_RUNDA; m.oddech = g.foam = 100; p.hp = Math.min(p.maxHp, p.hp + 20); m.faza = 'walka'; m.t = 0; m.ja = { stan: 'stoi', t: 0, dir: 0, bufor: null, bicie: 0 }; r.plan = []; ringDalej(g, m); g.events.push({ type: 'coin' });
    }
  } else if (m.faza === 'lezy') { // liczenie rywala
    r.t++; const wstaje = r.def.wstaje[r.upadki], licz = m.t / RING_LICZ;
    if (m.t % RING_LICZ === 0) g.events.push({ type: 'tick' });
    if (wstaje && licz >= (r.kind === 'trocki' ? 9.6 : 6)) { r.upadki++; r.hp = Math.round(r.maxHp * wstaje); r.def.wstal?.(g, m); ringDalej(g, m); r.przerwa = 70; m.faza = 'walka'; m.t = 0; }
    else if (!wstaje && licz >= 10) { g.score += 2000; g.events.push({ type: 'boost', text: 'ARGUMENT TRAFIONY!', x: 240, y: 230 }); clearLevel(g); }
  } else if (m.faza === 'leze') { // wstawanie: szybkie naciskanie
    if (wcisk) { m.wstaje++; g.events.push({ type: 'tick' }); }
    if (m.wstaje >= RING_WSTAJE[g.diff][m.upadki - 1]) { p.hp = p.maxHp * 0.55; m.oddech = 100; m.zadyszka = false; m.ja = { stan: 'stoi', t: 0, dir: 0, bufor: null, bicie: 0 }; r.plan = []; ringDalej(g, m); r.przerwa = 80; m.faza = 'walka'; m.t = 0; }
    else if (m.t >= RING_LICZ * 10) { g.state = 'over'; g.events.push({ type: 'over' }); }
  }
  m.xByl = inp.x; m.pianaByla = !!inp.foam;
}

// --- rysowanie: duzi rywale składani z kończyn jak reszta postaci, ale przodem i w swojej skali ---
const RING_RW = 360, RING_RH = 300, RING_RX = 180, RING_RY = 250; // klatka rywala i punkt między stopami
// Ręce: [łokieć na zewnątrz, w dół, dłoń na zewnątrz, w dół, wielkość pięści] od barku; lean: tułów w bok, dol: przysiad, h: przesunięcie głowy, kat: jej przechył.
const RING_GARDA = [14, 22, 0, 12, 1];
const RING_POZY = {
  spokoj0: { mina: 'n' }, spokoj1: { mina: 'n', dol: 2, L: [15, 22, 1, 15, 1], P: [15, 22, 1, 15, 1] },
  zapL: { mina: 'z', lean: -12, h: [6, 2], kat: 0.1, L: [25, -4, 30, -38, 1.35] },
  zapP: { mina: 'z', lean: 12, h: [-6, 2], kat: -0.1, P: [25, -4, 30, -38, 1.35] },
  zapG: { mina: 'c', dol: -5, L: [24, -22, 16, -62, 1.4], P: [24, -22, 16, -62, 1.4] },
  zapN: { mina: 'z', dol: 12, h: [0, 4], L: [27, -3, 54, -16, 1.35], P: [27, -3, 54, -16, 1.35] },
  zapS: { mina: 'c', dol: 2, lean: -3, L: [20, 20, 14, -12, 1.1], P: [24, 2, 30, -30, 1.1] },
  ciosL: { mina: 'c', lean: 14, dol: 12, h: [2, 8], L: [4, 22, -34, 54, 2.1] },
  ciosP: { mina: 'c', lean: -14, dol: 12, h: [-2, 8], P: [4, 22, -34, 54, 2.1] },
  ciosG: { mina: 'c', dol: 16, h: [0, 12], L: [12, 22, -16, 54, 1.9], P: [12, 22, -16, 54, 1.9] },
  ciosN: { mina: 'c', dol: 18, h: [0, 10], L: [27, 22, -8, 50, 1.9], P: [27, 22, -8, 50, 1.9] },
  ciosS: { mina: 'c', dol: 12, h: [0, 8], L: [14, 14, -12, 10, 1.2], P: [12, 20, -20, 46, 1.9] },
  otwg: { mina: 'o', dol: 14, h: [0, 14], L: [14, 26, 16, 52, 1.1], P: [14, 26, 16, 52, 1.1] },
  otwk: { mina: 'o', dol: -3, h: [0, -3], kat: 0.08, L: [25, -12, 38, -38, 1.1], P: [25, -12, 38, -38, 1.1] },
  trafg: { mina: 't', lean: 8, h: [13, -2], kat: 0.35, L: [18, 18, 28, 36, 1], P: [20, 8, 34, 20, 1] },
  trafk: { mina: 't', dol: 17, h: [0, 12], L: [17, 20, -14, 34, 1], P: [17, 20, -14, 34, 1] },
  zamr0: { mina: 'd', lean: -7, dol: 6, h: [-5, 5], kat: -0.18, L: [15, 24, 20, 50, 1], P: [17, 22, 26, 46, 1] },
  zamr1: { mina: 'd', lean: 7, dol: 6, h: [5, 5], kat: 0.18, L: [17, 22, 26, 46, 1], P: [15, 24, 20, 50, 1] },
  triumf: { mina: 'u', dol: -3, L: [20, -20, 12, -50, 1.2], P: [21, 18, 4, 38, 1] },
  lezy: { mina: 'd', dol: 46, siedzi: true, h: [4, 2], kat: 0.14, L: [12, 24, 2, 42, 1], P: [12, 24, 2, 42, 1] },
};
const RING_WYGLAD = {
  bismarck: { bark: 35, pas: 31, coat: '#2c3c68', coat2: '#5470a8', ciemny: '#1a2444', pants: '#23283a', pants2: '#444c66', shoe: '#14121a', skin: '#e4a882', cien: '#b8745a', dlon: '#f4f0e4' },
  marks: { bark: 33, pas: 31, coat: '#3a3a44', coat2: '#666674', ciemny: '#24242c', pants: '#2c2c34', pants2: '#4c4c56', shoe: '#14121a', skin: '#d89c78', cien: '#a86c50' },
  luter: { bark: 33, pas: 33, coat: '#2c2a34', coat2: '#565264', ciemny: '#1a1820', pants: '#1c1a20', pants2: '#38343e', shoe: '#14121a', skin: '#e8ac88', cien: '#b87858', toga: true },
  robespierre: { bark: 26, pas: 20, coat: '#4c7c5c', coat2: '#98ccA4', ciemny: '#2e5440', pants: '#d8ccb0', pants2: '#f4ecd8', shoe: '#14121a', skin: '#ecc4a8', cien: '#c08c74', ponczochy: true },
  spinelli: { bark: 31, pas: 27, coat: '#24489c', coat2: '#5c84dc', ciemny: '#182f6c', pants: '#1c2c5c', pants2: '#34488c', shoe: '#14121a', skin: '#e4b08c', cien: '#b47c5c' },
  lenin: { bark: 30, pas: 28, coat: '#4c4034', coat2: '#7c6854', ciemny: '#2e2620', pants: '#342e28', pants2: '#544a40', shoe: '#14121a', skin: '#e0a884', cien: '#b07454' },
  trocki: { bark: 28, pas: 23, coat: '#5c3820', coat2: '#a06c44', ciemny: '#382012', pants: '#3c4030', pants2: '#5c6048', shoe: '#14121a', skin: '#e0a884', cien: '#b07454' },
  kollataj: { bark: 36, pas: 33, coat: '#5a2c6a', coat2: '#a070b4', ciemny: '#381a44', pants: '#26263a', pants2: '#44445c', shoe: '#14121a', skin: '#e6b08a', cien: '#b47c5c' },
};
const RING_GRANIT = { coat: '#84848c', coat2: '#b0b0b8', ciemny: '#62626a', pants: '#74747c', pants2: '#94949c', shoe: '#5c5c64', skin: '#a4a4ac', cien: '#74747c', dlon: '#9a9aa2' };
const RING_KUZNIA = { coat: '#24408c', coat2: '#5878c8', ciemny: '#182a5c', dlon: '#6c4424' };

// Miny: n spokój, z złość, c krzyk, o zaskoczenie, t trafiony, d zamroczony, u zadowolony.
function ringOczy(r, mina, brew, y = -31, skos = 1) {
  for (const s of [-1, 1]) {
    const x = s * 10, R = (dx, dy, w, h, col) => r(s > 0 ? x + dx : x - dx - w, y + dy, w, h, col);
    if (mina === 't') { R(-4, 0, 3, 2, '#2a1814'); R(-2, 2, 4, 2, '#2a1814'); R(1, 4, 3, 2, '#2a1814'); R(-2, 4, 3, 2, '#2a1814'); R(-4, 6, 3, 2, '#2a1814'); R(-5, -5, 11, 3, brew); continue; }
    if (mina === 'd') { R(-6, -2, 12, 11, '#fff'); R(-4, 0, 8, 1, '#4050a0'); R(3, 0, 1, 7, '#4050a0'); R(-4, 6, 8, 1, '#4050a0'); R(-4, 2, 1, 5, '#4050a0'); R(-2, 2, 4, 1, '#4050a0'); R(0, 2, 1, 3, '#4050a0'); R(-6, -7, 11, 3, brew); continue; }
    if (mina === 'o') { R(-6, -4, 12, 13, '#fff'); R(-1, 1, 3, 4, '#14121a'); R(-6, -11, 12, 3, brew); continue; }
    if (mina === 'u') { R(-5, 1, 10, 4, '#fff'); R(-1, 1, 4, 4, '#14121a'); R(-6, -1, 12, 3, '#00000040'); R(-6, -6, 12, 3, brew); continue; }
    R(-5, 0, 10, mina === 'c' ? 8 : 6, '#fff'); R(-3, 1, 4, 5, '#14121a'); R(-2, 1, 1, 2, '#fff');
    if (mina === 'n') R(-6, -4, 13, 4, brew);
    else for (let i = 0; i < 4; i++) R(-7 + i * 4, (-1 - i * 1.6) * skos, 4, 4, brew); // gniew: brwi schodzą do nosa
  }
}
function ringUsta(r, mina, y = -12, w = 14) {
  const u = '#5c1a18';
  if (mina === 'c') { r(-w / 2, y - 3, w, 10, u); r(-w / 2 + 1, y - 3, w - 2, 3, '#fff'); r(-w / 4, y + 4, w / 2, 3, '#d05858'); }
  else if (mina === 'o') { r(-4, y - 2, 8, 8, u); r(-2, y + 3, 4, 3, '#d05858'); }
  else if (mina === 't') { r(-w / 2, y, 5, 3, u); r(-w / 2 + 4, y - 2, 5, 3, u); r(-w / 2 + 8, y, 6, 3, u); r(2, y + 2, 5, 5, '#d05858'); }
  else if (mina === 'd') { r(-5, y, 11, 3, u); r(0, y + 2, 6, 7, '#e07070'); r(2, y + 2, 1, 5, '#a84040'); }
  else if (mina === 'u') { r(-w / 2, y, w, 3, u); r(w / 2 - 1, y - 3, 3, 4, u); r(-w / 2 - 2, y - 3, 3, 4, u); }
  else r(-w / 2, y, w, mina === 'z' ? 4 : 2, u), mina === 'z' && r(-w / 2 + 2, y + 1, w - 4, 2, '#fff');
}
// Głowy: (0,0) to broda u nasady szyi.
const RING_GLOWY = {
  bismarck(c, r, kula, L, mina, v) {
    kula(0, -28, 25, 29, L.skin); kula(-19, -13, 9, 11, L.skin); kula(19, -13, 9, 11, L.skin); // obwisłe policzki
    r(-27, -34, 5, 12, L.cien); r(23, -34, 5, 12, L.cien); r(-14, -22, 9, 2, L.cien); r(6, -22, 9, 2, L.cien);
    kula(0, -3, 12, 6, L.skin); r(-9, 0, 18, 2, L.cien);
    if (v.goly) { kula(0, -50, 19, 9, '#f0bc98'); r(-9, -55, 10, 2, '#fff'); for (const x of [-4, 1, 5]) r(x, -64, 1, 7, '#c8c4bc'); } // pod hełmem trzy włosy
    ringOczy(r, mina, '#e8e4dc', -31);
    kula(0, -22, 6, 7, L.skin); r(-5, -19, 3, 3, L.cien); r(3, -19, 3, 3, L.cien); r(-2, -27, 3, 5, '#f8c8a8');
    if ('cdo'.includes(mina)) ringUsta(r, mina, -5, 14);
    const up = mina === 'c' ? -7 : mina === 't' || mina === 'd' ? 7 : 0; // wąsy pokazują nastrój
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) r(s > 0 ? i * 5 : -i * 5 - 6, -14 + Math.round(Math.sin(i / 6 * 2.4) * 6) + Math.round(up * i / 6), 6, i > 5 ? 5 : 9, i % 2 ? '#d4d0c8' : '#f0ece4');
    if (v.goly) return;
    kula(0, -52, 27, 18, '#1c1a24'); r(-27, -52, 54, 8, '#1c1a24'); r(-31, -47, 62, 5, '#e0b038'); r(-29, -43, 58, 2, '#8c6818');
    r(-3, -84, 6, 16, '#e0b038'); r(-1, -92, 3, 10, '#f8dc78'); r(-9, -70, 18, 4, '#e0b038'); kula(0, -56, 10, 9, '#e0b038'); kula(0, -56, 6, 5, '#f8dc78'); r(-2, -58, 4, 4, '#8c6818'); for (const [x, y] of [[0, -63], [0, -51], [-7, -57], [6, -57], [-5, -61], [4, -61], [-5, -53], [4, -53]]) r(x, y, 1, 2, '#8c6818');
    r(-20, -62, 5, 3, '#54505c'); r(-22, -58, 3, 6, '#54505c');
  },
  marks(c, r, kula, L, mina) {
    const s = '#b8b4ac', j = '#dcd8d0', t = '#8c8880';
    for (const [x, y, a, b] of [[-26, -36, 15, 20], [26, -36, 15, 20], [-17, -56, 16, 14], [17, -56, 16, 14], [0, -62, 17, 11], [-28, -18, 12, 14], [28, -18, 12, 14]]) kula(x, y, a, b, s); // grzywa
    for (const [x, y] of [[-32, -44], [-22, -62], [14, -66], [30, -46], [-34, -22], [33, -24]]) kula(x, y, 5, 4, j);
    kula(0, -32, 21, 23, L.skin); r(-15, -48, 30, 2, L.cien); r(-11, -52, 22, 1, L.cien);
    for (const [x, y, a, b] of [[-18, -6, 14, 15], [18, -6, 14, 15], [0, 2, 24, 21], [-10, 14, 13, 12], [10, 14, 13, 12], [0, 22, 10, 9]]) kula(x, y, a, b, s); // broda na pół piersi
    for (const [x, y, h] of [[-20, -4, 12], [-11, 4, 16], [-3, 10, 16], [6, 6, 17], [15, 0, 14], [-15, 16, 8], [12, 18, 8]]) { r(x, y, 2, h, j); r(x + 3, y + 3, 2, h - 4, t); }
    ringOczy(r, mina, '#4c4844', -31, 1.1); kula(0, -21, 6, 6, L.skin); r(-5, -18, 10, 2, L.cien);
    kula(-8, -13, 10, 5, '#54504c'); kula(8, -13, 10, 5, '#54504c'); ringUsta(r, mina, -8, 14); // ciemny wąs nad siwą brodą
    if (!'td'.includes(mina)) { c.strokeStyle = '#e8c050'; c.lineWidth = 2; c.beginPath(); c.arc(11, -28, 9, 0, 7); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(19, -24); c.lineTo(26, 8); c.stroke(); }
  },
  luter(c, r, kula, L, mina) {
    const w = '#5c3c24', w2 = '#7c5638';
    for (const s of [-1, 1]) { kula(s * 24, -34, 9, 13, w); kula(s * 26, -22, 8, 8, w2); kula(s * 22, -42, 7, 7, w2); }
    kula(0, -28, 24, 27, L.skin); kula(-15, -14, 11, 11, L.skin); kula(15, -14, 11, 11, L.skin); kula(0, -4, 13, 7, L.skin); r(-10, 1, 20, 2, L.cien); r(-8, -4, 16, 1, L.cien); // pucołowaty, drugi podbródek
    kula(-16, -18, 5, 4, '#ec8c78'); kula(16, -18, 5, 4, '#ec8c78');
    for (const [x, y] of [[-14, -8], [-9, -4], [-4, -6], [5, -5], [10, -8], [14, -6], [0, -3]]) r(x, y, 1, 2, '#a07058');
    ringOczy(r, mina, '#3c2414', -31); kula(0, -22, 7, 7, L.skin); r(-5, -18, 3, 2, L.cien); r(3, -18, 3, 2, L.cien); r(-2, -27, 3, 4, '#fcd0b0');
    ringUsta(r, mina, -11, 15);
    for (let x = -14; x < 15; x += 6) kula(x, -44, 4, 4, w);
    kula(0, -55, 34, 12, '#1c1a24'); kula(-5, -62, 25, 10, '#1c1a24'); r(-28, -50, 56, 5, '#100e14'); r(-20, -66, 24, 2, '#54505c'); r(-27, -60, 5, 3, '#3c3844');
  },
  robespierre(c, r, kula, L, mina) {
    const p = '#f0ece0', c2 = '#b8b4a8';
    kula(0, -48, 25, 22, p); kula(0, -62, 17, 11, p); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { kula(s * 26, -36 + i * 10, 9, 5, c2); kula(s * 26, -37 + i * 10, 8, 4, p); r(s * 26 - 2, -38 + i * 10, 4, 2, c2); } // trzy rulony
    kula(0, -28, 18, 25, L.skin); r(-9, -6, 18, 5, L.skin); r(-5, -3, 10, 2, L.cien); r(-15, -22, 3, 8, L.cien); r(13, -22, 3, 8, L.cien); // wąska twarz, zapadłe policzki
    for (const x of [-16, -8, 0, 8]) { r(x, -66, 2, 14, c2); } r(-17, -52, 34, 4, p); r(-14, -49, 28, 1, c2);
    ringOczy((x, y, w, h, col) => r(x * 0.85, y, w * 0.85, h, col), mina, '#8c8478', -30);
    r(-2, -28, 5, 12, L.skin); r(3, -27, 1, 10, L.cien); r(-3, -17, 7, 2, L.cien); r(6, -12, 2, 2, '#5c3c30');
    ringUsta(r, mina, -10, 8);
    for (const s of [-1, 1]) { r(s * 9 - 6, -46, 12, 8, '#3c5c3c'); r(s * 9 - 5, -45, 10, 6, '#90d0a0'); r(s * 9 - 4, -44, 3, 2, '#fff'); } r(-3, -43, 6, 2, '#3c5c3c'); // zielone okulary na czole
  },
  spinelli(c, r, kula, L, mina) {
    const s = '#d8d4cc', j = '#fff', t = '#a8a49c';
    kula(0, -50, 24, 16, s); kula(-20, -42, 9, 14, s); kula(20, -42, 9, 14, s); kula(6, -62, 18, 7, s);
    kula(0, -29, 21, 25, L.skin); r(-24, -32, 4, 10, L.skin); r(21, -32, 4, 10, L.skin); r(-15, -47, 30, 1, L.cien); r(-12, -44, 24, 1, L.cien);
    for (let i = 0; i < 6; i++) r(-18 + i * 7, -64 + Math.abs(i - 3), 4, 9, i % 2 ? j : t); // zaczesane do tyłu
    kula(-14, -10, 10, 12, s); kula(14, -10, 10, 12, s); kula(0, -3, 17, 12, s); kula(0, 5, 9, 7, s); for (const x of [-15, -8, -1, 6, 13]) { r(x, -3, 2, 9, j); r(x + 3, -1, 1, 7, t); }
    ringOczy(r, mina, '#8c8880', -30); kula(0, -21, 5, 7, L.skin); r(-4, -17, 9, 2, L.cien);
    kula(-7, -13, 8, 4, j); kula(7, -13, 8, 4, j); ringUsta(r, mina, -9, 12);
    if (!'td'.includes(mina)) for (const k of [-1, 1]) { c.strokeStyle = '#26242c'; c.lineWidth = 2; c.strokeRect(k * 10 - 8, -35, 16, 13); r(k > 0 ? 18 : -22, -31, 5, 2, '#26242c'); }
  },
  lenin(c, r, kula, L, mina, v) {
    const b = v.kamien ? '#7c7c84' : '#a8602c', b2 = v.kamien ? '#94949c' : '#cc8444', bl = v.kamien ? '#c4c4cc' : '#fcd4b4';
    kula(0, -40, 26, 25, L.skin); kula(0, -22, 21, 21, L.skin); // czaszka jak kopuła
    r(-28, -32, 6, 11, L.skin); r(22, -32, 6, 11, L.skin); r(-26, -29, 2, 6, L.cien); r(25, -29, 2, 6, L.cien);
    kula(-9, -56, 8, 4, bl); r(-20, -51, 4, 6, bl); r(-25, -41, 4, 11, b); r(21, -41, 4, 11, b);
    r(-13, -41, 26, 1, L.cien); r(-10, -44, 20, 1, L.cien);
    ringOczy(r, mina, b, -30); if ('nzc'.includes(mina)) for (const s of [-1, 1]) r(s * 10 - 6, -25, 12, 2, L.skin); // zmrużone
    r(-3, -25, 6, 7, L.skin); r(-5, -19, 10, 2, L.cien); r(-2, -25, 2, 4, bl);
    kula(-6, -14, 8, 4, b); kula(6, -14, 8, 4, b); ringUsta(r, mina, -10, 12); kula(0, 0, 10, 8, b); kula(0, 7, 5, 6, b); r(-6, -1, 2, 7, b2); r(0, 1, 2, 10, b2); r(5, -1, 2, 6, b2);
    if (v.kamien) { // gołąb siada na każdym pomniku
      kula(3, -72, 10, 6, '#d8dce8'); kula(-6, -78, 5, 5, '#d8dce8'); r(-14, -78, 4, 2, '#f0a030'); r(-8, -80, 2, 2, '#111'); r(11, -73, 9, 4, '#98a0b4'); r(0, -74, 9, 4, '#98a0b4'); r(0, -67, 1, 4, '#f07040'); r(5, -67, 1, 4, '#f07040'); r(-14, -62, 4, 9, '#f4f4f4'); r(-13, -54, 2, 4, '#f4f4f4');
    }
  },
  trocki(c, r, kula, L, mina) {
    const w = '#30241e', w2 = '#5c4638';
    for (const [x, y, a, b] of [[0, -62, 25, 18], [-20, -54, 15, 16], [20, -54, 15, 16], [-14, -74, 12, 11], [12, -76, 13, 11], [0, -80, 9, 8], [-30, -62, 8, 8], [31, -60, 8, 8]]) kula(x, y, a, b, w); // płomień z włosów
    for (const [x, y, a] of [[-24, -70, -0.6], [-10, -82, -0.2], [6, -84, 0.2], [22, -74, 0.6], [-32, -58, -1], [33, -56, 1]]) { c.save(); c.translate(x, y); c.rotate(a); r(-2, -8, 4, 14, w); r(-1, -4, 1, 10, w2); c.restore(); }
    kula(0, -28, 19, 24, L.skin); r(-22, -30, 4, 9, L.skin); r(18, -30, 4, 9, L.skin); r(-13, -45, 26, 1, L.cien);
    for (const x of [-15, -7, 1, 9]) r(x, -56, 5, 10, w);
    ringOczy(r, mina, w, -30);
    r(-2, -25, 5, 8, L.skin); r(-4, -18, 9, 2, L.cien); kula(-6, -13, 7, 3, w); kula(6, -13, 7, 3, w); ringUsta(r, mina, -9, 10);
    c.fillStyle = w; c.beginPath(); c.moveTo(-9, -4); c.lineTo(10, -4); c.lineTo(1, 15); c.fill(); r(-2, -2, 2, 9, w2);
    for (const s of [-1, 1]) { c.strokeStyle = '#e8ecf4'; c.lineWidth = 2; c.beginPath(); c.arc(s * 10 + (mina === 't' ? 4 : 0), -27 + (mina === 't' ? s * 3 : 0), 8.5, 0, 7); c.stroke(); } r(-2, -29, 4, 2, '#e8ecf4');
  },
  kollataj(c, r, kula, L, mina, v) {
    const p = '#f0ece0', c2 = '#b4b0a4';
    kula(0, -46, 27, 20, p); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { kula(s * 28, -42 + i * 11, 11, 6, c2); kula(s * 28, -43 + i * 11, 10, 5, p); } r(s * 28 - 5, -26, 10, 1, c2); }
    kula(0, -27, 22, 26, L.skin); kula(-12, -11, 11, 10, L.skin); kula(12, -11, 11, 10, L.skin); kula(0, -4, 12, 7, L.skin); r(-8, 1, 16, 2, L.cien); r(-17, -18, 2, 6, L.cien); r(16, -18, 2, 6, L.cien);
    for (let x = -18; x < 18; x += 7) { kula(x + 3, -48, 5, 5, c2); kula(x + 3, -49, 4, 4, p); }
    ringOczy(r, mina, '#4c4038', -31, 1.1);
    c.fillStyle = L.skin; c.beginPath(); c.moveTo(-3, -30); c.lineTo(4, -30); c.lineTo(8, -16); c.lineTo(-6, -16); c.fill(); r(5, -24, 2, 7, L.cien); r(-5, -16, 12, 2, L.cien); // wydatny nos
    ringUsta(r, mina, -10, 14);
    c.fillStyle = '#d02838'; c.beginPath(); c.moveTo(-27, -54); c.quadraticCurveTo(-24, -84, 6, -84); c.quadraticCurveTo(34, -86, 36, -64); c.quadraticCurveTo(28, -70, 25, -54); c.fill(); // czapka kuźnicy
    r(-28, -57, 55, 6, '#8c1020'); kula(33, -64, 5, 5, '#f2c230'); r(-14, -76, 10, 3, '#f06870'); kula(-15, -63, 7, 7, '#fff'); kula(-15, -63, 5, 5, '#d02838'); kula(-15, -63, 2, 2, '#fff');
    if (v.styl) { r(8, -22, 9, 3, '#4c3c34'); r(-16, -12, 7, 2, '#4c3c34'); r(-4, -38, 7, 2, '#4c3c34'); } // sadza
  },
};
// Tułowie: at(u, v) to punkt na torsie, u -1..1 w poprzek, v 0 pas, 1 barki.
const RING_TORSY = {
  bismarck(c, r, kula, at, linia) {
    for (const u of [-0.3, 0.3]) for (let i = 0; i < 4; i++) { const [x, y] = at(u, 0.08 + i * 0.22); kula(x, y, 3, 3, '#f0c850'); r(x - 1, y - 2, 1, 1, '#fff'); }
    linia([at(-0.9, 0.9), at(0.85, 0.05)], 8, '#e8e4dc'); linia([at(-0.9, 0.9), at(0.85, 0.05)], 3, '#1c1a24');
    for (const s of [-1, 1]) { const [x, y] = at(s * 1.05, 1); kula(x, y + 3, 12, 5, '#e0b038'); for (let i = -2; i < 3; i++) r(x + i * 5 - 1, y + 6, 2, 6, '#f8dc78'); }
    const [x, y] = at(0, 0.97); r(x - 12, y - 4, 24, 7, '#a82030'); r(x - 12, y - 4, 24, 2, '#e0b038'); const [a, b] = at(-0.55, 0.45); r(a - 4, b - 6, 8, 5, '#a82030'); kula(a, b + 2, 5, 5, '#f8dc78');
  },
  marks(c, r, kula, at, linia, poly, L) { poly([at(-0.35, 1), at(0.35, 1), at(0.2, 0), at(-0.2, 0)], '#eceaf2'); poly([at(-0.12, 0.8), at(0.12, 0.8), at(0.1, 0.1), at(0, 0), at(-0.1, 0.1)], '#c81c24'); linia([at(-0.4, 1), at(-0.25, 0)], 4, L.coat2); linia([at(0.4, 1), at(0.25, 0)], 4, L.coat2); linia([at(0.25, 0.3), at(0.7, 0.2)], 2, '#e8c050'); },
  luter(c, r, kula, at, linia, poly, L) { linia([at(-0.3, 0.95), at(-0.25, 0)], 3, L.coat2); linia([at(0.3, 0.95), at(0.25, 0)], 3, L.coat2); const [x, y] = at(0, 0.95); kula(x, y, 17, 7, '#f4f0ec'); r(x - 1, y, 2, 7, '#b8b4b0'); const [a, b] = at(0.15, 0.05); linia([at(-0.95, 0.05), at(0.95, 0.05)], 6, '#7c5430'); for (const [d, k] of [[-14, 0], [0, 3]]) { r(a + d, b - 1 + k, 13, 19, '#111'); r(a + d + 1, b + k, 11, 17, '#f4ecd0'); for (let i = 0; i < 4; i++) r(a + d + 3, b + 3 + k + i * 3, 7, 1, '#706850'); } },
  robespierre(c, r, kula, at, linia, poly, L) {
    for (const u of [-0.8, -0.5, 0.5, 0.8]) linia([at(u, 0.95), at(u * 0.95, -0.25)], 2, L.coat2);
    poly([at(-0.3, 1), at(0.3, 1), at(0.35, 0), at(-0.35, 0)], '#f0d8c0'); for (let i = 0; i < 4; i++) { const [x, y] = at(0, 0.1 + i * 0.17); r(x - 1, y, 3, 3, '#c89c30'); }
    linia([at(-0.95, 0.08), at(0.95, 0.08)], 12, '#f4f0ec'); linia([at(-0.95, 0.15), at(0.95, 0.15)], 4, '#2c50b0'); linia([at(-0.95, 0), at(0.95, 0)], 4, '#d02838');
    const [x, y] = at(0, 0.9); for (const [d, e, a] of [[0, 0, 13], [-2, 7, 11], [2, 13, 9], [0, 19, 6]]) { kula(x + d, y + e, a, 5, '#c8c4bc'); kula(x + d, y + e - 1, a - 1, 4, '#fff'); } // żabot
  },
  spinelli(c, r, kula, at, linia, poly, L) {
    poly([at(-0.35, 1), at(0.35, 1), at(0, 0.1)], '#eceaf2'); poly([at(-0.1, 0.9), at(0.1, 0.9), at(0.12, 0.3), at(0, 0.12), at(-0.12, 0.3)], '#f4c820'); linia([at(-0.4, 1), at(0, 0.08), at(0.4, 1)], 4, L.coat2); linia([at(0, 0.05), at(0, -0.25)], 2, L.ciemny);
    const [x, y] = at(0.62, 0.55); for (let i = 0; i < 8; i++) r(x + Math.cos(i * 0.785) * 7 - 1, y + Math.sin(i * 0.785) * 7 - 1, 3, 3, '#ffd830');
  },
  lenin(c, r, kula, at, linia, poly, L, v) {
    poly([at(-0.4, 1), at(0.4, 1), at(0.25, -0.05), at(-0.25, -0.05)], v.kamien ? '#94949c' : '#6c5c4c'); poly([at(-0.25, 1), at(0.25, 1), at(0, 0.6)], v.kamien ? '#b4b4bc' : '#eceaf2'); poly([at(-0.1, 0.95), at(0.1, 0.95), at(0.06, 0.6), at(-0.06, 0.6)], v.kamien ? '#74747c' : '#4c5c8c');
    linia([at(-0.45, 1), at(-0.3, 0)], 5, L.coat2); linia([at(0.45, 1), at(0.3, 0)], 5, L.coat2); for (let i = 0; i < 3; i++) { const [x, y] = at(0, 0.1 + i * 0.17); r(x - 1, y, 3, 3, v.kamien ? '#5c5c64' : '#2c241c'); }
  },
  trocki(c, r, kula, at, linia, poly, L) {
    poly([at(-0.3, 1), at(0.3, 1), at(0, 0.6)], '#50543c'); linia([at(-0.35, 1), at(0.1, 0.55), at(0.05, -0.2)], 4, L.coat2); linia([at(0.4, 1), at(0.1, 0.55)], 4, L.coat2); for (let i = 0; i < 3; i++) { const [x, y] = at(-0.3, 0.12 + i * 0.2); r(x - 2, y, 4, 4, '#d8b060'); }
    linia([at(-0.95, 0.05), at(0.95, 0.05)], 7, '#26180e'); const [x, y] = at(0, 0.05); r(x - 5, y - 5, 11, 10, '#d8b060'); r(x - 2, y - 2, 5, 4, '#26180e'); linia([at(-0.7, 1), at(0.7, 0.1)], 4, '#26180e');
  },
  kollataj(c, r, kula, at, linia, poly, L, v) {
    poly([at(-0.35, 1), at(0.35, 1), at(0.3, 0), at(-0.3, 0)], '#f0e4c8'); linia([at(-0.4, 1), at(-0.3, -0.2)], 5, '#f2c230'); linia([at(0.4, 1), at(0.3, -0.2)], 5, '#f2c230'); const [x, y] = at(0, 0.9); kula(x, y + 2, 11, 6, '#fff'); kula(x, y + 9, 8, 5, '#e4e0d8');
    if (v.styl) { poly([at(-0.6, 0.7), at(0.6, 0.7), at(0.8, -0.55), at(-0.8, -0.55)], '#7c4c28'); linia([at(-0.6, 0.7), at(-0.35, 1)], 3, '#5c3418'); linia([at(0.6, 0.7), at(0.35, 1)], 3, '#5c3418'); linia([at(-0.6, 0.7), at(0.6, 0.7)], 3, '#a87040'); const [a, b] = at(0, 0.1); r(a - 9, b, 18, 9, '#5c3418'); } // fartuch kowala
    else { linia([at(-0.9, 0.95), at(0.85, -0.05)], 11, '#f0ece0'); linia([at(-0.9, 0.9), at(0.85, -0.1)], 5, '#d02838'); }
  },
};
// Co trzyma w dłoni z lewej (L) albo z prawej (P) strony ekranu; początek układu w dłoni, k skaluje cios w stronę gracza.
const RING_RZECZY = {
  marks: { P(r, kula) { r(-15, -32, 30, 36, '#111'); r(-13, -30, 26, 32, '#a81420'); r(-13, -30, 5, 32, '#6c0810'); r(11, -28, 3, 28, '#f0ece0'); r(-4, -24, 12, 3, '#f2c230'); r(-4, -18, 12, 2, '#f2c230'); kula(2, -8, 5, 5, '#f2c230'); } },
  luter: { P(r) { r(-3, -44, 6, 50, '#111'); r(-2, -44, 4, 50, '#b07c40'); r(-19, -58, 38, 19, '#111'); r(-17, -56, 34, 15, '#848c98'); r(-17, -56, 34, 4, '#c8d0dc'); r(11, -56, 6, 15, '#5c6470'); } },
  robespierre: { P(r, kula) { r(-12, -34, 24, 36, '#111'); r(-11, -33, 22, 33, '#f4ecd0'); r(-14, -36, 28, 6, '#c8b080'); r(-14, -1, 28, 6, '#c8b080'); for (let i = 0; i < 5; i++) r(-7, -26 + i * 4, 14 - i % 2 * 4, 1, '#706850'); kula(4, -5, 5, 5, '#c81c28'); r(-7, -28, 14, 2, '#c81c28'); } },
  spinelli: { P(r) { r(-13, -34, 26, 37, '#111'); r(-12, -33, 24, 34, '#2c50b0'); r(-12, -33, 4, 34, '#1c3478'); for (let i = 0; i < 8; i++) r(1 + Math.cos(i * 0.785) * 7, -18 + Math.sin(i * 0.785) * 8, 3, 3, '#ffd830'); } },
  lenin: { P(r, kula, v) { const a = v.kamien ? '#74747c' : '#5c4c3c', b = v.kamien ? '#a4a4ac' : '#8c745c'; kula(2, -6, 18, 9, a); kula(0, -9, 13, 6, b); r(-20, -3, 14, 5, '#1c1814'); r(0, -16, 4, 3, b); } },
  trocki: { L(r, kula, v, c) { r(-4, -4, 8, 12, '#70707c'); c.fillStyle = '#111'; c.beginPath(); c.moveTo(-6, -4); c.lineTo(6, -4); c.lineTo(19, -32); c.lineTo(-19, -32); c.fill(); c.fillStyle = '#d4d4dc'; c.beginPath(); c.moveTo(-4, -5); c.lineTo(4, -5); c.lineTo(16, -30); c.lineTo(-16, -30); c.fill(); kula(0, -32, 19, 6, '#c81c24'); kula(0, -32, 14, 4, '#4c0810'); } },
  kollataj: { P(r, kula, v) {
    if (v.styl) { const z = v.zar; r(-3, -40, 6, 46, '#111'); r(-2, -40, 4, 46, '#8c5c30'); r(-21, -60, 42, 24, '#111'); r(-19, -58, 38, 20, z ? '#f06820' : '#5c6470'); r(-19, -58, 38, 5, z ? '#ffe070' : '#a0a8b4'); if (z) { r(-13, -50, 26, 7, '#ffc040'); } }
    else { r(-18, -38, 36, 42, '#111'); r(-16, -36, 32, 38, '#6c2c80'); r(-16, -36, 6, 38, '#431850'); r(14, -34, 3, 34, '#f0ece0'); r(-6, -29, 17, 3, '#f2c230'); r(-6, -23, 17, 2, '#f2c230'); r(-2, -14, 9, 9, '#f2c230'); r(0, -12, 5, 5, '#6c2c80'); }
  } },
};
function ringRysuj(c, kind, poza, v) {
  const L = { ...RING_WYGLAD[kind], ...(v.kamien && RING_GRANIT), ...(v.styl && RING_KUZNIA) }, p = { lean: 0, dol: 0, h: [0, 0], kat: 0, L: RING_GARDA, P: RING_GARDA, ...RING_POZY[poza] };
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); }, kula = (x, y, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };
  const poly = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(q => c.lineTo(...q)); c.fill(); }, linia = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(q => c.lineTo(...q)); c.stroke(); };
  c.lineCap = c.lineJoin = 'round'; c.translate(RING_RX, RING_RY);
  const pas = -58 + p.dol, bary = pas - 58, biodro = p.lean * 0.25;
  const at = (u, k) => [biodro + (p.lean - biodro) * k + u * (L.pas + (L.bark - L.pas) * Math.min(1, k)), pas + (bary - pas) * k];
  // nogi
  for (const s of [-1, 1]) {
    const b = [biodro + s * 14, pas + 2], st = p.siedzi ? [s * 64, -2] : [s * 25, -5], k = p.siedzi ? [s * 42, -22] : [s * (22 + Math.max(0, p.dol) * 0.5), -30 + p.dol * 0.4];
    linia([b, k, st], 21, '#08070a'); linia([b, k, st], 18, L.pants); linia([[b[0] - 4, b[1]], [k[0] - 4, k[1]], [st[0] - 4, st[1]]], 3, L.pants2);
    if (L.ponczochy) { linia([k, st], 15, '#f4f0ec'); linia([[k[0] - 6, k[1]], [k[0] + 6, k[1]]], 4, '#c89c30'); }
    if (p.siedzi) { kula(st[0], st[1] - 8, 13, 17, '#08070a'); kula(st[0], st[1] - 8, 11, 15, v.kamien ? L.shoe : '#3c3034'); kula(st[0], st[1] - 13, 8, 8, '#8c6c50'); kula(st[0], st[1] + 1, 6, 5, '#8c6c50'); } // podeszwy
    else { kula(st[0] + s * 4, 0, 16, 7, L.shoe); r(st[0] + s * 4 - 7, -5, 9, 2, '#ffffff38'); if (L.ponczochy) r(st[0] + s * 4 - 4, -5, 8, 5, '#d8b040'); }
  }
  if (L.toga) { const d = p.siedzi ? -6 : -8; poly([at(-1, 0.2), at(1, 0.2), [p.siedzi ? 44 : 38, d], [p.siedzi ? -44 : -38, d]], '#08070a'); poly([at(-0.97, 0.2), at(0.97, 0.2), [p.siedzi ? 42 : 36, d - 1], [p.siedzi ? -42 : -36, d - 1]], L.coat); for (const x of [-20, 0, 20]) linia([[x * 0.8 + biodro, Math.min(pas + 6, d - 8)], [x * 1.2, d - 4]], 2, L.coat2); }
  const sylwetka = k => [at(-0.55 * k, 1.07), at(0.55 * k, 1.07), at(k, 0.93), at(1.02 * k, 0.5), at(0.95 * k, 0), at(1.12 * k, -0.28), at(-1.12 * k, -0.28), at(-0.95 * k, 0), at(-1.02 * k, 0.5), at(-k, 0.93)];
  poly(sylwetka(1.04), '#08070a'); poly(sylwetka(1), L.coat); poly([at(0.6, 1), at(1, 0.93), at(1.02, 0.5), at(0.95, 0), at(1.1, -0.28), at(0.72, -0.28)], L.ciemny);
  RING_TORSY[kind](c, r, kula, at, linia, poly, L, v);
  const rysa = pts => { linia(pts, 3, '#26262c'); linia(pts.map(([x, y]) => [x + 2, y]), 1, '#d4d4dc'); };
  const glowa = () => { c.save(); c.translate(p.lean + p.h[0], bary + 2 + p.h[1]); c.rotate(p.kat); RING_GLOWY[kind](c, r, kula, L, p.mina, v); if (v.peka) rysa([[-12, -62], [-4, -50], [-14, -40], [-7, -28]]); c.restore(); };
  const reka = (s, [ex, ey, hx, hy, k], klucz) => {
    const b = [p.lean + s * (L.bark - 2), bary + 10], e = [b[0] + s * ex, b[1] + ey], h = [b[0] + s * hx, b[1] + hy], g1 = 16 + (k - 1) * 5;
    linia([b, e, h], g1 + 3, '#08070a'); linia([b, e, h], g1, L.coat); linia([[b[0] - 4, b[1] - 3], [e[0] - 4, e[1] - 2], [h[0] - 3, h[1] - 2]], 3, L.coat2);
    const d = [h[0] - e[0], h[1] - e[1]], n = Math.hypot(...d) || 1, q = [h[0] + d[0] / n * 5, h[1] + d[1] / n * 5]; linia([h, [h[0] + d[0] / n, h[1] + d[1] / n]], g1 - 1, v.kamien ? '#b4b4bc' : '#f0ece4');
    c.save(); c.translate(...q); c.scale(k, k);
    const rzecz = RING_RZECZY[kind]?.[klucz];
    if (rzecz) { c.save(); c.scale(k > 1.5 ? 0.72 : 0.9 / k, k > 1.5 ? 0.72 : 0.9 / k); c.rotate(hy > 30 ? s * (k > 1.5 ? 2.5 : 2.2) : hy < -20 ? s * 0.35 : s * 0.6); rzecz(r, kula, v, c); c.restore(); }
    const dl = L.dlon || L.skin; kula(0, 0, 11, 10, '#08070a'); kula(0, 0, 9.5, 8.5, dl); for (const x of [-6, -2, 2]) { r(x, -5, 1, 6, L.cien); } r(-5, 3, 10, 2, L.cien); r(-7, -5, 4, 2, '#ffffff60'); // pięść od strony kłykci
    c.restore();
  };
  const przed = a => a[4] > 1.5 || a[3] > 8, rece = [[-1, p.L, 'L'], [1, p.P, 'P']]; // pięści w gardzie i ciosie zasłaniają brodę
  for (const a of rece) if (!przed(a[1])) reka(...a);
  glowa();
  for (const a of rece) if (przed(a[1])) reka(...a);
  if (v.peka > 1) rysa([at(0.5, 0.95), at(0.1, 0.7), at(0.45, 0.4), at(0.1, 0.1)]);
  if (v.peka > 2) rysa([at(-0.9, 0.7), at(-0.4, 0.5), at(-0.75, 0.2), at(-0.3, -0.1)]);
  if (v.piana) for (const [x, y, a] of [[-12, -34, 10], [6, -38, 11], [15, -26, 9], [-4, -22, 10], [8, -12, 8], [-16, -18, 7]]) { const X = p.lean + p.h[0] + x, Y = bary + p.h[1] + y; kula(X, Y + 1, a, a, '#c4d4e0'); kula(X - 1, Y - 1, a - 1, a - 1, '#fff'); }
}
const ringKlatki = new Map();
function ringKlatka(kind, poza, v = {}, bialy = false) {
  const klucz = kind + poza + JSON.stringify(v) + bialy;
  if (!ringKlatki.has(klucz)) { const cv = canvas(RING_RW, RING_RH); ringRysuj(cv.getContext('2d', { willReadFrequently: true }), kind, poza, v); ringKlatki.set(klucz, harden(cv, bialy)); }
  return ringKlatki.get(klucz);
}

// --- Braun od tyłu; przy uniku i po ciosie obraca się twarzą, widać opaskę i krawat ---
const RING_BRAUN = { // l, p: [łokieć, dłoń] od barku jak u rywali; przod: widać twarz; gas: w której ręce gaśnica i pod jakim kątem
  stoi0: { l: [12, 16, 3, -4], p: [12, 16, 4, -2], gas: 0.25 }, stoi1: { dol: 2, l: [12, 17, 3, -2], p: [12, 17, 4, 0], gas: 0.25 },
  unikL: { lean: -16, dol: 12, kat: -0.35, przod: true, l: [12, 18, 2, 30], p: [14, 8, 24, 20], gas: 1.9 }, unikP: { lean: 16, dol: 12, kat: 0.35, przod: true, l: [14, 8, 24, 20], p: [12, 18, 2, 30], gas: 2.6 },
  blok: { dol: 8, l: [10, 6, -14, -18], p: [10, 6, -16, -22], gas: -0.2, wysoko: true },
  k0: { lean: 5, l: [6, -10, -4, -34], p: [13, 18, 4, 4], gas: 0.4 }, k1: { lean: -5, l: [13, 18, 4, 4], p: [6, -10, -6, -34], gas: -0.15 },
  g0: { lean: 6, dol: -6, l: [5, -24, -8, -60], p: [13, 18, 4, 4], gas: 0.4 }, g1: { lean: -6, dol: -6, l: [13, 18, 4, 4], p: [5, -24, -10, -58], gas: -0.1 },
  piana: { dol: 2, l: [8, -4, -12, -28], p: [13, 20, 6, 20], gas: 0.15, waz: true }, laser: { przod: true, lean: 4, kat: -0.12, l: [14, 12, 20, -6], p: [14, 20, 22, 36], gas: 2.5 },
  trafiony: { przod: true, lean: 10, dol: 8, kat: 0.4, l: [16, 4, 26, -8], p: [16, 12, 28, 16], gas: 2.2 }, zadyszka: { dol: 14, kat: 0.12, l: [8, 24, 2, 40], p: [8, 24, 2, 40], gas: 2.9 },
  leze: { przod: true, dol: 34, kat: 0.25, siedzi: true, l: [12, 20, 20, 32], p: [12, 20, 20, 32], gas: 2.4 }, radosc: { przod: true, l: [14, -14, 12, -40], p: [14, -14, 12, -40], gas: 0.2 },
};
function ringBraun(poza) {
  const klucz = 'braun' + poza;
  if (ringKlatki.has(klucz)) return ringKlatki.get(klucz);
  const cv = canvas(180, 190), c = cv.getContext('2d', { willReadFrequently: true }), p = { lean: 0, dol: 0, kat: 0, ...RING_BRAUN[poza] };
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); }, kula = (x, y, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };
  const poly = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(q => c.lineTo(...q)); c.fill(); }, linia = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(q => c.lineTo(...q)); c.stroke(); };
  c.lineCap = c.lineJoin = 'round'; c.translate(90, 175); c.imageSmoothingEnabled = false;
  const pas = -38 + p.dol, bary = pas - 42, x0 = p.lean;
  for (const s of [-1, 1]) { const st = p.siedzi ? [s * 40, -4] : [s * 15, 0]; linia([[x0 * 0.3 + s * 8, pas], [(x0 * 0.3 + st[0]) / 1.8 + s * 4, pas / 2 - 4], st], 14, '#08070a'); linia([[x0 * 0.3 + s * 8, pas], [(x0 * 0.3 + st[0]) / 1.8 + s * 4, pas / 2 - 4], st], 11, '#23222a'); kula(st[0] + s * 3, st[1], 10, 5, '#0d0c10'); }
  const tors = k => [[x0 - 20 * k, bary + 5], [x0 - 10, bary - 2], [x0 + 10, bary - 2], [x0 + 20 * k, bary + 5], [x0 * 0.5 + 17 * k, pas], [x0 * 0.3 + 19 * k, pas + 12], [x0 * 0.3 - 19 * k, pas + 12], [x0 * 0.5 - 17 * k, pas]];
  poly(tors(1.08), '#08070a'); poly(tors(1), '#2c2a34');
  if (p.przod) {
    poly([[x0 - 9, bary - 2], [x0 + 9, bary - 2], [x0 * 0.6, pas]], '#eceaf2'); linia([[x0 - 10, bary - 1], [x0 * 0.6, pas]], 3, '#54525e'); linia([[x0 + 10, bary - 1], [x0 * 0.6, pas]], 3, '#54525e');
    const w = poza.startsWith('unik') ? -Math.sign(x0) * 24 : poza === 'trafiony' ? -20 : 0; // krawat zostaje w tyle
    linia([[x0, bary + 3], [x0 * 0.8 + w * 0.5, bary + 17], [x0 * 0.7 + w, bary + (w ? 20 : 36)]], 7, '#08070a'); linia([[x0, bary + 3], [x0 * 0.8 + w * 0.5, bary + 17], [x0 * 0.7 + w, bary + (w ? 20 : 36)]], 5, '#d01c30'); linia([[x0, bary + 4], [x0 * 0.8 + w * 0.5, bary + 16]], 1, '#ff7078');
  } else { linia([[x0, bary + 6], [x0 * 0.5, pas + 10]], 1.5, '#16141c'); linia([[x0 - 14, bary + 6], [x0 - 11, pas]], 3, '#45434f'); linia([[x0 - 9, bary + 1], [x0 + 9, bary + 1]], 3, '#eceaf2'); linia([[x0 + 8, bary + 3], [x0 + 12, bary + 2]], 3, '#d01c30'); }
  const gasnica = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); r(-3, -38, 6, 8, '#2b2b30'); r(-7, -41, 15, 5, '#111'); r(-6, -40, 12, 3, '#70707c'); c.fillStyle = '#08070a'; c.beginPath(); c.roundRect(-9, -33, 18, 39, 6); c.fill(); c.fillStyle = '#d0141e'; c.beginPath(); c.roundRect(-8, -32, 16, 37, 5); c.fill(); r(3, -28, 3, 28, '#ff6058'); r(-8, -20, 16, 11, '#f0ece0'); r(-5, -17, 9, 2, '#c8141c'); r(-5, -13, 7, 1, '#333'); c.restore(); };
  const reka = (s, [ex, ey, hx, hy], zGas) => {
    const b = [x0 + s * 18, bary + 8], e = [b[0] + s * ex, b[1] + ey], h = [b[0] + s * hx, b[1] + hy];
    if (zGas && !p.wysoko) gasnica(h[0], h[1] - 2, s * p.gas);
    linia([b, e, h], 14, '#08070a'); linia([b, e, h], 11, '#2c2a34'); linia([[b[0] - 2, b[1] - 2], [e[0] - 2, e[1] - 2], [h[0] - 2, h[1] - 2]], 2, '#4c4a58'); linia([h, h], 11, '#eceaf2'); kula(h[0], h[1] - 4, 7, 6, '#08070a'); kula(h[0], h[1] - 4, 6, 5, '#e08a58');
  };
  const glowa = () => {
    c.save(); c.translate(x0, bary + 2); c.rotate(p.kat);
    if (p.przod) c.drawImage(headImg, -15, -40);
    else {
      r(-7, -8, 14, 10, '#c8784c'); kula(-15, -20, 3, 6, '#e08a58'); kula(15, -20, 3, 6, '#e08a58'); kula(0, -22, 14, 18, '#a8a098'); kula(0, -31, 13, 10, '#c4bcb0'); r(-9, -8, 18, 5, '#c8784c');
      for (const [x, y] of [[-9, -34], [-4, -37], [2, -36], [7, -33], [-11, -26], [-6, -29], [0, -30], [5, -27], [10, -25], [-8, -20], [-2, -22], [3, -19], [8, -18], [-5, -14], [2, -13]]) { r(x, y, 1, 4, '#d8d0c4'); r(x + 2, y + 2, 1, 3, '#948c84'); }
      linia([[-14, -22], [0, -27], [14, -24]], 3, '#111'); r(-14, -11, 4, 7, '#c8c0b4'); r(10, -11, 4, 7, '#c8c0b4'); // pasek opaski i broda z boków
    }
    c.restore();
  };
  const przed = poza === 'laser' || p.przod; if (!przed) { reka(-1, p.l); reka(1, p.p, true); } glowa(); if (przed) { reka(-1, p.l); reka(1, p.p, true); }
  if (p.wysoko) gasnica(x0 + 2, bary - 18, p.gas);
  if (p.waz) { const a = [x0 - 6, bary - 22]; linia([[x0 + 24, bary + 2], [x0 + 12, bary - 14], a], 3, '#111'); linia([a, [a[0] + 1, a[1] - 12]], 7, '#2b2b30'); }
  ringKlatki.set(klucz, harden(cv)); return cv;
}

// --- sala: publiczność, baner idei, liny ---
const RING_SALA = { bismarck: ['#1c2440', '#2c3c68', '#e0b038'], marks: ['#2c1420', '#8c1828', '#f0e8d8'], luter: ['#241c18', '#5c4028', '#f4ecd0'], robespierre: ['#14283c', '#f0ece0', '#d02838'], spinelli: ['#101c40', '#24489c', '#ffd830'], lenin: ['#2c1818', '#a01c24', '#c8c8d0'], trocki: ['#30180c', '#c04818', '#ffd860'], kollataj: ['#281028', '#5a2c6a', '#f2c230'] };
const RING_ZNAK = { // godło idei na banerze, rysowane wokół (0,0)
  bismarck(r, k) { r(-4, -24, 8, 18, k); r(-20, -8, 40, 8, k); r(-26, 0, 52, 6, k); r(-16, 8, 32, 4, k); },
  marks(r, k) { r(-18, -18, 36, 40, k); r(-14, -14, 28, 3, '#8c1828'); for (let i = 0; i < 5; i++) r(-12, -6 + i * 5, 24 - i % 2 * 6, 2, '#8c1828'); },
  luter(r, k) { r(-22, -20, 30, 42, k); for (let i = 0; i < 7; i++) r(-18, -12 + i * 5, 22 - i % 3 * 4, 2, '#706850'); r(-8, -23, 4, 7, '#b0b4bc'); },
  robespierre(r, k) { r(-36, -28, 24, 56, '#2c50b0'); r(12, -28, 24, 56, k); },
  spinelli(r, k) { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; r(Math.cos(a) * 21 - 2, Math.sin(a) * 21 - 2, 5, 5, k); } },
  lenin(r, k) { r(-20, 10, 40, 10, k); r(-14, 2, 28, 8, '#989aa4'); r(-9, -22, 18, 24, k); r(8, -18, 16, 5, k); },
  trocki(r, k) { r(-14, 0, 28, 20, '#e84818'); r(-10, -10, 20, 26, '#f8a020'); r(-5, -22, 10, 34, k); },
  kollataj(r, k) { r(-16, -14, 34, 10, k); r(-34, -14, 18, 4, k); r(-26, -10, 10, 3, k); r(-12, -4, 26, 6, k); r(-8, 2, 14, 10, k); r(-18, 12, 34, 8, k); },
};
const ringTla = {};
function ringTlo(kind) {
  if (ringTla[kind]) return ringTla[kind];
  const cv = ringTla[kind] = canvas(W + 16, H + 16), c = cv.getContext('2d'), [ciemne, baner, znak] = RING_SALA[kind], r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  c.translate(8, 8); r(-8, -8, W + 16, H + 16, ciemne);
  for (let i = 0; i < 5; i++) { r(-8 + i * 120, -8, 16, 110, '#00000038'); r(-5 + i * 120, -8, 3, 110, '#ffffff14'); } // kolumny auli
  for (const x of [84, 396]) { r(x - 42, -8, 84, 104, '#00000060'); r(x - 40, -8, 80, 96, baner); r(x - 40, 84, 80, 4, znak); for (let i = 0; i < 8; i++) r(x - 40 + i * 10, 88, 5, 5, znak); c.save(); c.translate(x, 62); RING_ZNAK[kind](r, znak); c.restore(); }
  for (const [x, a] of [[130, 0.24], [350, -0.24]]) { c.fillStyle = '#fff4c00e'; for (const k of [34, 54]) { c.beginPath(); c.moveTo(x - 5, -8); c.lineTo(x + 5, -8); c.lineTo(240 + k * 2, 210); c.lineTo(240 - k * 2, 210); c.fill(); } } // światła
  r(-8, 186, W + 16, 100, '#8c6c44'); for (let y = 186, h = 5; y < H + 8; y += h, h += 2) { r(-8, y, W + 16, 1, '#6c5030'); r(-8, y + 1, W + 16, 1, '#a88454'); }
  c.strokeStyle = '#7c5c38'; c.lineWidth = 1; for (let i = -9; i < 10; i++) { c.beginPath(); c.moveTo(240 + i * 30, 187); c.lineTo(240 + i * 62, H + 8); c.stroke(); }
  c.fillStyle = '#00000020'; c.beginPath(); c.ellipse(240, 228, 190, 30, 0, 0, 7); c.fill(); c.strokeStyle = '#f0ece0a0'; c.lineWidth = 2; c.beginPath(); c.ellipse(240, 228, 186, 28, 0, 0, 7); c.stroke();
  return cv;
}
function ringWidzowie(bije) {
  for (let rz = 0; rz < 3; rz++) for (let i = -1; i < 25; i++) {
    const n = i * 7 + rz * 13, x = i * 20 + rz * 9, hop = bije && !calm ? (clock + n * 5) % 20 < 10 ? 3 : 0 : (clock + n * 9) % 160 < 8 ? 1 : 0, y = 112 + rz * 17 - hop, col = ['#3c3448', '#48384c', '#34384c', '#443c3c'][(n + 40) % 4];
    ctx.fillStyle = '#0c0a12'; ctx.fillRect(x - 1, y - 1, 12, 13); ctx.fillRect(x - 5, y + 10, 20, 26); ctx.fillStyle = ['#8c6450', '#a07860', '#745444'][(n + 40) % 3]; ctx.fillRect(x, y, 10, 11); ctx.fillStyle = ['#26202c', '#4c3424', '#68605c'][(n + 41) % 3]; ctx.fillRect(x, y - 1, 10, 4); ctx.fillStyle = col; ctx.fillRect(x - 4, y + 11, 18, 25);
    if (bije) { const d = (clock + n * 3) % 12 < 6 ? 1 : 5; ctx.fillStyle = '#c89878'; ctx.fillRect(x + 5 - d - 3, y + 13, 4, 5); ctx.fillRect(x + 5 + d, y + 13, 4, 5); }
  }
}
function ringLiny(y0, przod) { for (let i = 0; i < 3; i++) { const y = y0 + i * 13; ctx.fillStyle = '#08070a'; ctx.fillRect(-8, y - 1, W + 16, 5); ctx.fillStyle = i % 2 ? '#d02838' : '#f0ece0'; ctx.fillRect(-8, y, W + 16, 3); ctx.fillStyle = '#ffffff50'; ctx.fillRect(-8, y, W + 16, 1); } if (!przod) for (const x of [8, W - 20]) { ctx.fillStyle = '#08070a'; ctx.fillRect(x - 1, y0 - 12, 14, 52); ctx.fillStyle = x < 99 ? '#d02838' : '#2c50b0'; ctx.fillRect(x, y0 - 11, 12, 50); ctx.fillStyle = '#ffffff40'; ctx.fillRect(x + 2, y0 - 11, 3, 50); } }

// Pomocnik federacji: mały komisarz z gwiezdną tarczą, wychyla się zza pleców.
function ringPomocnik(strona, poza) {
  const klucz = 'pom' + strona + poza; if (ringKlatki.has(klucz)) return ringKlatki.get(klucz);
  const cv = canvas(120, 120), c = cv.getContext('2d', { willReadFrequently: true }), r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); }, kula = (x, y, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };
  c.translate(60, 108); if (strona) c.scale(-1, 1);
  const d = poza === 'otw' ? 6 : 0, kr = poza === 'otw';
  r(-12, -20, 9, 20, '#1c2c5c'); r(3, -20, 9, 20, '#1c2c5c'); kula(-9, 0, 9, 4, '#14121a'); kula(8, 0, 9, 4, '#14121a'); r(-16, -50 + d, 32, 34, '#3c64c0'); r(8, -50 + d, 8, 34, '#284898'); r(-4, -50 + d, 8, 16, '#fff'); r(-2, -48 + d, 4, 14, '#f4c820');
  kula(0, -65 + d, 16, 17, '#e8b490'); kula(0, -77 + d, 16, 7, '#a05c28'); r(-16, -76 + d, 5, 12, '#a05c28');
  for (const x of [-7, 7]) { if (kr) { r(x - 4, -69 + d, 9, 9, '#fff'); r(x - 1, -66 + d, 3, 3, '#111'); } else { r(x - 4, -67, 8, 5, '#fff'); r(x - 1, -66, 3, 4, '#111'); r(x - 5, -71, 10, 3, '#6c3c18'); } } r(-4, -56 + d, 9, kr ? 6 : 2, '#5c1a18');
  const tarcza = (x, y) => { kula(x, y, 17, 20, '#08070a'); kula(x, y, 15, 18, '#24489c'); for (let i = 0; i < 8; i++) r(x + Math.cos(i * 0.785) * 9 - 1, y + Math.sin(i * 0.785) * 11 - 1, 3, 3, '#ffd830'); };
  if (poza === 'zap') { r(-34, -72, 8, 26, '#3c64c0'); kula(-30, -76, 7, 7, '#e8b490'); r(-33, -106, 6, 30, '#f2d070'); for (let i = 0; i < 6; i++) r(-33, -104 + i * 5, 3, 1, '#705010'); tarcza(14, -32); }
  else if (poza === 'cios') { r(10, -44, 20, 9, '#3c64c0'); kula(34, -36, 10, 10, '#e8b490'); r(30, -34, 7, 32, '#f2d070'); tarcza(-14, -32); }
  else if (kr) { r(-28, -44, 10, 20, '#3c64c0'); kula(-24, -22, 6, 6, '#e8b490'); r(18, -44, 10, 20, '#3c64c0'); kula(24, -22, 6, 6, '#e8b490'); }
  else tarcza(0, -34);
  ringKlatki.set(klucz, harden(cv)); return cv;
}

function ringPoza(m) {
  const r = m.r;
  if (m.faza === 'karta' || m.faza === 'wejscie' || m.faza === 'leze' || (m.werdykt && m.werdykt !== 'WYGRYWA BRAUN!')) return 'triumf';
  if (r.stan === 'lezy') return 'lezy';
  const kol = calm ? 0 : clock >> 4 & 1, pom = r.atak?.pom != null;
  if (r.klepT > 0 && r.stan !== 'cios' && !(pom && r.stan === 'otwarty')) return 'traf' + r.bity;
  if (r.stan === 'zapowiedz' && !pom) return 'zap' + r.atak.poza;
  if (r.stan === 'cios' && !pom) return 'cios' + r.atak.poza;
  if (r.stan === 'otwarty' && !pom) return r.co === 'g' ? 'otwg' : 'otwk';
  if (r.stan === 'zamroczony') return 'zamr' + (clock >> 4 & 1);
  return r.stan === 'triumf' ? 'triumf' : 'spokoj' + kol;
}
const RING_BRON = { L: [-62, -158], P: [62, -158], G: [0, -192], N: [86, -132], S: [60, -150] }; // gdzie błyska zapowiedź, od stóp
function ringGwiazda(x, y, n, col) { ctx.fillStyle = col; ctx.fillRect(x - n, y - 1, n * 2 + 1, 3); ctx.fillRect(x - 1, y - n, 3, n * 2 + 1); ctx.fillRect(x - n / 2, y - n / 2, n + 1, n + 1); ctx.fillStyle = '#fff'; ctx.fillRect(x - 2, y - 2, 5, 5); }
function ringChmura(x, y, s, t) { // idea rozwiewa się nad głową
  const w = tr(s).length * 7 + 26; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t);
  for (const [o, col] of [[2, '#08070a'], [0, '#f4f0e8']]) { ctx.fillStyle = col; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(x - w / 2 + 12 + i * (w - 24) / 5 + (i - 2.5) * t * 8, y - (i % 2) * 5 - t * 12, 17 + o, 13 + o, 0, 0, 7); ctx.fill(); } ctx.fillRect(x - w / 2 + 8 - o, y - 11 - o - t * 12, w - 16 + o * 2, 18 + o * 2); ctx.fillRect(x - 14 - o, y + 15 - o, 8 + o * 2, 6 + o * 2); ctx.fillRect(x - 6 - o, y + 25 - o, 4 + o * 2, 4 + o * 2); }
  text(ctx, s, x, y - 10 - t * 12, '#8c2030', 9, 'center'); ctx.restore();
}
let ringDryf = 0; // dryf widma, za nim celują laser i piana
function ringRywalRys(m, x, y) {
  const r = m.r, poza = ringPoza(m), v = {};
  if (r.kind === 'bismarck' && r.goly > 0) v.goly = 1;
  if (r.kind === 'lenin' && r.pomnik) { v.kamien = 1; v.peka = (r.upadki ? 3 : 4) - r.pomnik; }
  if (r.styl) v.styl = 1;
  if (r.stan === 'zapowiedz' && r.atak.id === 'zar' && r.t > 14 || r.stan === 'cios' && r.atak.id === 'zar') v.zar = 1;
  if (r.wPianie > 0) v.piana = 1;
  const bl = r.stan === 'zapowiedz' && !r.atak.zwod && r.zap - r.t <= ringBlysk(g), dx = r.klepT > 0 ? (r.klepT >> 1) % 2 * 4 - 2 : r.stan === 'spokoj' ? Math.round(Math.sin(r.t / 14) * 5) : 0;
  const pom = i => { if (!(r.pom?.[i] > 0)) return; const a = r.atak?.pom === i, p = a && r.stan === 'zapowiedz' ? 'zap' : a && r.stan === 'cios' ? 'cios' : a && r.stan === 'otwarty' ? 'otw' : 'stoi', s = i ? 1 : -1; ctx.drawImage(ringPomocnik(i, p), Math.round(x + s * (p === 'stoi' ? 62 : p === 'cios' ? 46 : 78)) - 60 + (p === 'otw' && r.klepT ? 3 : 0), y - 106 + (p === 'stoi' ? Math.round(Math.sin(clock / 12 + i * 2)) : 4)); };
  ctx.fillStyle = '#00000050'; ctx.beginPath(); ctx.ellipse(x, y + 2, 54, 8, 0, 0, 7); ctx.fill();
  ringDryf = 0; ctx.save(); if (r.duch) { ctx.globalAlpha = 0.42 + Math.sin(clock / 9) * 0.1; y -= 8 + Math.round(Math.sin(clock / 16) * 5); ringDryf = Math.round(Math.sin(clock / 23) * 26); }
  const cv = ringKlatka(r.kind, poza, v, r.blysk > 4 && !calm); ctx.drawImage(cv, x + dx + ringDryf - RING_RX, y - RING_RY);
  ctx.restore(); pom(0); pom(1);
  if (r.kind === 'lenin' && r.pomnik) { ctx.fillStyle = '#08070a'; ctx.fillRect(x - 51, y + 1, 102, 15); ctx.fillStyle = '#74747c'; ctx.fillRect(x - 49, y + 3, 98, 11); ctx.fillStyle = '#a4a4ac'; ctx.fillRect(x - 49, y + 3, 98, 3); }
  if (bl && r.atak.pom == null) { const [bx, by] = RING_BRON[r.atak.poza], n = calm ? 9 : 7 + (r.t % 6), k = r.atak.odp === 'X' ? '#80e8ff' : r.atak.odp === 'B' ? '#ffb040' : '#ffe860'; ringGwiazda(x + bx, y + by, n, k); if (r.atak.poza === 'N') ringGwiazda(x - bx, y + by, n, k); }
  else if (bl) ringGwiazda(x + (r.atak.pom ? 108 : -108), y - 104, 9, '#ffe860');
  if (r.stan === 'zamroczony' || r.stan === 'lezy') for (let i = 0; i < 4; i++) { const a = clock / 14 + i * 1.57; ringGwiazda(Math.round(x + Math.cos(a) * 34), Math.round(y - (r.stan === 'lezy' ? 136 : 184) + Math.sin(a) * 7), 3, '#ffd840'); }
}

// Podpowiedź: nazwa ciosu i odpowiedź. Strzałka tylko na pierwszym poziomie i na łatwym, dalej uczy poza i błysk.
function ringPodpowiedz(m) {
  const r = m.r, a = r.atak; if (m.faza !== 'walka' || r.stan !== 'zapowiedz') return;
  const bl = !a.zwod && r.zap - r.t <= ringBlysk(g), uczy = (r.def.uczy || g.diff === 0) && !a.zwod, x = 400, y = 100, w = 148;
  ctx.fillStyle = '#08060cd8'; ctx.fillRect(x - w / 2, y, w, uczy || bl ? 36 : 19); ctx.fillStyle = bl ? '#ffd840' : a.zwod ? '#706880' : '#d02838'; ctx.fillRect(x - w / 2, y, w, 2);
  text(ctx, a.nap, x, y + 3, a.zwod ? '#a8a0b4' : '#fff', tr(a.nap).length > 19 ? 7 : 9, 'center');
  if (uczy) text(ctx, a.odp === 'B' ? 'BLOK [S]' : a.odp === 'X' ? 'PIANA [I]' : (a.odp === 'P' ? '' : '◀ ') + tr('UNIK') + (a.odp === 'L' ? '' : ' ▶'), x, y + 18, bl ? '#ffd840' : '#c8c0d0', 10, 'center');
  else if (bl) text(ctx, 'TERAZ!', x, y + 18, '#ffd840', 10, 'center');
}
function ringBraunRys(m) {
  const ja = m.ja, p = g.player, r = m.r; let poza = 'stoi' + (clock >> 4 & 1), x = 240, y = 258;
  if (m.faza === 'lezy') x -= Math.round(Math.min(1, m.t / 24) * 112); // neutralny narożnik, żeby było widać siedzącego
  if (m.faza === 'leze') poza = 'leze';
  else if (g.cleared || m.werdykt === 'WYGRYWA BRAUN!' || (m.faza === 'lezy' && m.t > 30)) poza = 'radosc';
  else if (m.faza === 'walka' || m.faza === 'lezy') {
    if (ja.stan === 'unik') { const k = Math.sin(Math.min(1, ja.t / RING_UNIK.czas) * Math.PI); poza = ja.dir < 0 ? 'unikL' : 'unikP'; x += Math.round(ja.dir * k * 62); y += Math.round(k * 5); if (ja.t < 4) poza = 'stoi0'; }
    else if (ja.stan === 'cios') { const c = RING_CIOS[ja.gdzie]; if (ja.t > 2 && ja.t < c.trafia + 6) { poza = ja.gdzie + (ja.reka ? 1 : 0); y -= 8; } }
    else if (ja.stan === 'trafiony') { poza = 'trafiony'; x += Math.round(Math.sin(ja.t / 3) * 3); y += 5; }
    else if (RING_BRAUN[ja.stan]) poza = ja.stan;
    else if (m.zadyszka) poza = 'zadyszka';
  }
  ctx.fillStyle = '#00000058'; ctx.beginPath(); ctx.ellipse(x, y + 2, 30, 6, 0, 0, 7); ctx.fill();
  if (ja.stan === 'laser' && m.faza === 'walka' && ja.t > 5) { const ex = x + 0, ey = y - 98, hx = 240 + ringDryf, hy = 72, on = ja.t >= 12; for (const [w, col] of on ? [[14, '#ff101050'], [7, '#ff2828'], [2, '#fff4e0']] : [[2, '#ff6060']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke(); } }
  ctx.globalAlpha = p.flash > 0 && p.flash % 4 < 2 && !calm ? 0.55 : 1; ctx.drawImage(ringBraun(poza), x - 90, y - 175); ctx.globalAlpha = 1;
  if (ja.stan === 'laser' && ja.t > 3 && m.faza === 'walka') ringGwiazda(x - 2, y - 98, 6, '#ff4038');
  if (ja.stan === 'piana' && m.faza === 'walka' && ja.t > 4) for (let i = 0; i < 26; i++) { const k = (i / 26 + ja.t / 18) % 1, s = 3 + k * 9, a = Math.sin(i * 12.9) * k; ctx.fillStyle = i % 3 ? '#fff' : '#c4d4e0'; ctx.beginPath(); ctx.arc(x - 20 + (20 + ringDryf) * k + a * 34, y - 112 - k * 76 + Math.cos(i * 7) * k * 12, s, 0, 7); ctx.fill(); }
  if (m.zadyszka && m.faza === 'walka' && clock % 30 < 20) text(ctx, 'ZADYSZKA!', x + 58, y - 70, '#80c8ff', 9, 'center');
}
function ringKarta(m) { // plakat walki
  const d = m.r.def, [ciemne, baner, znak] = RING_SALA[d.kind], wej = calm ? 1 : Math.min(1, m.t / 18);
  ctx.fillStyle = ciemne; ctx.fillRect(-8, -8, W + 16, H + 16); ctx.save(); ctx.beginPath(); ctx.moveTo(300, -8); ctx.lineTo(W + 8, -8); ctx.lineTo(W + 8, H + 8); ctx.lineTo(226, H + 8); ctx.fillStyle = baner; ctx.fill(); ctx.clip();
  ctx.fillStyle = '#ffffff12'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(376, 130); ctx.arc(376, 130, 260, i * 0.7 + clock / 400, i * 0.7 + 0.35 + clock / 400); ctx.fill(); } ctx.restore();
  ctx.fillStyle = znak; ctx.beginPath(); ctx.moveTo(300, -8); ctx.lineTo(304, -8); ctx.lineTo(230, H + 8); ctx.lineTo(226, H + 8); ctx.fill();
  ctx.fillStyle = '#00000060'; ctx.beginPath(); ctx.ellipse(376, 232, 60, 9, 0, 0, 7); ctx.fill();
  ctx.drawImage(ringKlatka(d.kind, m.t % 120 < 80 ? 'triumf' : 'spokoj0', d.kind === 'lenin' ? { kamien: 1 } : {}), Math.round(376 + (1 - wej) * 200) - RING_RX, 232 - RING_RY);
  text(ctx, tr('POZIOM ') + (g.level + 1) + ': ' + tr(GAMES[gameSel].levels[g.level] || ''), 16, 60, '#c8c0d0', 8); const im = tr(BOSSES[d.kind]), wi = im.length > 17 ? 12 : 16; text(ctx, im, 14, 74, '#ffd840', wi);
  text(ctx, '„' + tr(d.haslo) + '”', 16, 100, '#fff', 10);
  ctx.fillStyle = '#08060cc0'; ctx.fillRect(12, 126, 232, 74); ctx.fillStyle = znak; ctx.fillRect(12, 126, 3, 74); text(ctx, 'SŁABOŚĆ', 22, 129, '#80e070', 9);
  wrapText(d.rada.map(tr).join(' '), 34).forEach((s, i) => text(ctx, s, 22, 144 + i * 13, '#fff', 8));
  wrapText(tr(STAGES[g.stage].hint), 42).forEach((s, i) => text(ctx, s, 16, 206 + i * 11, '#a8a0b4', 7)); if (clock % 50 < 36) text(ctx, '[J] DO RINGU', 16, 236, '#ffd840', 11);
}
function ringDraw() {
  const m = g.ring, r = m.r; hintT = 0; // własna karta zastępuje pas podpowiedzi
  if (m.faza === 'karta') return ringKarta(m);
  ctx.drawImage(ringTlo(r.kind), -8, -8); ringWidzowie(m.klaszcze > 0 || g.cleared > 0); ringLiny(160);
  if (r.kind === 'luter') for (let i = 0; i < r.tezy; i++) { const x = 52 + i * 15, y = 122 + i % 2 * 5; ctx.fillStyle = '#111'; ctx.fillRect(x - 1, y - 1, 14, 20); ctx.fillStyle = '#f4ecd0'; ctx.fillRect(x, y, 12, 18); ctx.fillStyle = '#706850'; for (let k = 0; k < 4; k++) ctx.fillRect(x + 2, y + 5 + k * 3, 8 - k % 2 * 2, 1); ctx.fillStyle = '#b0b4bc'; ctx.fillRect(x + 5, y - 1, 3, 4); }
  const wej = m.faza === 'wejscie' && !calm ? Math.round((1 - Math.min(1, m.t / 50)) * 240) : 0;
  ringRywalRys(m, 240 + wej, 215 - (wej ? Math.abs(Math.round(Math.sin(m.t / 5) * 5)) : 0));
  if (m.faza === 'lezy') {
    const n = Math.floor(m.t / RING_LICZ); ringChmura(240, 74 - Math.min(8, m.t / 8), r.def.haslo, !r.def.wstaje[r.upadki] ? clamp((m.t - 150) / 200, 0, 1) : 0);
    if (n > 0) { const k = m.t % RING_LICZ; text(ctx, String(Math.min(10, n)), 384, 108 - (k < 6 && !calm ? 4 : 0), '#ffd840', k < 6 && !calm ? 42 : 36, 'center'); }
  }
  ringBraunRys(m); ringPodpowiedz(m);
  if (r.dekret) { const pilne = r.dekret.t < 90; ctx.fillStyle = '#08060cd8'; ctx.fillRect(8, 96, 156, 32); ctx.fillStyle = '#d02838'; ctx.fillRect(8, 96, 156, 2); text(ctx, RING_DEKRETY[r.dekret.co], 86, 99, pilne ? '#80e070' : '#ff7068', 8, 'center'); bar(16, 116, 140, r.dekret.t / 480, '#d02838'); }
  if (m.faza === 'leze') { const ile = RING_WSTAJE[g.diff][m.upadki - 1]; text(ctx, String(Math.min(10, Math.ceil((m.t + 1) / RING_LICZ))), 90, 108, '#ff6058', 40, 'center'); text(ctx, 'WSTAWAJ! NACISKAJ [J]!', 240, 136, clock % 16 < 10 ? '#ffd840' : '#fff', 13, 'center'); bar(170, 158, 140, Math.min(1, m.wstaje / ile), '#80e070'); }
  if (m.faza === 'przerwa') { ctx.fillStyle = '#08060cd0'; ctx.fillRect(70, 92, 340, 52); text(ctx, m.werdykt ? 'WERDYKT SĘDZIÓW' : 'PRZERWA MIĘDZY RUNDAMI', 240, 97, '#fff', 11, 'center'); text(ctx, m.werdykt || tr('RUNDA ') + (m.runda + 1) + '/' + RING_RUND, 240, 117, '#ffd840', 15, 'center'); }
  if (m.faza === 'walka' && m.t < 45 && m.t > 4 && m.czas > RING_RUNDA - 50) text(ctx, 'DO RINGU!', 240, 120, '#ffd840', 24, 'center');
}
function ringHud() {
  const m = g.ring, r = m.r; if (m.faza === 'karta') return;
  bar(50, 27, 120, m.oddech / 100, m.zadyszka ? (clock % 16 < 8 ? '#fff' : '#3878b0') : '#58b0e8', '#142434'); text(ctx, 'ODDECH', 174, 22, '#a8d0f0', 8);
  bar(50, 41, 120, g.foam / 100, g.foam >= RING_PIANA ? '#e8f0f8' : '#707880', '#1c2430'); text(ctx, 'PIANA', 174, 36, '#d8e8f8', 8); ctx.fillStyle = '#080808'; ctx.fillRect(50 + 120 * RING_PIANA / 100, 40, 1, 9);
  const s = Math.max(0, Math.ceil(m.czas / 60)); text(ctx, tr('RUNDA ') + m.runda + '/' + RING_RUND, 346, 3, '#fff', 8, 'center'); text(ctx, Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), 346, 12, s < 10 ? '#ff6058' : '#ffd840', 13, 'center');
  text(ctx, 'PUENTA [K]', W - 56, 38, m.puenty ? '#ff8070' : '#807888', 8, 'right'); for (let i = 0; i < 3; i++) drawStar(W - 44 + i * 16, 45, 6, i < m.puenty);
  const lamp = r.def.wstaje.length + 1 - r.upadki - (r.stan === 'lezy' ? 1 : 0); for (let i = 0; i <= r.def.wstaje.length; i++) { const x = 352 + i * 14; ctx.fillStyle = '#080808'; ctx.fillRect(x - 1, 255, 11, 12); ctx.fillStyle = i < lamp ? '#ffe060' : '#48404c'; ctx.fillRect(x, 256, 9, 7); ctx.fillStyle = '#a0a0a8'; ctx.fillRect(x + 2, 263, 5, 3); } // żarówka za każde powstanie
}
MINI.ring = { init: ringInit, step: ringKrok, draw: ringDraw, hud: ringHud,
  thumb: [0, 137, 30, g => { const m = g.ring; m.faza = 'walka'; m.czas = 3000; m.r.plan = []; m.r.atak = { ...m.r.def.ataki.lewa }; m.r.zap = 74; ringStan(m.r, 'zapowiedz'); m.r.t = 60; }] };
