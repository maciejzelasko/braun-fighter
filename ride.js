// Etapy z inną mechaniką: pościg (bieg z przeszkodami na krześle) i lot (strzelanka). Bez DOM.
// Obiekt: x = środek, y = dół; hp tylko u tych, które da się zniszczyć.
const GROUND = 232, RIDE_LEN = 3000;
const THINGS = {
  pacholek: { w: 16, h: 20, dmg: 10 },
  barierka: { w: 14, h: 36, dmg: 12 },
  skuter: { w: 30, h: 72, dmg: 14, hp: 12, score: 100 },
  teczka: { w: 22, h: 15, dmg: 8, hp: 1, score: 30 },
  koperta: { w: 20, h: 14, dmg: 7, hp: 6, score: 30 },
  ogorek: { w: 20, h: 12, dmg: 7, hp: 6, score: 30 },
  faktura: { w: 20, h: 22, dmg: 7, hp: 6, score: 35 },
  paragraf: { w: 18, h: 22, dmg: 7, hp: 6, score: 35 },
  balon: { w: 30, h: 40, dmg: 10, hp: 18, score: 90 },
  swierszcz: { w: 30, h: 28, dmg: 10, hp: 14, score: 90 },
  gazeta: { w: 24, h: 18, dmg: 8, hp: 6, score: 40 },
  dron: { w: 28, h: 16, dmg: 10, hp: 18, score: 80 },
  kula: { w: 9, h: 9, dmg: 7, hp: 1, score: 0 },
  rolka: { w: 18, h: 18, dmg: 10, hp: 6, score: 50, bounce: true },
  smog: { w: 46, h: 28, dmg: 12, hp: 30, score: 150 },
  gwiazda: { w: 20, h: 20, dmg: 10, hp: 18, score: 60 },
  wiatrak: { w: 14, h: 120, dmg: 15 },
  moneta: { w: 14, h: 16, coin: true },
  rampa: { w: 46, h: 12, ramp: true },
  pocisk: { w: 26, h: 20, dmg: 12 },
  pociag: { w: 190, h: 74, dmg: 18 },
  gilotyna: { w: 22, h: 70, dmg: 14, hp: 30, score: 150 }, // kluczy między pasami
  lada: { w: 26, h: 104, dmg: 14 }, // za wysoka na skok: trzeba znaleźć wolny pas
  kielbasa: { w: 26, h: 20, heal: 25 },
  bateria: { w: 20, h: 22, charge: 40 },
  dysza: { w: 24, h: 20, nozzle: true }, // lot: mocniejszy strumień, trafienie cofa o stopień
  grochowka: { w: 26, h: 20, heal: 25, soup: true },
};
// Szefowie kolejnych poziomów.
const RIDE_BOSS = {
  poscig: [{ kind: 'bismarck', w: 124, h: 118, hp: 240 }, { kind: 'zus', w: 84, h: 112, hp: 200 }, { kind: 'robespierre', w: 90, h: 120, hp: 300 }, { kind: 'trocki', w: 130, h: 118, hp: 240 }, { kind: 'katarzyna', w: 110, h: 118, hp: 260 }, { kind: 'dzierzynski', w: 110, h: 108, hp: 200 }],
  lot: [{ kind: 'konkrety', w: 92, h: 116, hp: 240 }, { kind: 'zielony', w: 78, h: 110, hp: 260 }, { kind: 'fiskus', w: 76, h: 120, hp: 280 }, { kind: 'spinelli', w: 50, h: 100, hp: 220 }, { kind: 'czerska', w: 116, h: 124, hp: 190 }, { kind: 'babel', w: 80, h: 120, hp: 320 }, { kind: 'reset', w: 60, h: 110, hp: 340 }],
};
const PHASE = 1050, PHASES = ['', 'ESKADRA DRONÓW!', 'LAS WIATRAKÓW!', 'ZAPORA OGNIOWA!']; // lot ma cztery odcinki, każdy z innym zagrożeniem
const rideLen = g => g.ride.fly ? PHASE * PHASES.length : g.level ? 2400 : RIDE_LEN;
// Pościg ma trzy pasy; przeszkoda rani tylko na swoim. Obiekt bez pasa (lot, testy) trafia wszędzie.
const LANES = [-28, 0, 24], laneY = l => GROUND + LANES[l], TURBO = 110, TURBO_COINS = 12, WARN = 55;
const inLane = (g, o) => o.lane === undefined || o.lane === g.player.lane;
const NOZZLES = [[[0, 0]], [[-5, 0], [5, 0]], [[0, -1.2], [0, 0], [0, 1.2]]], NOZZLE_KILLS = 10, GRAZE = 14; // [przesunięcie, prędkość w pionie]
const NO_STOMP = ['gilotyna', 'pociag', 'lada'];
const EYE_FLY = { x: 34, y: -26 };

