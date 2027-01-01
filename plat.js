// Platformówka. Poziom skleja się z klocków po 11 wierszy. Bez DOM.
// c krucha płytka (spada po chwili), > < taśma, d dron, i śledczy (skacze), h granatnik (szarżuje), Y szef Zielony Ład
// a agitator, m winda w bok, n winda w pionie, y szef Trocki, q szef Spinelli
// r ryś w owczej skórze (rzuca się z bliska)
// # grunt, B cegła, ? blok z nagrodą, U zużyty, = półka (wejście od dołu), p rura, ^ pinezki
// % szafa z aktami, * lód (pęka od ciosu i lasera), | brama (czeka na zerwanie tez), b bezpiecznik, j sopel, K teza, x szef Lenin, u szef Luter
// X ściana do wspinania, R i N bloki, które zmieniają się miejscami przy każdym skoku (tileAt pokazuje tylko te, które akurat są)
// Litery wrogów to role; kto w nich gra, mówi CAST_PLAT (co dwa poziomy inna obsada).
// e zwykły, v twardy, a i r i w z pomocników, k KSeF (strzela), g roślina w rurze, f koperta, o moneta, s sprężyna, F meta, Z szef
const TILE = 24, ROWS = 11, PLAT_G = 0.36, JUMP_V = 9; // skok sięga czterech kafli
const FLAT = ['################', '################'];
const CHUNKS = {
  A: ['', '', '', '', '', '', '     ooo        ', '', '', ...FLAT],
  B: ['', '', '', '', '', '   B?B  ?       ', '', '', '          e     ', ...FLAT],
  C: ['', '', '', '', '', '      ooo       ', '     o   o      ', '', '            e   ', '######   #######', '######   #######'],
  D: ['', '', '', '', '        oo      ', '', '        ##      ', '       ####     ', '      ######  v ', ...FLAT],
  E: ['', '', '', '', '         o      ', '     o  ===     ', '', '    ===     o   ', '', '###         ####', '###         ####'],
  F: ['', '', '', '', '          f     ', '     ?          ', '             f  ', '', '        e       ', ...FLAT],
  K: ['', '', '', '', '', '   ?            ', '          k     ', '         ###    ', '         ###    ', ...FLAT],
  P: ['', '', '', '', '', '        oo      ', '    g       g   ', '    pp      pp  ', '    pp      pp  ', ...FLAT],
  S: ['', '', '', '', '', '     oo   oo    ', '', '', '     ^^   ^^    ', ...FLAT],
  T: ['', '      ooo       ', '', '         ##     ', '         ##     ', '         ##     ', '         ##     ', '         ##     ', '        s##   e ', ...FLAT],
  w: ['', '', '', '', '', '    oo  ?  oo   ', '', '', '      w      w  ', ...FLAT],
  M: ['', '', '', '', '', '        F       ', '', '', '', ...FLAT],
  G: ['', '', '', '', '', '', '     o o o o    ', '', '', '###cccccccccc###', '###          ###'],
  H: ['', '', '', '', '', '   ?    o  o    ', '', '', '          h     ', '##>>>>>><<<<<<##', FLAT[0]],
  I: ['', '', '', '    d     d     ', '', '  ?     ?       ', '', '', '            i   ', ...FLAT],
  J: ['', '', '', '', '', '      oooo      ', '', '      <<<<      ', '', '####        ####', '####        ####'],
  L: ['', '    ooo  ooo    ', '', '   ====  ====   ', '', '       ==       ', '', '   ===    ===   ', '      i      e  ', ...FLAT],
  O: ['', '', '', '', '', '       oo       ', '      g     g   ', '      pp    pp  ', '  ^^  pp ^^ pp  ', ...FLAT],
  Q: ['', '', '', '', '', '    o   o   o   ', '', '', '', '##  cc  cc  cc##', '##            ##'],
  R: ['', '', '', '', '', '', '     ====            ====       ', '', '                    Y           ', '#'.repeat(32), '#'.repeat(32)],
  V: ['', '', '', '', '', '', '       oo       ', '', '        m       ', '####        ####', '####        ####'],
  W: ['', '', '', '      o         ', '           o    ', '', '', '     n     n    ', '', '###          ###', '###          ###'],
  N: ['', '', '', '', '', '  ?    ooo   ?  ', '', '', '     a     a   a', ...FLAT],
  Z: ['', '', '', '', '', '', '    ooo   ooo   ', '', '      r     r  r', ...FLAT],
  U: ['', '', '', '', '    o o o o     ', '   ==     ==    ', '  o o     o o   ', '', '       r    e   ', ...FLAT],
  X: ['', '', '', '', '', '', '     ====            ====       ', '', '                    Z           ', '#'.repeat(32), '#'.repeat(32)],
  // lot na gaśnicy: szafy z góry i z dołu
  1: ['       %%       ', '       %%       ', '       %%       ', '', '  o  o    o  o  ', '', '', '       %%       ', '       %%       ', ...FLAT],
  2: ['       %%       ', '       %%       ', '       %%       ', '       %%       ', '       %%       ', '', '  o  o oo o  o  ', '', '            e   ', ...FLAT],
  3: ['', '', '  o  o oo o  o  ', '', '', '       %%       ', '       %%       ', '       %%       ', '       %%       ', ...FLAT],
  4: ['           %%   ', '           %%   ', '   oo      %%   ', '           %%   ', '', '   %%           ', '   %%      oo   ', '   %%           ', '   %%           ', ...FLAT],
  5: ['', '', '     d          ', '  o o o   o o   ', '', '            d   ', '  ?             ', '         f      ', '', ...FLAT],
  6: ['  %%%%%%%%%%%%  ', '  %%%%%%%%%%%%  ', '  %%%%%%%%%%%%  ', '', '', '   o o o o o o  ', '', '', '  ^^^^^^^^^^^^  ', ...FLAT],
  // lód
  a: ['', '', '    j    j   j  ', '', '', '', '   o    o    o  ', '', '            e   ', ...FLAT],
  b: ['', '', '', '      o     o   ', '', '      *     *   ', '      *     *   ', '      *     *   ', '      *  i  *   ', ...FLAT],
  c: ['', '', '         j      ', '', '', '     o    o     ', '', '', '', '####   ###   ###', '####   ###   ###'],
  // ciemność
  d: ['', '', '', '', '', '      ?  ?      ', '', '', '    b      e    ', ...FLAT],
  // klucze i bramy
  7: ['', '       K        ', '', '     =====      ', '', '', '  ===     ===   ', '', '        a       ', ...FLAT],
  8: ['', '', '', '     K          ', '', '', '    g       g   ', '    pp      pp  ', '    pp ^^^  pp  ', ...FLAT],
  9: ['          |     ', '          |     ', '          |     ', '          |     ', '          |     ', '          |     ', '          |     ', '          |     ', '          |  a  ', ...FLAT],
  0: ['', '', '', '', '        B K B   ', '        =====   ', '   ===          ', '', '            r   ', ...FLAT],
  // wślizg i wspinaczka
  k: [...Array(8).fill('     ######     '), '       oo       ', ...FLAT],
  e: ['', '', '', '', ...Array(4).fill('   XXXX   XXXX  '), '    o   e       ', ...FLAT],
  h: ['', '       oo       ', '', ...Array(6).fill('       XX       '), ...FLAT],
  // barwy: skok zamienia bloki
  g: ['', '', '', '', '', '      o  o      ', '', '', '', '####RRR NNN#####', '####       #####'],
  i: ['', '', '', '', ...Array(5).fill('    R     N     '), ...FLAT],
  j: ['', '', '       NN       ', '      oooo      ', '', '           RR   ', '   RR           ', '', '        v       ', ...FLAT],
  // rynek: skok w powietrzu za monetę
  m: ['', '', '', '', '', ' oo          oo ', '', '       oo       ', '', '####        ####', '####        ####'],
  n: ['', '      ooooo     ', '', '', '     XXXXXX     ', '', '  o             ', '', '          e     ', ...FLAT],
  f: ['', '', '', '       K        ', '', '', '     o o o o    ', '', '', '####cccccccc####', '####        ####'],
};
const LEVELS = [
  'ABkCBPhCSDEkFBM', 'APEwkVShCTHeNt',         // zwykła platformówka, Trocki
  'AdOPkFwICdZhTEdSOM', 'ACdGkEJdIhZLdR',     // ciemność, Zielony Ład
  'A15243515462435M', 'A25134652X',  // lot na gaśnicy, Fiskus
  'AabCckaNbGcDhabcVaM', 'AbackWabcNal',    // lód, Lenin
  'A7w90I89f7Z9khM', 'A0J79hfU89u',         // klucze i bramy, Luter
  'AUFNSkCUDGBIUHEwkJUOLM', 'AUVkDWFHUwSs', // ogień, Spinelli
  'AgBiDkjgeShiVgjNiM', 'AigBjkhigPjo', // barwy, Katarzyna
  'AmBnkSmhDnGmeNM', 'AmnhkmPnVmep', // rynek z Korwinem, Dzierżyński
];
const SALT = 70; // ucieczka przed ścianą ognia; kto idzie w lewo, zamienia się w słup soli
for (const [id, boss] of Object.entries({ t: 'y', s: 'q', l: 'x', u: 'u', o: 'C', p: 'D' })) CHUNKS[id] = CHUNKS.R.map(r => r.replace('Y', boss)); // areny szefów
const CRITTERS = {
  e: { kind: 'eurokrata', w: 20, h: 46, hp: 20, dmg: 12, score: 100, vx: -0.8 },
  v: { kind: 'posel', w: 20, h: 46, hp: 40, dmg: 12, score: 200, vx: -1.2 },
  k: { kind: 'ksef', w: 26, h: 40, hp: 30, dmg: 10, score: 250, vx: 0 },
  g: { kind: 'roslina', w: 26, h: 0, hp: 20, dmg: 10, score: 150, vx: 0 },
  f: { kind: 'koperta', w: 20, h: 14, hp: 6, dmg: 8, score: 50, vx: -1.3 },
  o: { kind: 'moneta', w: 14, h: 16 },
  s: { kind: 'sprezyna', w: 22, h: 14 },
  F: { kind: 'meta', w: 10, h: 96 },
  d: { kind: 'dron', w: 28, h: 16, hp: 12, dmg: 8, score: 150, vx: 0 },
  i: { kind: 'sledczy', act: 'hop', w: 20, h: 46, hp: 40, dmg: 12, score: 200, vx: -1 },
  h: { kind: 'granatnik', w: 20, h: 34, hp: 10, dmg: 18, score: 200, vx: -2 },
  a: { kind: 'agitator', w: 20, h: 46, hp: 30, dmg: 10, score: 150, vx: -1.1 },
  w: { kind: 'kolchoz', act: 'rzut', w: 22, h: 46, hp: 40, dmg: 12, score: 200, vx: -0.7 },
  r: { kind: 'rys', w: 26, h: 26, hp: 40, dmg: 12, score: 250, vx: -0.4 },
  m: { kind: 'winda', w: 58, h: 10 },
  n: { kind: 'winda', w: 58, h: 10, up: true },
  y: { kind: 'trocki', boss: true, w: 26, h: 76, hp: 150, dmg: 12, score: 3000, vx: 0 },
  q: { kind: 'spinelli', boss: true, w: 28, h: 78, hp: 140, dmg: 12, score: 3000, vx: 0 },
  b: { kind: 'bezpiecznik', w: 24, h: 30 },
  j: { kind: 'sopel', w: 12, h: 24, hp: 1, dmg: 10, score: 20, vx: 0 },
  K: { kind: 'teza', w: 20, h: 20 },
  x: { kind: 'lenin', boss: true, w: 28, h: 78, hp: 100, dmg: 10, score: 3000, vx: 0, variant: 0, crack: 0, clock: 0 },
  u: { kind: 'luter', boss: true, w: 28, h: 78, hp: 150, dmg: 12, score: 3000, vx: 0 },
  C: { kind: 'katarzyna', boss: true, w: 30, h: 78, hp: 160, dmg: 12, score: 3000, vx: 0, cuts: 0, lost: 0 },
  D: { kind: 'dzierzynski', boss: true, w: 26, h: 78, hp: 130, dmg: 12, score: 3000, vx: 0, variant: 0, clock: 0 },
  E: { kind: 'babel', boss: true, w: 44, h: 84, hp: 260, dmg: 14, score: 5000, vx: 0, variant: 0 },
  Y: { kind: 'zielony', boss: true, w: 50, h: 84, hp: 160, dmg: 14, score: 2000, vx: 0 },
  Z: { kind: 'fiskus', boss: true, w: 56, h: 92, hp: 220, dmg: 16, score: 3000, vx: 0 },
};

