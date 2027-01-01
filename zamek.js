// Metroidvania dla duetu na silniku platformówki: Braun i Korwin mają osobne życie i osobne moce, [E] zmienia bohatera w biegu; komnaty na siatce, moce z bossów otwierają drogę, hydrant zapisuje grę. Bez DOM.
// Komnata: x, y to miejsce na mapie, w szerokość w ekranach (20 kafli), out krawędzie z przejściem, put [kolumna, wiersz, napis, ile wierszy].
// + - drzwi w górę i w dół, _ drzwi, które otwiera dopiero druga strona, ! drzwi finału, S hydrant, Q mędrzec Michalkiewicz (rady i ulepszenia), / taśma (tnie ją tylko szabla), & ściana (rozbija ją tylko gaśnica), H serce, O ogień (gasi piana), * lód (topi laser), % pęka od uderzenia z góry
const CASTLE = [
  { id: 'portiernia', name: 'PORTIERNIA', x: 0, y: 2, w: 1, out: 'P', look: 4, cast: 2, put: [[4, 8, 'S'], [8, 6, 'ooo'], [14, 8, 'Q']] },
  { id: 'korytarz', name: 'KORYTARZ PETENTA', x: 1, y: 2, w: 2, out: 'LP', look: 4, cast: 2, put: [[8, 8, 'e'], [11, 1, '/', 8], [14, 6, '===='], [14, 5, 'oooo'], [20, 8, 'v'], [24, 5, 'B?B'], [28, 1, '&', 8], [30, 8, 'e'], [34, 8, '^^']] },
  { id: 'hol', name: 'HOL GŁÓWNY', x: 3, y: 2, w: 1, out: 'LP', look: 4, cast: 2, put: [[5, 8, '+'], [10, 8, 'S'], [14, 8, '-']] },
  { id: 'archiwum', name: 'ARCHIWUM KŁAMSTW', x: 3, y: 3, w: 2, out: 'LP', look: 2, cast: 0, trap: true, put: [[1, 1, '###', 7], [7, 8, '+'], [12, 8, '_'], [18, 8, 'a'], [22, 6, '===='], [22, 5, 'oooo'], [28, 8, 'k'], [34, 8, 'v']] },
  { id: 'dworzec', name: 'DWORZEC REWOLUCJI', x: 5, y: 3, w: 2, out: 'L', look: 2, cast: 0, moc: 'foam', put: [[30, 8, 'y']] },
  { id: 'kotlownia', name: 'KOTŁOWNIA PODATKOWA', x: 4, y: 2, w: 1, out: 'LP', look: 3, cast: 1, put: [[5, 1, 'O', 8], [9, 8, 'i'], [13, 1, 'O', 8]] },
  { id: 'szklarnia', name: 'SZKLARNIA', x: 5, y: 2, w: 2, out: 'LP', look: 3, cast: 1, put: [[7, 9, '         ', 2], [10, 5, 'o o'], [18, 8, 'e'], [20, 1, '&', 8], [23, 9, '         ', 2], [26, 4, 'd'], [25, 5, 'o o']] },
  { id: 'ogrod', name: 'OGRÓD ŁADU', x: 7, y: 2, w: 2, out: 'L', look: 3, cast: 1, moc: 'slide', put: [[4, 8, '_'], [30, 8, 'Y']] },
  { id: 'wentylacja', name: 'WENTYLACJA', x: 1, y: 3, w: 2, out: 'LP', look: 6, cast: 3, put: [[36, 1, '####', 7], [33, 1, '/', 8], [27, 8, 'H'], [30, 8, 'a'], [18, 1, '######', 7], [18, 8, 'oooooo'], [10, 8, 'v'], [4, 1, '###', 7]] },
  { id: 'piwnica', name: 'PIWNICA', x: 0, y: 3, w: 1, out: 'P', look: 6, cast: 3, put: [[5, 8, 'S'], [12, 8, '-'], [4, 5, 'ooo']] },
  { id: 'lodownia', name: 'LODOWNIA IDEI', x: 0, y: 4, w: 1, out: 'P', look: 7, cast: 3, put: [[12, 8, '+'], [5, 3, 'j'], [3, 7, 'oo'], [16, 8, 'e']] },
  { id: 'mauzoleum', name: 'MAUZOLEUM', x: 1, y: 4, w: 2, out: 'LP', look: 7, cast: 3, moc: 'laser', put: [[30, 8, 'x']] },
  { id: 'sklad', name: 'SKŁAD AKT', x: 3, y: 4, w: 1, out: 'L', look: 7, cast: 3, put: [[4, 8, '+'], [8, 8, 'S'], [13, 9, '%%%', 2]] },
  { id: 'schody', name: 'SCHODY', x: 3, y: 1, w: 1, out: 'LP', look: 8, cast: 4, put: [[5, 8, '-'], [11, 8, '!'], [16, 1, '**', 8]] },
  { id: 'dach', name: 'DACH KATEDRY', x: 4, y: 1, w: 2, out: 'LP', look: 8, cast: 4, put: [[6, 8, 'e'], [11, 9, '        ', 2], [14, 5, 'oo'], [21, 1, '/', 8], [23, 8, 'r'], [27, 6, '===='], [27, 5, 'oHoo'], [34, 8, 'v']] },
  { id: 'wittenberga', name: 'WROTA Z TEZAMI', x: 6, y: 1, w: 2, out: 'L', look: 9, cast: 4, moc: 'climb', put: [[30, 8, 'u']] },
  { id: 'sklep', name: 'GABINET MĘDRCA', x: 2, y: 1, w: 1, out: 'LP', look: 14, cast: 6, put: [[13, 8, 'Q'], [5, 4, 'X', 5]] },
  { id: 'wieza', name: 'WIEŻA ZEGAROWA', x: 0, y: 1, w: 2, out: 'P', look: 13, cast: 6, trap: true, put: [[32, 4, 'XX', 5], [30, 8, '^^'], [24, 8, 'e'], [18, 4, 'XX', 5], [14, 8, 'v'], [20, 3, 'ooo'], [4, 8, '+'], [8, 7, 'H']] },
  { id: 'przedpokoj', name: 'PRZEDPOKÓJ CARYCY', x: 0, y: 0, w: 1, out: 'P', look: 13, cast: 6, put: [[4, 8, '-'], [9, 8, 'S'], [13, 5, 'ooo']] },
  { id: 'tron', name: 'SALA TRONOWA', x: 1, y: 0, w: 2, out: 'L', look: 13, cast: 6, moc: 'pound', put: [[30, 8, 'C']] },
  { id: 'lochy', name: 'LOCHY', x: 3, y: 5, w: 1, out: 'P', look: 15, cast: 7, rule: 'mrok', put: [[13, 0, '   '], [4, 8, 'b'], [8, 8, 'e'], [2, 7, 'oo']] },
  { id: 'lubianka', name: 'KORYTARZ DONOSÓW', x: 4, y: 5, w: 2, out: 'LP', look: 15, cast: 7, rule: 'mrok', trap: true, put: [[6, 8, 'b'], [11, 8, 'v'], [16, 1, '#####', 7], [25, 8, 'e'], [29, 1, '**', 8], [34, 8, 'w']] },
  { id: 'gabinet', name: 'GABINET FELIKSA', x: 6, y: 5, w: 2, out: 'L', look: 15, cast: 7, moc: 'air', put: [[30, 8, 'D'], [37, 8, '+']] },
  { id: 'szyb', name: 'SZYB WINDY', x: 7, y: 4, w: 1, out: '', look: 15, cast: 7, put: [[5, 8, '-'], [9, 6, 'oo'], [14, 8, '+']] },
  { id: 'szyb2', name: 'MASZYNOWNIA', x: 7, y: 3, w: 1, out: '', look: 15, cast: 7, put: [[5, 8, '-'], [9, 8, 'H'], [14, 8, '+']] },
  { id: 'przedsionek', name: 'PRZEDSIONEK', x: 3, y: 0, w: 1, out: 'P', look: 11, cast: 5, put: [[11, 8, '-'], [5, 8, 'S']] },
  { id: 'most', name: 'MOST NAD DŁUGIEM', x: 4, y: 0, w: 2, out: 'LP', look: 11, cast: 5, put: [[7, 9, ' '.repeat(10), 2], [11, 4, 'ooo'], [24, 1, '&', 8], [26, 8, 'v'], [31, 8, 'H'], [34, 8, 'w']] },
  { id: 'babel', name: 'SERCE EUROKOŁCHOZU', x: 6, y: 0, w: 2, out: 'L', look: 11, cast: 5, put: [[30, 8, 'E']] },
];
const MOCE = { foam: 'BRAUN: PIANA GASI I NIESIE [I]', slide: 'OBAJ: WŚLIZG W DÓŁ [S]', laser: 'BRAUN: LASER TOPI LÓD [K]', climb: 'KORWIN: ODBICIE OD ŚCIAN [L]', pound: 'BRAUN: CIOS Z GÓRY, SKOK + [S]', air: 'KORWIN: SKOK W POWIETRZU [L]' };
const OWNER = { foam: 0, laser: 0, pound: 0, '&': 0, climb: 1, air: 1, '/': 1 }; // czyja to moc; wślizg umieją obaj
const GATES = { O: 'foam', '*': 'laser', X: 'climb', '/': '/', '&': '&' }; // czego wymaga kafel
const BACK = 25; // tyle życia musi odzyskać powalony, zanim wróci
const able = (g, k) => !!g.castle.can[k] && (OWNER[k] ?? g.player.variant) === g.player.variant;
const ables = g => ({ slide: able(g, 'slide'), climb: able(g, 'climb'), pound: able(g, 'pound'), air: able(g, 'air') });
// Następna moc do zdobycia, w kolejności trasy.
const nextPower = g => Object.keys(MOCE).find(k => !g.castle.can[k]);
const roomOf = g => CASTLE.find(r => r.id === g.castle.room);
const roomAt = (x, y) => CASTLE.find(r => r.y === y && x >= r.x && x < r.x + r.w);
const price = g => 12 + 8 * g.castle.bought;
const THING_CASTLE = {
  '+': { kind: 'przejscie', dir: -1, w: 28, h: 56 }, '-': { kind: 'przejscie', dir: 1, w: 28, h: 56 }, _: { kind: 'przejscie', dir: 1, far: true, w: 28, h: 56 }, '!': { kind: 'przejscie', dir: -1, final: true, w: 28, h: 56 },
  S: { kind: 'hydrant', w: 20, h: 34 }, Q: { kind: 'sklep', w: 60, h: 60 }, H: { kind: 'serce', w: 20, h: 20 },
};