function initRide(g) {
  const fly = STAGES[g.stage].mode === 'lot', p = g.player;
  Object.assign(p, { x: 90, y: fly ? 150 : GROUND, state: fly ? 'fly' : 'ride', lane: 1 });
  g.ride = { fly, t: 0, dist: 0, objs: [], shots: [], boss: null, next: 90, beam: 0, swing: 0, gun: 0, turbo: 0, coins: 0, tap: 0, warns: [], closed: [], ally: null, cameo: null, power: 0, kills: 0, stomps: 0 };
}

function addThing(g, kind, x, y, vx, vy = 0, more = {}) {
  g.ride.objs.push({ kind, x, y, vx, vy, t: 0, ...THINGS[kind], ...more });
}

function riderBox(g) {
  const p = g.player;
  return g.ride.fly ? { l: p.x - 18, r: p.x + 34, t: p.y - 14, b: p.y + 10 } : { l: p.x - 13, r: p.x + 13, t: p.y - p.z - 100, b: p.y - p.z };
}
const touches = (a, o) => o.x + o.w / 2 > a.l && o.x - o.w / 2 < a.r && o.y > a.t && o.y - o.h < a.b;

function hurtRider(g, dmg) {
  const p = g.player;
  if (p.safe > 0) return;
  p.hp = Math.max(0, p.hp - suitTakes(g, dmg)); p.safe = 60; p.flash = 6; g.ride.power = Math.max(0, g.ride.power - 1);
  g.events.push({ type: 'hit', x: p.x, y: p.y + (g.ride.fly ? 60 : -p.z), dir: -1, knock: true, hero: true });
}

function hitThing(g, o, dmg) {
  o.hp -= dmg / TRUD[g.diff].hp;
  if (o.hp > 0) return;
  o.dead = true; g.score += o.score;
  if (g.ride.fly && o.kind !== 'kula' && ++g.ride.kills % NOZZLE_KILLS === 0) addThing(g, 'dysza', o.x, clamp(o.y, 80, 220), -1.6);
  if (o.kind !== 'kula') g.events.push({ type: 'pop', x: o.x, y: o.y - o.h / 2 });
}

function hitRideBoss(g, dmg, beam = false) {
  const b = g.ride.boss;
  if (!b || b.hp <= 0 || b.t < 60) return;
  if (b.kind === 'zus' && !b.variant) { dmg *= 0.25; g.events.push({ type: 'clank', x: b.x, y: b.y }); }
  if (b.kind === 'dzierzynski' && beam && !b.variant) { b.variant = 1; b.lit = b.t; g.events.push({ type: 'tax', text: 'MAMY GO!', x: b.x, y: b.y }); }
  if (b.kind === 'czerska' && !b.variant) { // pancerz puszcza dopiero przy otwartym szybie
    dmg *= 0.35;
    if (b.t > (b.clank || 0)) { b.clank = b.t + 60; g.events.push({ type: 'clank', text: 'CELUJ, GDY SZYB OTWARTY!', x: b.x, y: b.y }); }
  }
  const at = { x: b.x, y: b.y };
  dmg = shielded(g, b, dmg, g.ride.objs.filter(o => o.kind === 'gwiazda' && !o.dead), at);
  b.hp = Math.max(0, b.hp - dmg / TRUD[g.diff].hp); revolts(g, b, at); b.flash = 5;
  g.events.push({ type: 'bosshit', x: b.x - 30, y: b.y - b.h / 2 });
  if (b.hp === 0) { g.score += 1500; g.events.push({ type: 'boom', x: b.x, y: b.y }); clearLevel(g); }
}