function initPlat(g) {
  const rows = g.castle ? castleRows(g) : Array.from({ length: ROWS }, () => ''), things = [], room = g.castle && roomOf(g);
  const cast = CAST_PLAT[room ? room.cast : g.level >> 1], rule = room ? room.rule || '' : RULES[g.level], set = room ? { ...CRITTERS, ...THING_CASTLE } : CRITTERS;
  if (!room) for (const id of LEVELS[g.level]) {
    const c = CHUNKS[id], width = c[ROWS - 1].length;
    c.forEach((row, y) => { rows[y] += row.padEnd(width); });
  }
  const tiles = rows.map((row, cy) => [...row].map((ch, cx) => {
    if (!set[ch]) return ch;
    const c = { ...set[ch], ...(cast[ch] && { kind: cast[ch] }) };
    things.push({ ...c, cx, cy, maxHp: c.hp, x: (cx + 0.5) * TILE + (ch === 'g' ? TILE / 2 : 0), y: (cy + 1) * TILE, vy: 0, t: 0, baseX: (cx + 0.5) * TILE, baseY: (cy + 1) * TILE });
    return ' ';
  }));
  if (rule === 'lot') for (const o of things) if (o.boss) o.hp = o.maxHp = 140; // w locie trudniej go trafić
  const gates = tiles[0].flatMap((ch, x) => ch === '|' ? [x] : []);
  if (room) for (const o of things) if (o.kind === 'trocki') { o.hp = o.maxHp = 80; o.dmg = 8; o.pace = 0.75; } // pierwszy szef zamku: bohater ma tylko gaśnicę
  g.plat = { rule, light: 0, slide: 0, gates, keys: 0, allKeys: things.filter(o => o.kind === 'teza').length, tiles, crumble: {}, things, width: tiles[0].length * TILE, coins: g.plat?.coins || 0, bumps: 0, fire: -380, age: 0, back: 0, salt: 0, swing: 0, beam: 0, hover: false, safeX: 40, arena: null, swap: false, slip: 0, cut: 0 };
  g.cam = 0; g.boss = null;
  Object.assign(g.player, { variant: room ? g.castle.who : rule === 'rynek' ? 1 : 0, lift: null, x: 40, y: 9 * TILE, vx: 0, vy: 0, z: 0, ground: true, state: 'idle', face: 1 });
}