function initCastle(g) {
  g.castle = { room: 'portiernia', can: {}, taken: {}, seen: {}, bought: 0, who: 0, hp: [100, 100] };
  g.energy = 100; initPlat(g); g.castle.seen.portiernia = true;
}
// Wiersze kafli komnaty: sufit, podłoga, ściany z otworami po bokach i to, co w put; zabrane rzeczy i rozbite przeszkody znikają.
function castleRows(g) {
  const room = roomOf(g), n = room.w * 20, grid = Array.from({ length: ROWS }, (_, y) => [...(y === 0 || y > 8 ? '#' : ' ').repeat(n)]);
  for (let y = 1; y < 9; y++) { if (y < 6 || !room.out.includes('L')) grid[y][0] = '#'; if (y < 6 || !room.out.includes('P')) grid[y][n - 1] = '#'; }
  for (const [x, y, s, h = 1] of room.put) for (let i = 0; i < h; i++) [...s].forEach((ch, k) => { grid[y + i][x + k] = g.castle.taken[room.id + ',' + (x + k) + ',' + (y + i)] ? ' ' : ch; });
  return grid.map(r => r.join(''));
}
function take(g, x, y) { if (g.castle) g.castle.taken[g.castle.room + ',' + x + ',' + y] = true; }
function enterRoom(g, room, x, y = 9 * TILE) {
  const p = g.player, vy = p.vy, face = p.face, first = !g.castle.seen[room.id];
  g.castle.room = room.id; g.castle.seen[room.id] = true;
  initPlat(g);
  Object.assign(p, { x, y, vy, face, safe: Math.max(p.safe, 30), lift: null, coyote: 0, buffer: 0 }); Object.assign(g.plat, { safeX: x, safeY: 9 * TILE });
  g.cam = clamp(x - 200, 0, g.plat.width - W);
  g.events.push({ type: 'room', name: room.name, first, x: g.cam + W / 2 });
}
const snapshot = g => JSON.parse(JSON.stringify({ ...g.castle, save: undefined, coins: g.plat.coins, perks: g.perks, maxHp: g.player.maxHp, score: g.score, t: g.t, x: g.player.x }));
function loadCastle(g, s) {
  const { coins, perks, maxHp, score, t, x, ...castle } = JSON.parse(JSON.stringify(s));
  if (!CASTLE.some(r => r.id === castle.room)) return; // zapis z innej wersji mapy
  Object.assign(g, { castle: { ...castle, who: castle.who || 0, hp: [maxHp, maxHp], tip: null }, perks, score, t }); Object.assign(g.player, { hp: maxHp, maxHp });
  enterRoom(g, roomOf(g), x); g.plat.coins = coins; g.castle.save = s;
}
const doorOpen = (g, o) => o.final ? Object.keys(MOCE).every(k => g.castle.can[k]) : !o.far || !!g.castle.seen[roomAt(roomOf(g).x + Math.floor(o.x / W), roomOf(g).y + o.dir).id];