const onLane = (g, kind, lane, x, vx, more = {}) => addThing(g, kind, x, laneY(lane) - (more.up || 0), vx, 0, { lane, ...more });
const warnLane = (g, lane, kind, vx) => { g.ride.warns.push({ lane, kind, vx, t: WARN }); g.events.push({ type: 'tick' }); };
// Układy na trasie: zawsze zostaje wolny pas albo da się przeskoczyć. Każdy poziom ma własną niespodziankę.
function spawnChase(g, k) {
  const x = W + 40, v = -(4 + k * 1.2 + g.level * 0.2), free = Math.floor(Math.random() * 3), r = Math.random(), rest = [0, 1, 2].filter(l => l !== free);
  const coins = (lane, n, up = () => 0) => { for (let i = 0; i < n; i++) onLane(g, 'moneta', lane, x + 20 + i * 24, v, { up: up(i) }); };
  let gap = 64;
  if (r < 0.24) { // niespodzianka poziomu
    if (g.level === 1) { for (const l of rest) onLane(g, 'lada', l, x, v); coins(free, 3); }
    else if (g.level === 2) onLane(g, 'gilotyna', free, x, v + 1, { weave: 1 });
    else if (g.level === 3) { warnLane(g, g.player.lane, 'pociag', -11); gap = 100; }
    else if (g.level === 4 && !g.ride.closed.length) { g.ride.closed.push({ lane: g.player.lane, t: 0, end: 260 }); gap = 90; }
    else if (g.level === 5) for (const l of rest) onLane(g, 'teczka', l, x + l * 30, v - 1, { up: 30 });
    else for (const l of rest) warnLane(g, l, 'pocisk', -8);
  } else if (r < 0.46) { for (const l of rest) onLane(g, Math.random() < 0.5 ? 'barierka' : 'skuter', l, x, v, { rider: RIDERS[g.level] }); coins(free, 4); }
  else if (r < 0.6) { for (const l of [0, 1, 2]) onLane(g, 'pacholek', l, x, v); coins(free, 5, i => 30 + Math.sin(i / 4 * Math.PI) * 46); } // cały rząd: skacz
  else if (r < 0.76) { onLane(g, 'rampa', free, x, v); for (const l of rest) onLane(g, 'barierka', l, x + 90, v); coins(free, 7, i => 60 + Math.sin(i / 6 * Math.PI) * 62); if (Math.random() < 0.5) onLane(g, 'bateria', free, x + 110, v, { up: 110 }); gap = 84; }
  else if (r < 0.9) { onLane(g, 'skuter', free, x, v - 0.5, { rider: RIDERS[g.level] }); onLane(g, ['teczka', 'faktura', 'teczka', 'paragraf', 'teczka', 'teczka'][g.level], rest[0], x, v - 1, { up: 20 }); }
  else onLane(g, Math.random() < 0.6 ? 'kielbasa' : 'bateria', free, x, v);
  g.ride.next = (gap - k * 8 + Math.random() * 20) / Math.sqrt(TRUD[g.diff].rate); // układy muszą dać się ominąć
}
const RIDERS = ['eurokrata', 'urzednik', 'posel', 'czerwony', 'targowiczanin', 'donosiciel'];

function spawnFlight(g, k) {
  const r = Math.random(), y = 70 + Math.random() * 140, phase = Math.floor(g.ride.t / PHASE);
  if (phase && Math.random() < 0.4) {
    if (phase === 1) for (const i of [-1, 0, 1]) addThing(g, 'dron', W + 20 + Math.abs(i) * 34, clamp(y, 110, 190) + i * 36, -1.7);
    else if (phase === 2) { const h = 80 + Math.random() * 50; addThing(g, 'wiatrak', W + 40, 262, -2, 0, { h }); addThing(g, 'balon', W + 40, 262 - h - 78, -2); addThing(g, 'wiatrak', W + 190, 262, -2, 0, { h: 200 - h }); }
    else { const gap = 80 + Math.random() * 130; for (let wy = 50; wy < 258; wy += 17) if (Math.abs(wy - gap) > 38) addThing(g, 'kula', W + 20, wy, -2.2); } // ściana z jedną luką
  } else if (g.level && Math.random() < 0.3) addThing(g, 'smog', W + 30, y, -1.4 - g.level * 0.2);
  else   if (r < 0.42) for (let i = 0; i < 5; i++) addThing(g, ['koperta', 'ogorek', 'faktura', 'paragraf', 'gazeta', 'paragraf', 'faktura'][g.level], W + 20 + i * 24, y, -2.4 - k, 0, { wave: y });
  else if (r < 0.68) addThing(g, ['dron', 'swierszcz', 'dron', 'balon', 'dron', 'balon', 'swierszcz'][g.level], W + 20, y, -1.5);
  else if (r < 0.84) addThing(g, 'wiatrak', W + 40, 262, -2, 0, { h: 90 + Math.random() * 60 });
  else addThing(g, r < 0.93 ? 'kielbasa' : 'bateria', W + 20, y, -2);
  g.ride.next = (80 - k * 26 - g.level * 4) / TRUD[g.diff].rate;
}

function aimed(g, x, y, speed, spread = 0) {
  const a = Math.atan2(g.player.y - y, g.player.x - x) + spread;
  addThing(g, 'kula', x, y, Math.cos(a) * speed, Math.sin(a) * speed);
}