const isSolid = ch => '#B?Up><c%*|XRNO/&'.includes(ch) && ch !== '';
function tileAt(pl, cx, cy) {
  if (cx < 0 || cx >= pl.tiles[0].length) return '#';
  const ch = cy < 0 || cy >= ROWS ? ' ' : pl.tiles[cy][cx];
  return ch === (pl.swap ? 'R' : 'N') ? ' ' : ch;
}
function blocked(pl, b) {
  for (let cy = Math.floor((b.y - b.h + 1) / TILE); cy <= Math.floor((b.y - 1) / TILE); cy++)
    for (let cx = Math.floor((b.x - b.w / 2) / TILE); cx <= Math.floor((b.x + b.w / 2 - 0.01) / TILE); cx++) if (isSolid(tileAt(pl, cx, cy))) return true;
  return false;
}

// Ruch z kolizjami osobno w poziomie i pionie. b.wall i b.bump mówią, w co uderzył.
function moveBody(pl, b) {
  b.wall = false; b.bump = null; b.ground = false;
  b.x += b.vx;
  if (blocked(pl, b)) { b.x -= b.vx; b.wall = true; }
  const old = b.y;
  b.vy = Math.min(9, b.vy + PLAT_G); b.y += b.vy;
  const l = Math.floor((b.x - b.w / 2) / TILE), r = Math.floor((b.x + b.w / 2 - 0.01) / TILE);
  const row = Math.floor((b.vy >= 0 ? b.y - 0.01 : b.y - b.h) / TILE);
  let hit = null;
  for (let cx = l; cx <= r; cx++) {
    const ch = tileAt(pl, cx, row), solid = isSolid(ch) || (ch === '=' && b.vy >= 0 && old <= row * TILE + 0.01);
    if (solid && (hit === null || Math.abs((cx + 0.5) * TILE - b.x) < Math.abs((hit + 0.5) * TILE - b.x))) hit = cx;
  }
  if (hit === null) return;
  if (b.vy >= 0) { b.y = row * TILE; b.ground = true; } else { b.y = (row + 1) * TILE + b.h; b.bump = [hit, row]; }
  b.vy = 0;
}

function hurtPlat(g, dmg, dir) {
  const p = g.player;
  if (p.safe > 0 || p.hp <= 0) return;
  p.hp = Math.max(0, p.hp - suitTakes(g, dmg)); p.safe = 75; p.flash = 6; p.vy = -4; p.push = dir * 3;
  g.events.push({ type: 'hit', x: p.x, y: p.y + 45, dir, knock: true, hero: true });
}
function hitCritter(g, o, dmg) {
  if (o.boss && o.flash) return; // szef: chwila odporności po ciosie
  const at = { x: o.x, y: o.y + 50 };
  o.hp -= shielded(g, o, dmg, g.plat.things.filter(f => f.kind === 'federalista' && f.x > g.plat.arena), at) / TRUD[g.diff].hp;
  revolts(g, o, at); o.flash = o.boss ? 30 : 6;
  g.events.push({ type: 'bosshit', x: o.x, y: o.y - o.h / 2 });
  if (o.hp > 0) return;
  o.dead = true; g.score += o.score;
  g.events.push({ type: 'pop', x: o.x, y: o.y - o.h / 2 });
  if (QUIP_KINDS.includes(o.kind)) g.events.push({ type: 'quip', kind: o.kind, x: o.x, y: o.y + 50 });
  if (o.boss) { g.events.push({ type: 'boom', x: o.x, y: o.y }); if (g.castle) bossDown(g, o); else clearLevel(g); }
  else if (g.castle && o.score >= 100) g.plat.things.push({ kind: 'moneta', w: 14, h: 16, x: o.x, y: o.y - 6, t: 0 });
}
const QUIP_KINDS = Object.keys(KINDS).filter(k => k !== 'drzwi');
const overlap = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && a.y > b.y - b.h && a.y - a.h < b.y;

function bumpTile(g, [cx, cy]) {
  const pl = g.plat, ch = pl.tiles[cy][cx], x = (cx + 0.5) * TILE, y = cy * TILE;
  if (ch === 'B') { pl.tiles[cy][cx] = ' '; g.score += 10; g.events.push({ type: 'pop', x, y: y + 12 }); }
  if (ch === '?') {
    pl.tiles[cy][cx] = 'U';
    const kind = ['moneta', 'grochowka', 'kielbasa', 'bateria'][pl.bumps++ % 4];
    pl.things.push({ kind, x, y, w: 22, h: 20, vx: 0, vy: 0, t: 0 }); g.events.push({ type: 'coin' });
  }
  for (const o of pl.things) if (o.hp && Math.abs(o.x - x) < 24 && Math.abs(o.y - y) < 3) hitCritter(g, o, 20); // zrzucony od spodu
}