// Woła to stepPlat przed ruchem: [W] przy drzwiach i w sklepie działa zamiast skoku, moce bez właściciela nie działają.
function castleInput(g, inp) {
  if (inp.swap) swapHero(g);
  const p = g.player, o = p.ground && inp.upTap && g.plat.things.find(o => (o.kind === 'przejscie' || o.kind === 'sklep') && Math.abs(o.x - p.x) < o.w / 2 + 4);
  inp = { ...inp, foam: inp.foam && able(g, 'foam'), laser: inp.laser && (!!p.variant || able(g, 'laser')) }; // Korwin rzuca muszką od początku
  if (!o) return inp;
  if (o.kind === 'sklep') buy(g, o); else if (!g.boss) useDoor(g, o);
  return { ...inp, upTap: false, jump: false };
}
// Zmiana bohatera: wchodzący odpycha wrogów dookoła. down: poprzedni właśnie padł.
function swapHero(g, down) {
  const c = g.castle, p = g.player, to = 1 - p.variant;
  if (!down && c.wait > 0) return;
  if (c.hp[to] < BACK) { g.events.push({ type: 'clank', text: 'PARTNER JESZCZE ODPOCZYWA!', x: p.x, y: p.y + 50 }); return; }
  c.hp[p.variant] = Math.max(0, p.hp); c.who = p.variant = to; p.hp = c.hp[to]; c.wait = 40; p.safe = Math.max(p.safe, down ? 120 : 30);
  for (const o of g.plat.things) if (o.hp > 0 && o.h > 4 && Math.abs(o.x - p.x) < 60 && Math.abs(o.y - p.y) < 40) hitCritter(g, o, 10);
  g.events.push({ type: 'whoosh' }, { type: 'tax', text: to ? 'KORWIN' : 'BRAUN', x: p.x, y: p.y + 50 });
}
const heal = g => { const p = g.player; p.hp = p.maxHp; g.castle.hp = [p.maxHp, p.maxHp]; };
// Cios w taśmę albo ścianę: puszcza cała kolumna, jeśli bije właściwy bohater.
function cutGate(g, cx) {
  const pl = g.plat;
  for (let cy = 1; cy < 9; cy++) {
    const ch = tileAt(pl, cx, cy); if (ch !== '/' && ch !== '&') continue;
    if (OWNER[ch] !== g.player.variant) { g.castle.tip = { k: ch, t: 150 }; return; }
    pl.tiles[cy][cx] = ' '; take(g, cx, cy); g.events.push({ type: 'pop', x: (cx + 0.5) * TILE, y: cy * TILE + 12 });
  }
}
// Bohater napiera na blokadę: podpowiedz, czego brakuje i gdzie tego szukać.
function gateTip(g, inp) {
  const pl = g.plat, p = g.player, cx = Math.floor((p.x + p.face * 16) / TILE);
  pl.push = p.wall && inp.x && p.ground ? (pl.push || 0) + 1 : 0;
  if (pl.push !== 15) return;
  const col = Array.from({ length: 8 }, (_, i) => tileAt(pl, cx, i + 1)), k = GATES[col.find(ch => GATES[ch])] || (col[6] === '#' && col[7] !== '#' ? 'slide' : null);
  if (k) g.castle.tip = { k, t: 200 };
}
function useDoor(g, o) {
  if (g.plat.locked) { g.events.push({ type: 'clank', text: 'NAJPIERW ROZPRAW SIĘ Z ZASADZKĄ!', x: o.x, y: o.y + 60 }); return; }
  const room = roomOf(g), col = room.x + Math.floor(o.x / W), to = roomAt(col, room.y + o.dir);
  if (!doorOpen(g, o)) { g.events.push({ type: 'clank', text: o.final ? 'NAJPIERW WSZYSTKIE SZEŚĆ MOCY!' : 'OTWIERANE Z DRUGIEJ STRONY', x: o.x, y: o.y + 60 }); return; }
  enterRoom(g, to, 0);
  const door = g.plat.things.find(d => d.kind === 'przejscie' && d.dir === -o.dir && to.x + Math.floor(d.x / W) === col);
  g.player.x = g.plat.safeX = door.x; g.cam = clamp(door.x - 200, 0, g.plat.width - W); g.events.push({ type: 'whoosh' });
}
function buy(g, o) {
  const cost = price(g), n = g.castle.bought % 3, pl = g.plat;
  if (pl.coins < cost) { g.events.push({ type: 'clank', text: 'ZA DARMO TO W SOCJALIZMIE!', x: o.x, y: o.y + 50 }); return; }
  pl.coins -= cost; g.castle.bought++; g.perks[PERKS[n]]++;
  if (PERKS[n] === 'pancerz') { g.player.maxHp += 25; g.player.hp += 25; g.castle.hp[1 - g.player.variant] += 25; }
  g.events.push({ type: 'boost', n, x: o.x, y: o.y + 50 });
}
function bossDown(g, o) {
  const room = roomOf(g); take(g, o.cx, o.cy); g.boss = null; g.plat.arena = null; g.plat.cut = 0; g.mix = 0;
  for (const f of g.plat.things) if (f !== o && (f.dmg || f.kind === 'drzwi')) f.dead = true;
  if (!room.moc) return clearLevel(g);
  g.plat.things.push({ kind: 'moc', moc: room.moc, x: o.x, y: 9 * TILE, w: 26, h: 30, t: 0 });
}
// Woła to stepPlat po ruchu.
function stepCastle(g, inp) {
  const pl = g.plat, p = g.player, c = g.castle, room = roomOf(g);
  // moc porzucona po walce czeka w komnacie
  if (room.moc && !c.can[room.moc] && !pl.things.some(o => o.boss || o.kind === 'moc')) pl.things.push({ kind: 'moc', moc: room.moc, x: pl.width / 2, y: 9 * TILE, w: 26, h: 30, t: 0 });
  if (p.y < 50) { p.y = 50; p.vy = Math.max(0, p.vy); } // przez dziurę w suficie nie da się wyskoczyć nad mapę
  gateTip(g, inp);
  c.wait = Math.max(0, (c.wait || 0) - 1); if (c.tip && --c.tip.t <= 0) c.tip = null;
  if (g.t % 40 === 0) c.hp[1 - p.variant] = Math.min(p.maxHp, c.hp[1 - p.variant] + 1); // partner odpoczywa
  if (room.trap && !c.taken[room.id + ',trap']) { // zasadzka: wyjścia zamknięte, dopóki ktoś stoi
    if (pl.age === 20) g.events.push({ type: 'rule', text: 'ZASADZKA!' });
    pl.locked = pl.things.some(o => WALKERS.includes(o.kind) && o.hp > 0);
    if (!pl.locked) { c.taken[room.id + ',trap'] = true; for (let i = 0; i < 6; i++) pl.things.push({ kind: 'moneta', w: 14, h: 16, x: clamp(p.x - 50 + i * 20, 40, pl.width - 40), y: p.y - 60, t: 0 }); g.events.push({ type: 'lock', open: true, text: 'DROGA WOLNA!', x: p.x, y: p.y + 50 }); }
  }
  let wet = false;
  for (const o of pl.things) {
    if (o.dead || !overlap(p, o)) continue;
    if (o.kind === 'moc') { o.dead = true; c.can[o.moc] = true; g.foam = g.energy = 100; heal(g); g.events.push({ type: 'rule', text: MOCE[o.moc] }, { type: 'boost', n: 0, text: 'NOWA MOC!', x: p.x, y: p.y + 50 }); }
    if (o.kind === 'serce') { o.dead = true; take(g, o.cx, o.cy); p.maxHp += 20; heal(g); g.events.push({ type: 'boost', n: 2, text: '+20 ŻYCIA', x: p.x, y: p.y + 50 }); }
    if (o.kind === 'hydrant') { wet = true; if (!pl.wet) { heal(g); g.foam = g.energy = 100; c.save = snapshot(g); g.events.push({ type: 'hydrant', x: p.x, y: p.y + 50 }); } }
    if (o.kind === 'sklep' && !c.tip) c.tip = { k: nextPower(g) || 'final', t: 90, sage: true };
  }
  pl.wet = wet;
  pl.things = pl.things.filter(o => !o.dead);
  if (g.boss) return;
  const side = p.x < 12 && inp.x < 0 ? -1 : p.x > pl.width - 12 && inp.x > 0 ? 1 : 0, to = side && room.out.includes(side < 0 ? 'L' : 'P') && roomAt(side < 0 ? room.x - 1 : room.x + room.w, room.y);
  if (to && pl.locked) { if (g.t % 60 === 0) g.events.push({ type: 'clank', text: 'NAJPIERW ROZPRAW SIĘ Z ZASADZKĄ!', x: p.x, y: p.y + 60 }); return; }
  if (to) enterRoom(g, to, side < 0 ? to.w * W - 14 : 14, p.y);
}
function castleFall(g) { // dziura w podłodze prowadzi piętro niżej
  const room = roomOf(g), p = g.player, to = roomAt(room.x + Math.floor(p.x / W), room.y + 1);
  if (!to || !to.put.some(([, y, s]) => y === 0 && !s.trim())) return false;
  const x = p.x + (room.x - to.x) * W; enterRoom(g, to, x, 50); g.plat.safeX = 7 * TILE; return true;
}