// Szefowie pościgu zmieniają pasy i rzucają teczkami (odbij!), a każdy ma własną sztuczkę.
function stepLimo(g, b) {
  const r = g.ride, p = g.player, c = b.t % 480, v = -4.4;
  if (b.t === 1) b.lane = 1;
  b.y += clamp(laneY(b.lane) - b.y, -1.6, 1.6);
  if (b.t < 60) { b.x -= 2.4; return; }
  const hit = (every, at) => b.t % every === at, other = () => [0, 1, 2].filter(l => l !== p.lane);
  if (b.kind === 'zus') {
    const open = b.t % 300 < 190 ? 1 : 0; if (open !== b.variant) { b.variant = open; g.events.push({ type: 'lock', open, x: b.x, y: b.y }); }
    if (hit(210, 100)) { const free = other()[Math.floor(Math.random() * 2)]; for (const l of [0, 1, 2]) if (l !== free) onLane(g, 'lada', l, W + 40, v); }
  }
  if (b.kind === 'bismarck' && hit(200, 90)) { warnLane(g, p.lane, 'pocisk', -8); warnLane(g, other()[Math.floor(Math.random() * 2)], 'pocisk', -8); } // salwa na dwa pasy
  if (b.kind === 'robespierre' && hit(150, 70)) onLane(g, 'gilotyna', b.lane, b.x - 50, -2.8, { weave: 1 });
  if (b.kind === 'trocki' && hit(170, 80)) { warnLane(g, p.lane, 'pociag', -11); if (b.again) warnLane(g, other()[0], 'pociag', -11); }
  if (b.kind === 'katarzyna') {
    if (hit(330, 60)) { r.closed = [{ lane: p.lane, t: 0, end: 300 }]; b.mark = b.hp; g.events.push({ type: 'tax', text: 'ROZBIÓR!', x: b.x, y: b.y }); }
    if (r.closed.length && b.hp <= b.mark - REGAIN) { r.closed = []; g.events.push({ type: 'doused', text: 'ZIEMIA ODZYSKANA!', x: p.x, y: p.y }); }
  }
  if (b.kind === 'dzierzynski' && b.variant && b.t - b.lit > 300) { b.variant = 0; g.events.push({ type: 'warp', text: 'ZNIKNĄŁ!', x: b.x, y: b.y }); }
  // cofa na swoim pasie
  const target = c >= 400 && c < 450 ? 175 : 405;
  b.warn = c >= 345 && c < 400;
  b.x += clamp(target - b.x, -7, 3);
  if (c < 340 && c % 110 === 60) b.lane = Math.random() < 0.7 ? p.lane : Math.floor(Math.random() * 3);
  const every = 66 - g.level * 3;
  if (c < 340 && c % every === 30) onLane(g, 'teczka', p.lane, b.x - 50, v, { up: 30 });
}

// Sto Konkretów: każde trafienie skreśla jedną obietnicę; im mniej zostało, tym gęstszy ogień.
function stepPromises(g, b) {
  if (b.t < 60) { b.x -= 2; return; }
  b.y = 190 + Math.sin(b.t / 45) * 45;
  const x = b.x - 46, y = b.y - b.h / 2, part = b.hp / b.maxHp;
  if (part > 0.66) { if (b.t % 80 === 0) for (const s of [-0.25, 0, 0.25]) aimed(g, x, y, 2.5, s); }
  else if (part > 0.33) { if (b.t % 9 === 0) { const a = Math.PI + Math.sin(b.t / 30) * 1.1; addThing(g, 'kula', x, y, Math.cos(a) * 2.6, Math.sin(a) * 2.6); } }
  else if (b.t % 100 === 0) { // ściana z jedną luką
    const gap = 60 + Math.random() * 150;
    for (let wy = 40; wy < 262; wy += 17) if (Math.abs(wy - gap) > 32) addThing(g, 'kula', x, wy, -2.4);
  } else if (b.t % 100 === 50) aimed(g, x, y, 3);
}