const WALKERS = Object.keys(KINDS).filter(k => !KINDS[k].boss && k !== 'ksef' && k !== 'drzwi');
const CAST_PLAT = [
  { a: 'eurokrata', r: 'posel', w: 'sledczy' },
  { e: 'komisarz', v: 'lad', i: 'ets', h: 'rys', a: 'komisarz', w: 'komisarz' },
  { e: 'poborca', v: 'urzednik', i: 'poborca', a: 'poborca', r: 'urzednik', w: 'urzednik' },
  { e: 'agitator', v: 'czerwony', i: 'agitator', h: 'czerwony', r: 'czerwony', w: 'agitator' },
  { e: 'obrazoburca', v: 'pamflecista', i: 'obrazoburca', h: 'sankiulota', a: 'obrazoburca', r: 'sankiulota', w: 'pamflecista' },
  { e: 'lobbysta', v: 'tlumacz', i: 'swierszcz', h: 'swierszcz', a: 'tlumacz', r: 'swierszcz' },
  { e: 'grenadier', v: 'targowiczanin', i: 'grenadier', h: 'targowiczanin', a: 'targowiczanin', r: 'grenadier', w: 'targowiczanin' },
  { e: 'czekista', v: 'donosiciel', i: 'czekista', h: 'donosiciel', a: 'donosiciel', r: 'czekista', w: 'donosiciel' },
];
function stepCritter(g, o) {
  const pl = g.plat, p = g.player;
  if (o.foamed > 0) { // oślepiony pianą stoi i nie rani
    o.foamed--;
    if (WALKERS.includes(o.kind)) { const v = o.vx; o.vx = 0; moveBody(pl, o); o.vx = v; }
    return;
  }
  o.t++; o.flash = Math.max(0, (o.flash || 0) - 1);
  if (WALKERS.includes(o.kind)) {
    if (o.act === 'hop' && o.ground && o.t % 70 === 69) o.vy = -6;
    if (o.kind === 'rys' && !o.variant && o.ground && (o.hp < o.maxHp || (Math.abs(p.x - o.x) < 115 && Math.abs(p.y - o.y) < 60))) { unmask(g, o, { x: o.x, y: o.y + 50 }); o.vy = -5; o.vx = p.x < o.x ? -2 : 2; }
    if (o.act === 'rzut' && o.t % 150 === 90 && Math.abs(p.x - o.x) < 260) { const d = p.x < o.x ? -1 : 1; pl.things.push({ kind: o.kind === 'kolchoz' ? 'ogorek' : 'ulotka', x: o.x + d * 14, y: o.y - 30, w: 14, h: 10, hp: 1, dmg: 10, score: 10, vx: d * 2, vy: -3.6, t: 0, grav: 0.14 }); }
    moveBody(pl, o);
    const ahead = Math.floor((o.x + Math.sign(o.vx) * o.w / 2) / TILE), under = tileAt(pl, ahead, Math.floor((o.y + 2) / TILE));
    if (o.wall || (o.ground && !isSolid(under) && under !== '=') || tileAt(pl, ahead, Math.floor((o.y - 2) / TILE)) === '^') o.vx = -o.vx;
  } else if (o.kind === 'ksef') {
    o.face = p.x < o.x ? -1 : 1;
    if (o.t % 130 === 90) pl.things.push({ kind: 'kula', x: o.x + o.face * 18, y: o.y - 16, w: 10, h: 10, hp: 1, dmg: 10, score: 0, vx: o.face * 2.5, vy: 0, t: 0 });
  } else if (o.kind === 'roslina') {
    const c = o.t % 210; // chowa się; nie wychodzi, gdy gracz stoi tuż obok
    const want = c > 100 && (o.h > 4 || Math.abs(p.x - o.x) > 44) ? 40 : 0;
    o.h = clamp(want, o.h - 1.6, o.h + 1.6);
  } else if (o.kind === 'koperta') { o.x += o.vx; o.y = o.baseY + Math.sin(o.t / 22) * 26; if (o.x < g.cam - 40) o.dead = true; }
  else if (o.kind === 'dron') {
    o.x += Math.cos(o.t / 50) * 1.3; o.y = o.baseY + Math.sin(o.t / 25) * 6;
    if (o.t % 120 === 60) pl.things.push({ kind: 'kula', x: o.x, y: o.y + 10, w: 10, h: 10, hp: 1, dmg: 8, score: 0, vx: 0, vy: 1.5, t: 0, grav: 0.03 });
  } else if (['kula', 'fala', 'ogorek', 'ulotka'].includes(o.kind)) { o.x += o.vx; if (o.grav) { o.vy += o.grav; o.y += o.vy; } if (o.t > 170 || (o.kind !== 'fala' && blocked(pl, o))) o.dead = true; }
  else if (o.kind === 'siarka') { o.x -= 0.5; o.y += 2.4; if (o.y > H || blocked(pl, o)) { o.dead = true; if (o.y <= H) g.events.push({ type: 'pop', x: o.x, y: o.y - 8 }); } }
  else if (o.kind === 'sopel') { // drży, gdy ktoś pod nim przechodzi, i spada
    if (!o.fall && Math.abs(p.x - o.x) < 46 && p.y > o.y) o.fall = 1;
    if (o.fall && ++o.fall > 20) { o.vy += 0.35; o.y += o.vy; if (o.y > H || blocked(pl, o)) { o.dead = true; g.events.push({ type: 'pop', x: o.x, y: o.y - 8 }); } }
  }
  else if (o.boss) stepPlatBoss(g, o);
}