// Zielony Ład w locie: wachlarz kolców i deszcz z góry.
function stepGreen(g, b) {
  if (b.t < 60) { b.x -= 2; return; }
  b.y = 190 + Math.sin(b.t / 60) * 30;
  if (b.t % 110 === 0) for (const s of [-0.4, -0.13, 0.13, 0.4]) aimed(g, b.x - 36, b.y - 70, 2.3, s);
  if (b.t % (b.hp < b.maxHp / 2 ? 38 : 60) === 0) addThing(g, 'kula', 40 + Math.random() * 280, 50, 0, 1.9);
  if (b.t % 260 === 130) addThing(g, 'wiatrak', W + 40, 262, -2, 0, { h: 90 + Math.random() * 40 });
}
// Fiskus w chmurach: spirala pocisków, drony i szarża na wysokości gracza.
function stepTaxman(g, b) {
  if (b.t < 60) { b.x -= 2; return; }
  const c = b.t % 520;
  b.warn = c > 360 && c < 410;
  if (c < 410) { b.x += clamp(420 - b.x, -3, 3); b.y += clamp((b.warn ? g.player.y + b.h / 2 : 190 + Math.sin(b.t / 50) * 40) - b.y, -2, 2); }
  else b.x += clamp((c < 455 ? 230 : 420) - b.x, -6, 4);
  if (c < 340 && b.t % (b.hp < b.maxHp / 2 ? 11 : 16) === 0) { const a = Math.PI + Math.sin(b.t / 37) * 1.2; addThing(g, 'kula', b.x - 36, b.y - b.h / 2, Math.cos(a) * 2.4, Math.sin(a) * 2.4); }
  if (c === 200) addThing(g, 'dron', W + 20, 70 + Math.random() * 120, -1.5);
}
// Federacja: dopóki krążą gwiazdy, Spinelli jest nietykalny.
function stepStars(g, b) {
  if (b.t < 60) { b.x -= 2; return; }
  b.y = 185 + Math.sin(b.t / 50) * 35;
  if (b.t % 760 === 60) for (let i = 0; i < 6; i++) addThing(g, 'gwiazda', b.x, b.y, 0, 0, { orbit: i * Math.PI / 3 });
  if (b.t % 120 === 0) for (const s of [-0.2, 0.2]) aimed(g, b.x - 30, b.y - 60, 2.5, s);
  if (b.t % 330 === 200) for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + (i + 0.5) * Math.PI / 9; addThing(g, 'kula', b.x - 20, b.y - 50, Math.cos(a) * 2, Math.sin(a) * 2); }
}
// Gwiazda śmierci z Czerskiej: ostrzał gazetami, namierzanie, superlaser, a po nim otwarty szyb wentylacyjny.
const STAR = { cycle: 430, warn: 210, lock: 265, fire: 295, end: 335 }, STAR_MID = 62, STAR_BEAM = 17;
function stepStar(g, b) {
  if (b.t < 60) { b.x -= 2; b.variant = 0; return; }
  const p = g.player, c = (b.t - 60) % STAR.cycle;
  b.warn = c >= STAR.warn && c < STAR.fire; b.beam = c >= STAR.fire && c < STAR.end;
  b.variant = c >= STAR.fire ? 1 : 0;
  if (c < STAR.warn) b.y += clamp(185 + Math.sin(b.t / 55) * 30 - b.y, -2, 2);
  else if (c < STAR.lock) b.y += clamp(p.y + STAR_MID - b.y, -2.4, 2.4);
  if (c < STAR.warn && c % (b.hp < b.maxHp / 2 ? 34 : 48) === 20) { const a = Math.atan2(p.y - b.y + STAR_MID, p.x - b.x); addThing(g, 'gazeta', b.x - 50, b.y - STAR_MID, Math.cos(a) * 2.7, Math.sin(a) * 2.7); }
  if (c === STAR.fire) g.events.push({ type: 'laser' }, { type: 'tax', text: 'SZYB OTWARTY!', x: b.x - 20, y: b.y });
  if (b.beam && Math.abs(p.y - (b.y - STAR_MID)) < STAR_BEAM) hurtRider(g, 20);
  if (c === 380) addThing(g, 'dron', W + 20, 70 + Math.random() * 120, -1.6);
}
// Wieża Babel w chmurach: sypie coraz gęściej, im mniej pięter zostało, i odwraca stery.
function stepTower(g, b) {
  if (b.t < 60) { b.x -= 2; b.variant = 0; return; }
  const floor = Math.min(FLOORS_UP - 1, Math.floor((1 - b.hp / b.maxHp) * FLOORS_UP));
  if (floor > b.variant) { b.variant = floor; g.events.push({ type: 'floor', x: b.x, y: b.y }); }
  b.y = 195 + Math.sin(b.t / 55) * 32;
  if (b.t % 480 === 240) { g.mix = 170; g.events.push({ type: 'mix', x: b.x, y: b.y }); }
  if (b.t % (26 - floor * 3) === 0 && !g.mix) { const a = Math.PI + Math.sin(b.t / 41) * 1.1; for (const s of [0, 0.5]) addThing(g, 'kula', b.x - 38, b.y - 60, Math.cos(a + s) * 2.3, Math.sin(a + s) * 2.3); }
  if (b.t % 110 === 50) aimed(g, b.x - 38, b.y - 90, 2.6);
}
// Davos: odlicza do resetu; 15 obrażeń w trakcie odliczania go przerywa, inaczej leczy się i strzela dookoła.
const RESET_NEED = 15;
function stepDavos(g, b) {
  if (b.t < 60) { b.x -= 2; return; }
  const c = b.t % 460, x = b.x - 30, y = b.y - 55;
  b.y = 190 + Math.sin(b.t / (c > 240 ? 26 : 48)) * 42;
  if (c === 240) { b.mark = b.hp; g.events.push({ type: 'tax', text: 'RESET ZA 3 SEKUNDY! STRZELAJ!', x: b.x - 90, y: b.y }); }
  if (c === 420) {
    if (b.mark - b.hp >= RESET_NEED) g.events.push({ type: 'parry', text: 'RESET PRZERWANY!', x: b.x - 60, y: b.y });
    else { b.hp = Math.min(b.maxHp, b.hp + 30); g.events.push({ type: 'quake' }); for (let i = 0; i < 11; i++) { const a = Math.PI / 2 + (i + 0.5) * Math.PI / 11; addThing(g, 'kula', x, y, Math.cos(a) * 2.2, Math.sin(a) * 2.2); } }
  }
  if (c < 240 && b.t % 62 === 0) for (const s of [-0.24, 0, 0.24]) aimed(g, x, y, 2.5, s);
  if (b.t % 210 === 100) addThing(g, 'swierszcz', W + 20, 80 + Math.random() * 120, -2);
}
const RIDE_STEP = { babel: stepTower, reset: stepDavos, czerska: stepStar, spinelli: stepStars, konkrety: stepPromises, zielony: stepGreen, fiskus: stepTaxman };