function stepPlatBoss(g, o) {
  const pl = g.plat, p = g.player, air = !o.ground && o.t > 1;
  if (!pl.arena) return;
  o.x = Math.max(o.x, pl.arena + 40);
  if (o.kind === 'trocki') { // biega w szarżach, między nimi stoi i agituje
    const c = o.t % 190;
    if (c === 0 || !o.face) { o.face = p.x < o.x ? -1 : 1; g.events.push({ type: 'whoosh' }); }
    o.vx = c < 75 ? o.face * (o.again ? 3.6 : 3) * (o.pace || 1) : 0;
    if (c === 110 || (o.again && c === 30)) o.vy = -7.5;
    if (c === 150) for (const d of [-1, 1]) pl.things.push({ kind: 'kula', x: o.x + d * 20, y: o.y - 20, w: 10, h: 10, hp: 1, dmg: 10, score: 0, vx: d * 2.6, vy: 0, t: 0 });
    moveBody(pl, o); return;
  }
  o.face = p.x < o.x ? -1 : 1;
  const shot = (vx, vy, grav) => pl.things.push({ kind: 'kula', x: o.x + o.face * 20, y: o.y - 50, w: 10, h: 10, hp: 1, dmg: 10, score: 0, vx, vy, t: 0, grav });
  if (o.kind === 'lenin') { // pomnik skacze i strąca sople; spękany pianą chodzi i daje się bić
    if (o.variant) {
      if (++o.clock > 420) { o.variant = o.clock = o.crack = 0; g.events.push({ type: 'crack', back: true, x: o.x, y: o.y + 50 }); }
      if (o.t % 90 === 0) for (const v of [2, 3.4]) shot(o.face * v, -3, 0.12);
      o.vx = o.face * 0.9; moveBody(pl, o); return;
    }
    if (o.ground && o.t % 130 === 0) { o.vy = -7.5; o.vx = o.face * 2.2; } else if (o.ground) o.vx = o.face * 0.4;
    moveBody(pl, o);
    if (air && o.ground) {
      g.events.push({ type: 'quake' });
      for (const dx of [0, 90 * (Math.random() < 0.5 ? -1 : 1)]) pl.things.push({ ...CRITTERS.j, x: clamp(p.x + dx, pl.arena + 20, pl.width - 20), y: 44, vy: 0, t: 0, fall: 1 });
    }
    return;
  }
  if (o.kind === 'katarzyna') { // co jakiś czas zabiera pas ziemi z obu stron; ciosy go odbierają
    if (o.t % 380 === 200 && o.cuts < PARTITIONS) { o.cuts++; o.lost = o.hp; g.events.push({ type: 'quake' }, { type: 'tax', text: 'ROZBIÓR!', x: o.x, y: o.y + 50 }); }
    if (o.cuts && o.hp <= o.lost - REGAIN) { o.cuts--; o.lost = o.hp; g.events.push({ type: 'tax', text: 'ZIEMIA ODZYSKANA!', x: p.x, y: p.y + 50 }); }
    pl.cut += clamp(o.cuts * 70 - pl.cut, -2, 2);
    if (o.t % 110 === 0) for (const v of [1.8, 3.2]) shot(o.face * v, -3.2, 0.12);
    if (o.t % 260 === 130) { pl.swap = !pl.swap; if (pl.things.filter(f => f.kind === 'grenadier').length < 2) pl.things.push({ ...CRITTERS.e, kind: 'grenadier', maxHp: 20, x: clamp(o.x + o.face * 60, pl.arena + 40, pl.width - 40), y: 9 * TILE, vx: o.face * 1.1, vy: 0, t: 0 }); }
    o.vx = o.face * 0.7; moveBody(pl, o); o.x = clamp(o.x, pl.arena + pl.cut + 20, pl.width - pl.cut - 20); return;
  }
  if (o.kind === 'dzierzynski') { // krąży w ciemności i wyskakuje za plecami; oświetlony daje się bić
    const c = o.t % 240;
    if (o.variant && ++o.clock > 300) { o.variant = o.clock = 0; g.events.push({ type: 'warp', text: 'ZNIKNĄŁ!', x: o.x, y: o.y + 50 }); }
    if (!o.variant && c === 0) { o.x = clamp(p.x - p.face * 130, pl.arena + 40, pl.width - 40); g.events.push({ type: 'whoosh' }); }
    if (c === 70 && o.ground) { o.vy = -7; o.vx = o.face * 3; } else if (o.ground) o.vx = o.face * (o.variant ? 0.8 : 1.1);
    if (c === 150) for (const v of [2, 3.4]) shot(o.face * v, -2.6, 0.12);
    moveBody(pl, o); return;
  }
  if (o.kind === 'babel') { // traci piętra, miesza sterowanie i woła tłumaczy
    const floor = Math.min(FLOORS_UP - 1, Math.floor((1 - o.hp / o.maxHp) * FLOORS_UP));
    if (floor > o.variant) { o.variant = floor; g.events.push({ type: 'floor', x: o.x, y: o.y + 50 }); }
    if (o.t % 420 === 200) { g.mix = 170; g.events.push({ type: 'mix', x: o.x, y: o.y + 50 }); }
    if (o.t % (100 - floor * 8) === 0) for (const v of [1.6, 2.8, 4]) shot(o.face * v, -3.6, 0.12);
    if (o.t % 360 === 60 && pl.things.filter(f => f.kind === 'tlumacz').length < 2) pl.things.push({ ...CRITTERS.e, kind: 'tlumacz', maxHp: 20, x: clamp(o.x + o.face * 60, pl.arena + 40, pl.width - 40), y: 9 * TILE, vx: o.face, vy: 0, t: 0 });
    if (o.t % 300 === 150) for (let i = 0; i < 4; i++) pl.things.push({ kind: 'siarka', x: p.x - 90 + i * 70, y: -i * 30, w: 14, h: 16, hp: 1, dmg: 8, score: 20, t: 0 });
    o.vx = o.face * (0.4 + floor * 0.12); moveBody(pl, o); return;
  }
  if (o.kind === 'luter') { // każde stojące drzwi z tezami go leczą
    const doors = pl.things.filter(d => d.kind === 'drzwi').length, c = o.t % 300;
    o.hp = Math.min(o.maxHp, o.hp + doors * 0.03);
    if (c === 40 && doors < 2) { o.theses = (o.theses || 0) + 1; pl.things.push({ kind: 'drzwi', hp: 20, maxHp: 20, score: 95, x: clamp(o.x - o.face * 50, pl.arena + 30, pl.width - 30), y: 9 * TILE, w: 30, h: 56, vx: 0, vy: 0, t: 0 }); g.events.push({ type: 'nail', n: o.theses, x: o.x, y: o.y + 50 }); }
    if (c === 120 || c === 240) for (const v of [1.6, 2.8, 4]) shot(o.face * v, -3.4, 0.12);
    if (c === 180 && o.ground) o.vy = -8;
    o.vx = o.face * (o.ground ? (c < 70 ? 0 : 0.9) : 2.6); moveBody(pl, o); return;
  }
  if (o.kind === 'spinelli') { // chowa się za eurokratami
    if (o.called === undefined || o.t - o.called > 620) { o.called = o.t; for (const x of [pl.arena + 60, pl.width - 60]) pl.things.push({ ...CRITTERS.e, kind: 'federalista', maxHp: 20, x, y: 9 * TILE, vx: x < p.x ? 0.9 : -0.9, vy: 0, t: 0 }); }
    if (o.t % 130 === 0) for (const v of [1.8, 3.2]) pl.things.push({ kind: 'kula', x: o.x + o.face * 20, y: o.y - 60, w: 10, h: 10, hp: 1, dmg: 10, score: 0, vx: o.face * v, vy: -3, t: 0, grav: 0.12 });
    o.vx = o.face * 0.6; moveBody(pl, o); return;
  }
  if (o.kind === 'zielony') { // pluje kolcami łukiem i powoli pełznie
    if (o.t % (o.hp < 80 ? 70 : 105) === 0) for (const v of [1.4, 2.4, 3.4]) pl.things.push({ kind: 'kula', x: o.x + o.face * 20, y: o.y - 60, w: 10, h: 10, hp: 1, dmg: 10, score: 0, vx: o.face * v, vy: -3.4, t: 0, grav: 0.12 });
    o.vx = o.face * 0.5; moveBody(pl, o); return;
  }
  if (pl.rule === 'lot' && o.t % 130 === 0) { const a = Math.atan2(p.y - 25 - o.y + 50, p.x - o.x); shot(Math.cos(a) * 2.6, 0, 0); pl.things[pl.things.length - 1].vy = Math.sin(a) * 2.6; pl.things[pl.things.length - 1].grav = 0.0001; } // celuje w lecącego
  if (o.ground && o.t % (o.hp < 110 ? 110 : 160) === 0) { o.vy = -8.5; o.vx = o.face * 2; }
  else if (o.ground) o.vx = o.face * 0.7;
  moveBody(pl, o);
  if (air && o.ground) {
    g.events.push({ type: 'quake' });
    for (const d of [-1, 1]) pl.things.push({ kind: 'fala', x: o.x + d * 30, y: o.y, w: 14, h: 16, dmg: 12, vx: d * 3, vy: 0, t: 0 });
  }
}