// Zapowiedziane strzały i pociągi, zamknięte pasy i Korwin, który na chwilę przejmuje sprzątanie drogi.
function stepRoad(g) {
  const r = g.ride, p = g.player;
  for (const w of r.warns) if (--w.t === 0) { onLane(g, w.kind, w.lane, W + 60 + THINGS[w.kind].w / 2, w.vx, w.kind === 'pocisk' ? { up: 20 } : {}); g.events.push({ type: 'whoosh' }); }
  r.warns = r.warns.filter(w => w.t > 0);
  for (const c of r.closed) if (++c.t > WARN + 15 && c.lane === p.lane && c.t % 30 === 0) hurtRider(g, 8);
  r.closed = r.closed.filter(c => c.t < c.end);
  if (!r.ally && (r.boss ? r.boss.t === 700 : r.t > 1250 && r.t < 1254)) { r.ally = { x: -70, lane: (p.lane + 1) % 3, y: laneY((p.lane + 1) % 3), t: 0 }; g.events.push({ type: 'korwin', x: 60, y: p.y }); }
  const a = r.ally; if (!a) return;
  a.t++; a.x += a.t < 360 ? clamp(230 - a.x, -2, 2) : 5;
  a.y += clamp(laneY(a.lane) - a.y, -2, 2);
  const o = r.objs.find(o => o.hp && !o.back && !o.dead && o.x > a.x && o.x < a.x + 110);
  if (o) { if (o.lane !== undefined) a.lane = o.lane; if (a.t % 12 === 0) hitThing(g, o, 20); }
  if (a.t === 200) onLane(g, 'kielbasa', p.lane, W + 30, -3);
  if (r.boss && a.t % 90 === 60) hitRideBoss(g, 8);
  if (a.x > W + 90) r.ally = null;
}

// Postacie z tła: raz na poziom Skalik przelatuje samolotem, a Fritz mija drogę ciężarówką; zrzucają jedną rzecz i nie walczą.
const CAMEO = { from: 800, speed: 1.5, drop: 200 };
function stepCameo(g) {
  const r = g.ride;
  if (!r.cameo && !r.boss && r.t > CAMEO.from && r.t < rideLen(g) - 600) { r.cameo = { x: -90, t: 0 }; g.events.push({ type: 'cameo' }); }
  const c = r.cameo; if (!c || c.x > W + 150) return;
  c.t++; c.x += CAMEO.speed;
  if (c.t === CAMEO.drop) r.fly ? addThing(g, 'bateria', c.x, 158, -0.5, 0.35) : onLane(g, 'kielbasa', g.player.lane, c.x, -1.5);
}