// Piana na ziemi: strumień przed sobą oślepia wrogów i gasi pociski.
function sprayPlat(g, p) {
  g.foam = Math.max(0, g.foam - 1);
  g.events.push({ type: 'foam', x: p.x - p.face * 27, y: p.y + 38, floor: p.y - 2, dir: p.face, t: g.t });
  if (g.t % FOAM.pulse) return;
  for (let d = 0; d < 4; d++) { const cx = Math.floor(p.x / TILE) + d * p.face; if (tileAt(g.plat, cx, 8) === 'O') { for (let cy = 0; cy < ROWS; cy++) if (g.plat.tiles[cy][cx] === 'O') { g.plat.tiles[cy][cx] = ' '; take(g, cx, cy); } g.events.push({ type: 'doused', x: (cx + 0.5) * TILE, y: p.y + 30 }); break; } }
  for (const o of g.plat.things) {
    const ahead = (o.x - p.x) * p.face;
    if (!(o.hp > 0) || ahead < 0 || ahead > 120 || o.y < p.y - 60 || o.y - o.h > p.y) continue;
    if (['kula', 'siarka', 'ogorek', 'ulotka'].includes(o.kind)) { o.dead = true; continue; }
    o.hp = Math.max(Math.min(o.hp, 1), o.hp - (g.hot ? 4 : 1)); crack(g, o, { x: o.x, y: o.y + 50 });
    if (!o.boss) o.foamed = 100;
  }
}

// Sodoma: ogień goni od lewej, siarka spada z nieba, oglądanie się kończy się słupem soli.
function stepSodom(g, inp) {
  const pl = g.plat, p = g.player;
  if (pl.arena) { pl.salt = 0; return inp; }
  pl.fire = Math.max(pl.fire + 1.6, p.x - 430);
  if (p.x - 12 < pl.fire && !p.safe) { hurtPlat(g, 12, 1); pl.fire -= 150; }
  if (pl.age % 75 === 0) pl.things.push({ kind: 'siarka', x: g.cam + 200 + Math.random() * (W - 180), y: 0, w: 14, h: 16, hp: 1, dmg: 8, score: 20, t: 0 });
  if (pl.salt > 0) { pl.salt--; return { ...inp, x: 0, jump: false, upTap: false, hit: false, laser: false, foam: false }; }
  pl.back = inp.x < 0 ? pl.back + 1 : 0;
  if (pl.back > 14) { pl.back = 0; pl.salt = SALT; g.events.push({ type: 'tax', text: 'SŁUP SOLI!', x: p.x, y: p.y + 50 }); }
  return inp;
}

// Zasada zmienia się co dwa poziomy; drugi z pary kończy się szefem.
const RULES = ['', '', 'mrok', 'mrok', 'lot', 'lot', 'lod', 'lod', 'klucze', 'klucze', 'ogien', 'ogien', 'barwy', 'barwy', 'rynek', 'rynek'];
const RULE_TEXT = { mrok: 'PRĄD WYŁĄCZONY!', lot: 'TRZYMAJ SKOK: LECISZ!', lod: 'ŚLISKO! ROZBIJAJ LÓD!', klucze: 'ZERWIJ WSZYSTKIE TEZY!', ogien: 'NIE OGLĄDAJ SIĘ!', barwy: 'SKOK ZMIENIA KOLORY!', rynek: 'DRUGI SKOK ZA MONETĘ!' };
const LIGHT = 480;
// Brama otwiera się, gdy przed nią nie ma już żadnej tezy.
const nextGate = pl => pl.gates.find(x => pl.tiles[0][x] === '|');
function stepGates(g) {
  const pl = g.plat, p = g.player, at = nextGate(pl);
  if (at === undefined) return;
  const x = (at + 0.5) * TILE;
  if (!pl.things.some(o => o.kind === 'teza' && o.x < x)) { for (const row of pl.tiles) if (row[at] === '|') row[at] = ' '; g.events.push({ type: 'lock', open: true, text: 'BRAMA OTWARTA!', x: p.x, y: p.y + 50 }); }
  else if (x - p.x < 30 && g.t % 90 === 0) g.events.push({ type: 'clank', text: 'ZOSTAŁA JESZCZE TEZA!', x: p.x, y: p.y + 60 });
}
function breakIce(g, cx, cy) {
  if (tileAt(g.plat, cx, cy) !== '*') return false;
  g.plat.tiles[cy][cx] = ' '; take(g, cx, cy); g.events.push({ type: 'pop', x: (cx + 0.5) * TILE, y: cy * TILE + 12 }); return true;
}

// Uderzenie z góry: fala powala wszystko dookoła; y to ziemia pod bohaterem albo pod wrogiem, na którego spadł.
function pound(g, y) {
  const pl = g.plat, p = g.player;
  pl.pound = false; g.events.push({ type: 'pound', x: p.x, y });
  for (const o of pl.things) if (o.hp > 0 && o.h > 4 && Math.abs(o.x - p.x) < 62 && Math.abs(o.y - y) < 40) hitCritter(g, o, o.boss ? 12 : 40);
  if (g.castle) for (const d of [-1, 0, 1]) { const cx = Math.floor(p.x / TILE) + d; for (const cy of [9, 10]) if (tileAt(pl, cx, cy) === '%') { pl.tiles[cy][cx] = ' '; take(g, cx, cy); g.events.push({ type: 'pop', x: (cx + 0.5) * TILE, y: cy * TILE }); } }
  for (const d of [-1, 0, 1]) for (const k of [1, 2]) breakIce(g, Math.floor(p.x / TILE) + d, Math.floor((y + 2) / TILE) - k);
}
// Ściana, od której da się odbić: bohater na nią napiera. Nie pod samym sufitem, bo przeskoczyłby bramę.
const climbs = (pl, p) => p.wall && !p.ground && pl.rule !== 'lot' && p.y - p.h > 48 && tileAt(pl, Math.floor((p.x + p.face * 14) / TILE), Math.floor((p.y - 25) / TILE)) !== '|';
function stepPlat(g, inp) {
  const pl = g.plat, p = g.player, fly = pl.rule === 'lot', can = g.castle ? ables(g) : { slide: true, climb: true, pound: true };
  if (g.castle) { inp = castleInput(g, inp); if (g.plat !== pl) return; Object.assign(can, ables(g)); if (g.mix > 0) { g.mix--; inp.x = -inp.x; } }
  if (++pl.age === 20 && pl.rule) g.events.push({ type: 'rule', text: RULE_TEXT[pl.rule] });
  if (pl.rule === 'ogien') inp = stepSodom(g, inp);
  if (pl.rule === 'klucze') stepGates(g);
  pl.light = Math.max(0, pl.light - 1);
  if (pl.rule === 'mrok' && pl.arena && pl.age % 560 === 0) pl.things.push({ ...CRITTERS.b, x: pl.arena + 60 + Math.random() * 600, y: 9 * TILE, t: 0 });
  if (g.castle && g.boss && g.t % 540 === 0) pl.things.push({ kind: 'kielbasa', x: pl.arena + 60 + Math.random() * 620, y: 9 * TILE, w: 22, h: 20, t: 0 });
  Object.assign(p, { w: 18, h: 50 });
  // wślizg: niski, szybki i przewraca; pod niskim sufitem trwa, aż da się wstać
  if (pl.slip > 0) pl.slip--;
  if (can.slide && inp.y > 0 && !pl.down && p.ground && !pl.slip && !fly && !pl.salt && !inp.foam) { pl.slip = 26; pl.slid = []; g.events.push({ type: 'whoosh' }); }
  pl.down = inp.y > 0;
  const low = pl.slip > 0 || blocked(pl, p); if (low) p.h = 22;
  p.t++; p.safe = Math.max(0, p.safe - 1); p.flash = Math.max(0, p.flash - 1);
  pl.swing = Math.max(0, pl.swing - 1); pl.beam = Math.max(0, pl.beam - 1);
  g.energy = Math.min(100, g.energy + 0.09);

  // bohater
  p.push = (p.push || 0) * 0.85;
  pl.spray = !fly && !!inp.foam && p.ground && g.foam > 0;
  let run = inp.x * (pl.spray ? 1.3 : 2.6);
  if (fly && !pl.arena) run = 2.5 + inp.x * 1.1; // gaśnica sama niesie do przodu
  if (low) run = pl.slip ? p.face * 4.6 : inp.x * 1.8;
  if (pl.rule === 'lod') { if (p.wall) pl.slide = 0; run = pl.slide += (run * 1.15 - pl.slide) * (p.ground ? 0.05 : 0.08); }
  p.vx = run + (Math.abs(p.push) > 0.2 ? p.push : 0);
  if (fly && !pl.arena) p.face = 1; else if (inp.x) p.face = Math.sign(inp.x);
  if (p.ground) { p.coyote = 6; if (!inp.foam) g.foam = Math.min(100, g.foam + 0.9); } else p.coyote = Math.max(0, (p.coyote || 0) - 1);
  const jump = inp.jump || inp.upTap;
  if (jump) p.buffer = 7; else p.buffer = Math.max(0, (p.buffer || 0) - 1);
  if (fly) p.buffer = 0;
  const was = p.vy;
  if (p.ground) pl.airJump = true;
  if (p.buffer && p.coyote && !low) { p.vy = -JUMP_V; p.coyote = p.buffer = 0; p.held = true; }
  else if (can.climb && p.buffer && climbs(pl, p)) { p.vy = -7.5; p.push = -p.face * 5; p.buffer = 0; p.held = false; }
  else if (jump && !p.ground && !p.coyote && !fly && !low && (pl.rule === 'rynek' ? pl.coins > 0 : can.air && pl.airJump)) { pl.airJump = false; if (pl.rule === 'rynek') pl.coins--; p.buffer = 0; p.vy = -8; p.held = true; g.events.push({ type: 'coin' }); }
  if (p.vy < was && p.vy < -7) {
    g.events.push({ type: 'jump' });
    if (pl.rule === 'barwy') { pl.swap = !pl.swap; if (blocked(pl, p)) pl.swap = !pl.swap; }
  }
  if (can.climb && climbs(pl, p) && p.vy > 1.4 && !pl.pound) p.vy = 1.4; // zsuwa się po ścianie
  if (p.held && p.vy < -4.5 && !inp.jumpHeld) p.vy = -4.5; // krótkie wciśnięcie = niski skok
  if (p.vy >= 0) p.held = false;
  const thrust = fly && (inp.jumpHeld || inp.foam);
  if (thrust) { p.vy = Math.max(-4.2, p.vy - 0.75); g.events.push({ type: 'puff', x: p.x - p.face * 6, y: p.y }); }
  if (can.pound && !fly && inp.y > 0 && !p.ground && !p.coyote && !pl.pound) { pl.pound = true; p.vy = 9; p.held = false; }
  if (p.vy < 0) pl.pound = false; // odbity od wroga
  pl.hover = !fly && !pl.pound && !!inp.foam && !p.ground && g.foam > 0 && p.vy > -1.8; // nie hamuje wybicia
  if (pl.hover) { g.foam = Math.max(0, g.foam - 1.3); p.vy = g.castle ? Math.min(p.vy, 0.3) : Math.max(-1.8, p.vy - 0.75); g.events.push({ type: 'puff', x: p.x - p.face * 6, y: p.y }); }
  const lifts = pl.things.filter(o => o.kind === 'winda');
  for (const o of lifts) { // winda zabiera pasażera
    const s = Math.sin(g.t / 55 + o.baseX) * (o.up ? 38 : 50), x = o.baseX + (o.up ? 0 : s), y = o.baseY + (o.up ? s : 0);
    if (p.lift === o) { const was = p.x; p.x += x - o.x; if (blocked(pl, p)) p.x = was; p.y = y - o.h; }
    o.x = x; o.y = y;
  }
  const fell = p.y; p.lift = null;
  moveBody(pl, p);
  for (const o of lifts) if (p.vy >= 0 && Math.abs(p.x - o.x) < (o.w + p.w) / 2 && fell <= o.y - o.h + 4 && p.y >= o.y - o.h) { p.y = o.y - o.h; p.vy = 0; p.ground = true; p.lift = o; }
  if (pl.pound && p.ground) pound(g, p.y);
  if (fly) { if (p.y < 52) { p.y = 52; p.vy = Math.max(0, p.vy); } if (p.wall && !pl.arena) hurtPlat(g, 6, -1); }
  if (Math.abs(p.vx) > 0.1 && p.ground) p.walk += 2.6;
  if (p.bump) bumpTile(g, p.bump);
  if (pl.arena) p.x = clamp(p.x, pl.arena + pl.cut + 14, pl.width - pl.cut - 14);
  if (p.ground) { // taśma wiezie, krucha płytka zaraz spadnie
    const ty = Math.floor((p.y + 2) / TILE), belt = { '>': 1.1, '<': -1.1 }[tileAt(pl, Math.floor(p.x / TILE), ty)];
    if (belt) { p.x += belt; if (blocked(pl, p)) p.x -= belt; }
    for (let tx = Math.floor((p.x - p.w / 2) / TILE); tx <= Math.floor((p.x + p.w / 2) / TILE); tx++) if (tileAt(pl, tx, ty) === 'c') pl.crumble[tx + ',' + ty] ??= 26;
  }
  for (const k in pl.crumble) if (--pl.crumble[k] === 0) { // wraca po 4 sekundach
    const [tx, ty] = k.split(','); pl.tiles[ty][tx] = ' '; g.events.push({ type: 'pop', x: (+tx + 0.5) * TILE, y: ty * TILE + 12 });
  } else if (pl.crumble[k] < -240) { const [tx, ty] = k.split(','); pl.tiles[ty][tx] = 'c'; if (blocked(pl, p)) pl.tiles[ty][tx] = ' '; else delete pl.crumble[k]; }
  const cx = Math.floor(p.x / TILE), feet = Math.floor((p.y + 2) / TILE);
  if (p.ground && [-2, -1, 0, 1, 2].every(d => tileAt(pl, cx + d, feet) === '#' && tileAt(pl, cx + d, feet - 1) !== '^')) { pl.safeX = p.x; pl.safeY = p.y; }
  if (tileAt(pl, cx, Math.floor((p.y - 4) / TILE)) === '^') hurtPlat(g, 15, -p.face);
  if (p.y > H + 50) {
    if (g.castle && castleFall(g)) return;
    p.safe = 0; hurtPlat(g, 10, 0);
    Object.assign(p, { x: pl.safeX, y: pl.safeY ?? 9 * TILE, vx: 0, vy: 0, push: 0, safe: 90 }); pl.slide = 0; pl.swap = false;
    if (pl.rule === 'rynek' && !pl.coins) { pl.coins = 2; g.events.push({ type: 'tax', text: 'KREDYT: 2 MONETY', x: p.x, y: p.y + 50 }); } // bez monet nie przeskoczy
  }

  // ataki
  if (pl.spray) sprayPlat(g, p);
  if (inp.hit && !pl.swing) { pl.swing = g.castle && p.variant ? 15 : 20; pl.struck = []; g.events.push({ type: 'swing', x: p.x + p.face * 24, y: p.y + 20, dir: p.face }); }
  if (pl.swing > 6 && pl.swing < 16) {
    if (pl.rule === 'lod') for (const dx of [14, 36]) for (const dy of [6, 30, 54]) breakIce(g, Math.floor((p.x + p.face * dx) / TILE), Math.floor((p.y - dy) / TILE));
    const sabre = g.castle && p.variant, reach = { x: p.x + p.face * (sabre ? 34 : 26), y: p.y + 2, w: sabre ? 62 : 46, h: 62 }; // szabla sięga dalej i tnie szybciej, ale słabiej
    if (g.castle) for (const dx of [14, 36]) cutGate(g, Math.floor((p.x + p.face * dx) / TILE));
    for (const o of pl.things) if (o.hp > 0 && !pl.struck.includes(o) && o.h > 4 && overlap(reach, o)) { pl.struck.push(o); hitCritter(g, o, (sabre ? 15 : 20) * meleeMul(g)); }
  }
  if (inp.laser && !pl.beam) {
    if (g.energy < laserCost(g)) g.events.push({ type: 'empty' });
    else {
      g.energy -= laserCost(g); pl.beam = 18; g.events.push({ type: 'laser' }); pl.light = Math.max(pl.light, 70);
      const bow = g.castle && p.variant; // muszka: bliżej i słabiej, lodu nie topi
      if (!bow) for (let d = 1; d < 12; d++) for (const dy of [6, 30, 50]) breakIce(g, Math.floor(p.x / TILE) + p.face * d, Math.floor((p.y - dy) / TILE));
      for (const o of pl.things) if (o.hp > 0 && o.h > 4 && (o.x - p.x) * p.face > 0 && Math.abs(o.x - p.x) < (bow ? 230 : W) && o.y > p.y - 56 && o.y - o.h < p.y - 20) { if (o.kind === 'dzierzynski' && !o.variant) { o.variant = 1; o.clock = 0; g.events.push({ type: 'tax', text: 'MAMY GO!', x: o.x, y: o.y + 50 }); } hitCritter(g, o, bow ? 25 : 40); }
    }
  }

  // świat
  for (const o of pl.things) {
    if (o.x > g.cam + W + 60) continue;
    stepCritter(g, o);
    if (o.dead || p.hp <= 0 || o.h < 5 || !(overlap(p, o) || (o.kind === 'meta' && p.x > o.x))) continue; // mety nie da się przeskoczyć
    if (pl.slip && o.hp > 0 && !o.boss && o.h > 16) { if (!pl.slid.includes(o)) { pl.slid.push(o); hitCritter(g, o, 25); } continue; } // podcięty
    const stomp = p.vy > 0 && p.y - p.vy <= o.y - o.h + 14;
    if (o.kind === 'moneta') { o.dead = true; if (o.cx) take(g, o.cx, o.cy); g.score += 10; if (++pl.coins % 15 === 0) p.hp = Math.min(p.maxHp, p.hp + 15); g.events.push({ type: 'coin' }); }
    else if (o.kind === 'kielbasa') { o.dead = true; p.hp = Math.min(p.maxHp, p.hp + 30); g.events.push({ type: 'eat', x: p.x, y: p.y + 45 }); }
    else if (o.kind === 'grochowka') { o.dead = true; g.events.push({ type: 'eat', x: p.x, y: p.y + 45 }); suitUp(g); }
    else if (o.kind === 'bateria') { o.dead = true; g.energy = Math.min(100, g.energy + 50); g.events.push({ type: 'coin' }); }
    else if (o.kind === 'bezpiecznik') { o.dead = true; pl.light = LIGHT; g.events.push({ type: 'tax', text: 'JEST PRĄD!', x: p.x, y: p.y + 50 }); }
    else if (o.kind === 'teza') { o.dead = true; pl.keys++; g.score += 100; g.events.push({ type: 'coin' }, { type: 'tax', text: 'TEZA ZERWANA!', x: p.x, y: p.y + 50 }); }
    else if (o.kind === 'sprezyna') { if (p.vy >= 0) { p.vy = -11.5; p.held = false; o.squash = 10; g.events.push({ type: 'jump' }); } }
    else if (o.kind === 'meta') {
      g.score += 500; clearLevel(g); return;
    } else if (stomp && o.hp && !['roslina', 'kula', 'sopel'].includes(o.kind)) {
      hitCritter(g, o, 25); if (pl.pound) pound(g, o.y); p.vy = inp.jumpHeld ? -JUMP_V : -5.5; p.held = false; p.safe = Math.max(p.safe, 14);
    } else if (g.hot && o.hp && !o.boss) hitCritter(g, o, 99); // strażak taranuje
    else if (o.dmg && !o.foamed) hurtPlat(g, o.dmg, p.x < o.x ? -1 : 1);
  }
  pl.things = pl.things.filter(o => !o.dead);
  const boss = pl.things.find(o => o.boss);
  if (boss && !pl.arena && p.x > pl.width - 31 * TILE) { pl.arena = pl.width - 32 * TILE; g.boss = boss; g.events.push({ type: 'boss', kind: boss.kind }); pl.things.push({ kind: 'kielbasa', x: p.x + 90, y: 9 * TILE, w: 22, h: 20, t: 0 }); } // posiłek przed szefem
  g.cam = clamp(p.x - 200, pl.arena || 0, pl.width - W);
  p.state = pl.swing > 4 ? 'swing' : pl.spray ? 'foam' : !p.ground ? 'jump' : Math.abs(p.vx) > 0.1 ? 'walk' : 'idle';
  if (g.castle && p.hp <= 0 && g.castle.hp[1 - p.variant] >= BACK) swapHero(g, true);
  if (p.hp <= 0 && g.state === 'play') { g.state = 'over'; g.events.push({ type: 'over' }); return; }
  if (g.castle && !g.cleared) stepCastle(g, inp);
}