function stepRide(g, inp) {
  const p = g.player, r = g.ride, k = Math.min(1, r.t / rideLen(g));
  r.t++; p.t++;
  r.dist += r.boss ? 5 : 4 + k * 1.4;
  p.safe = Math.max(0, p.safe - 1); p.flash = Math.max(0, p.flash - 1);
  r.beam = Math.max(0, r.beam - 1); r.swing = Math.max(0, r.swing - 1); r.gun = Math.max(0, r.gun - 1);
  g.energy = Math.min(100, g.energy + 0.1);

  if (r.fly && !r.boss && r.t % PHASE === 1 && PHASES[r.t / PHASE | 0]) g.events.push({ type: 'rule', text: PHASES[r.t / PHASE | 0] });
  if (g.mix > 0) { g.mix--; inp = { ...inp, x: -inp.x, y: -inp.y, mouse: inp.mouse && { x: inp.mouse.x, y: 296 - inp.mouse.y } }; }

  // sterowanie
  const aim = r.fly && inp.mouse, drift = (to, at) => clamp(to - at, -3.4, 3.4);
  p.x = clamp(p.x + (aim ? drift(aim.x, p.x) : inp.x * 2.6), 34, r.fly ? 300 : 230);
  if (r.fly) {
    p.y = clamp(p.y + (aim ? drift(aim.y, p.y) : inp.y * 2.6), 60, 236);
    if ((inp.hitHeld || inp.foam) && r.gun === 0) { r.gun = 9; for (const [dy, vy] of NOZZLES[g.hot ? 2 : r.power]) r.shots.push({ x: p.x + 46, y: p.y + dy, vy }); g.events.push({ type: 'pew' }); }
  } else {
    const tap = Math.sign(inp.y || 0); // jedno wciśnięcie to jeden pas
    if (tap && tap !== r.tap && p.lane + tap >= 0 && p.lane + tap < 3) { p.lane += tap; g.events.push({ type: 'whoosh' }); }
    r.tap = tap; p.y += clamp(laneY(p.lane) - p.y, -4, 4);
    if (r.turbo > 0) { r.turbo--; r.t += r.boss ? 0 : 1; r.dist += 4; }
    stepRoad(g);
    if (inp.jump && p.z === 0) { p.vz = 5.2; g.events.push({ type: 'jump' }); }
    if (p.z === 0) r.stomps = 0;
    p.z = Math.max(0, p.z + p.vz); p.vz = p.z > 0 ? p.vz - 0.25 : 0;
    const glide = !!inp.foam && p.z > 0 && p.vz < 0 && g.foam > 0; // piana wydłuża skok
    if (glide) { p.vz = Math.max(p.vz, -0.9); g.foam = Math.max(0, g.foam - 1.5); g.events.push({ type: 'puff', x: p.x, y: p.y - p.z }); } else if (p.z === 0 && inp.foam && g.foam > 0) { // strumień zmiata to, co da się zniszczyć
      g.foam = Math.max(0, g.foam - 1.5); g.events.push({ type: 'foam', x: p.x, y: p.y, dir: 1, t: r.t });
      if (r.t % 6 === 0) for (const o of r.objs) if (o.hp && !o.back && o.x > p.x && o.x < p.x + 150 && Math.abs(o.y - p.y) < 90) hitThing(g, o, 4);
    } else if (p.z === 0 && !inp.foam) g.foam = Math.min(100, g.foam + 0.4);
    if (inp.hit && r.swing === 0) { r.swing = 18; r.struck = false; g.events.push({ type: 'swing', x: p.x + 40, y: p.y - p.z, dir: 1 }); }
  }
  const box = riderBox(g), b = r.boss, eyeY = p.y + EYE_FLY.y;
  if ((inp.laser || (r.fly && inp.jump)) && r.beam === 0) {
    if (g.energy < laserCost(g)) g.events.push({ type: 'empty' });
    else {
      g.energy -= laserCost(g); r.beam = 18; g.events.push({ type: 'laser' });
      for (const o of r.objs) if (o.hp && o.x > p.x && (r.fly || inLane(g, o)) && (!r.fly || Math.abs(o.y - o.h / 2 - eyeY) < o.h / 2 + 10)) hitThing(g, o, 40);
      if (b && (r.fly ? eyeY < b.y && eyeY > b.y - b.h : inLane(g, b))) hitRideBoss(g, r.fly ? 8 + 2 * g.perks.laser : 30 + 8 * g.perks.laser, true);
    }
  }
  if (r.swing > 5 && r.swing < 15) {
    for (const o of r.objs) if (o.hp && !o.back && inLane(g, o) && o.x > p.x - 8 && o.x - o.w / 2 < p.x + 72 && o.y > box.t - 20 && o.y - o.h < box.b) {
      if (b && o.kind === 'teczka') { o.back = true; o.vx = 8; g.events.push({ type: 'pop', x: o.x, y: o.y }); }
      else hitThing(g, o, 20);
    }
    if (b && !r.struck && inLane(g, b) && b.x - b.w / 2 < p.x + 72) { r.struck = true; hitRideBoss(g, 14 * meleeMul(g)); }
  }
  for (const s of r.shots) {
    s.x += 7; s.y += s.vy;
    const o = r.objs.find(o => o.hp && !o.dead && o.kind !== 'kula' && Math.abs(o.x - s.x) < o.w / 2 + 6 && s.y > o.y - o.h - 6 && s.y < o.y + 6);
    if (o) { s.dead = true; hitThing(g, o, 6 * meleeMul(g)); }
    else if (b && s.x > b.x - b.w / 2 && s.y < b.y && s.y > b.y - b.h) { s.dead = true; hitRideBoss(g, meleeMul(g)); }
  }
  r.shots = r.shots.filter(s => !s.dead && s.x < W + 10);

  // świat
  stepCameo(g);
  if (b) {
    b.t++; b.flash = Math.max(0, b.flash - 1);
    (RIDE_STEP[b.kind] || stepLimo)(g, b);
    if (b.t >= 60 && (r.fly || inLane(g, b)) && touches(box, b)) hurtRider(g, 16);
    if (b.t % 420 === 0) r.fly ? addThing(g, b.t % 840 ? 'bateria' : 'kielbasa', W + 20, 150, -3) : onLane(g, b.t % 840 ? 'bateria' : 'kielbasa', Math.floor(Math.random() * 3), W + 20, -3);
  } else if (r.t > rideLen(g)) {
    if (!r.objs.length) {
      const boss = RIDE_BOSS[STAGES[g.stage].mode][g.level];
      r.boss = { ...boss, maxHp: boss.hp, x: W + (r.fly ? 60 : 90), y: r.fly ? 190 : GROUND, t: 0, flash: 0, variant: boss.kind === 'dzierzynski' ? 0 : 1 };
      g.events.push({ type: 'boss', kind: r.boss.kind });
    }
  } else if (--r.next <= 0) (r.fly ? spawnFlight : spawnChase)(g, k);

  if (b ? b.t % 900 === 300 : r.t < rideLen(g) - 200 && r.t % 1200 === 600) addThing(g, 'grochowka', W + 30, r.fly ? 140 : GROUND - 20, -3);

  for (const o of r.objs) {
    o.t++; o.x += o.vx; o.y += o.vy;
    if (o.bounce) { o.vy += 0.22; if (o.y >= GROUND) { o.y = GROUND; o.vy = -3.4; } }
    if (o.kind === 'smog') o.y += clamp(g.player.y + 14 - o.y, -0.5, 0.5);
    if (o.orbit !== undefined && b) { o.orbit += 0.025; o.x = b.x - 6 + Math.cos(o.orbit) * 62; o.y = b.y - 40 + Math.sin(o.orbit) * 66; }
    if (o.wave) o.y = o.wave + Math.sin(o.x / 38) * 30;
    if (o.kind === 'dron' && o.t % 90 === 50) aimed(g, o.x, o.y, 2.4);
    if (o.back) { if (b && o.x > b.x - 40) { o.dead = true; hitRideBoss(g, 16 * meleeMul(g)); } continue; }
    if (o.weave && o.t % 46 === 0) { if (o.lane + o.weave < 0 || o.lane + o.weave > 2) o.weave = -o.weave; o.lane += o.weave; }
    if (o.weave) o.y += clamp(laneY(o.lane) - o.y, -3, 3);
    if (r.fly && o.dmg && !o.dead && !o.grazed && p.safe === 0 && touches({ l: box.l, r: box.r, t: box.t - GRAZE, b: box.b + GRAZE }, o) && !touches(box, o)) { // muśnięcie ładuje laser
      o.grazed = true; g.energy = Math.min(100, g.energy + 5); g.score += 20; g.events.push({ type: 'graze', x: p.x + 20, y: o.y - o.h / 2 });
    }
    if (o.dead || (!r.fly && !inLane(g, o)) || !touches(box, o)) continue;
    if (o.nozzle) { o.dead = true; r.power = Math.min(2, r.power + 1); g.events.push({ type: 'boost', text: 'MOCNIEJSZY STRUMIEŃ!', x: p.x, y: p.y + 60 }); continue; }
    if (!r.fly && o.dmg && p.vz < 0 && p.z > p.y - o.y + o.h * 0.45 && !NO_STOMP.includes(o.kind)) { // naskok z góry; trzy bez lądowania dają turbo
      o.dead = true; p.vz = 4.6; g.energy = Math.min(100, g.energy + 8); g.score += 50 * ++r.stomps;
      const turbo = r.stomps % 3 === 0; if (turbo) r.turbo = TURBO;
      g.events.push({ type: 'pop', x: o.x, y: o.y - o.h / 2 }, { type: 'tax', text: turbo ? 'TURBO!' : 'HOP!', x: p.x, y: p.y - p.z }); continue;
    }
    if (o.ramp) { if (p.z === 0) { p.vz = 7.2; p.z = 0.1; g.events.push({ type: 'jump' }); } continue; }
    if (o.coin) { o.dead = true; g.score += 10; g.events.push({ type: 'coin' }); if (++r.coins % TURBO_COINS === 0) { r.turbo = TURBO; g.events.push({ type: 'tax', text: 'TURBO!', x: p.x, y: p.y }); } continue; }
    if (o.heal || o.charge) {
      o.dead = true;
      if (o.heal) p.hp = Math.min(p.maxHp, p.hp + o.heal); else g.energy = Math.min(100, g.energy + o.charge);
      g.events.push({ type: 'eat', x: p.x, y: p.y + (r.fly ? 60 : 0) });
      if (o.soup) suitUp(g);
    } else if (g.hot || r.turbo) { // strażak i turbo taranuje przeszkody
      o.dead = true; g.score += o.score || 20; g.events.push({ type: 'pop', x: o.x, y: o.y - Math.min(o.h, 60) / 2 });
    } else { if (o.hp) o.dead = true; hurtRider(g, o.dmg); }
  }
  r.objs = r.objs.filter(o => !o.dead && o.x > -60 - o.w && o.x < W + 340 && o.y > -20 && o.y < H + 30);
  if (p.hp <= 0 && g.state === 'play') { g.state = 'over'; g.events.push({ type: 'over' }); }
}
