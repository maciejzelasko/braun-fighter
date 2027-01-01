// Kontra: Braun i Korwin biegną i strzelają w ośmiu kierunkach. Jednym steruje gracz, drugim brain(). Bez DOM.
// Poziom skleja się z klocków po 11 wierszy, kafle i fizyka jak w platformówce.
// s strzelec, t działko, d dron, r biegacz, k paczka z bronią, j jedzenie, g grochówka
// z tarcza (kule odbija z przodu), u kruczek (leży pod linią strzału), v moździerz, y bezpiecznik bramy, i gejzer, ! zasadzka
const ARMS = { // rate: co ile klatek strzał; spread: rozrzut pocisków w radianach
  zwykla: { rate: 12, dmg: 10, speed: 6.5, spread: [0] },
  seria: { rate: 6, dmg: 8, speed: 7.5, spread: [0] },
  rozprysk: { rate: 17, dmg: 8, speed: 6, spread: [-0.3, -0.15, 0, 0.15, 0.3] },
  laser: { rate: 24, dmg: 24, speed: 10, spread: [0], pierce: true },
  fala: { rate: 26, dmg: 20, speed: 4.5, spread: [0], blast: 46 },
};
const ARM_ORDER = ['rozprysk', 'seria', 'laser', 'fala'];
const ARM_TEXT = { rozprysk: 'ROZPRYSK!', seria: 'SERIA!', laser: 'LASER!', fala: 'FALA PIANY!' };
const BACK_IN = 900, K_FLAT = ['################', '################'];
const K_CHUNKS = {
  a: ['', '', '', '', '', '', '', '', '          r     ', ...K_FLAT],
  b: ['', '', '', '', '', '        s       ', '    =======     ', '', '             s  ', ...K_FLAT],
  c: ['', '', '', '', '', '', '      ====      ', '', '            s   ', '#####      #####', '#####      #####'],
  d: ['', '', '       t        ', '     =====      ', '', '', '  ====    ====  ', '', '      r         ', ...K_FLAT],
  e: ['', '', '', '', '', '', '          t     ', '   s     ##     ', '  ##     ##     ', ...K_FLAT],
  f: ['', '', '     d     d    ', '', '', '', '', '', '        s       ', ...K_FLAT],
  g: ['', '', '', '        d       ', '', '', '', '', '             s  ', '####========####', '####        ####'],
  h: ['', '', '', '', '          t     ', '         ###    ', '       #####    ', '     #######    ', '   #########  s ', ...K_FLAT],
  k: ['', '', '', ' k              ', '', '', '', '', '          r     ', ...K_FLAT],
  j: ['', '', '', '', '', '     j          ', '   =====        ', '', '            r   ', ...K_FLAT],
  m: ['', '', '', '', '', '     g          ', '   =====        ', '', '            r   ', ...K_FLAT],
  n: ['', '', '', '', '', '           s    ', '  ===    ====   ', '', '', '##            ##', '##            ##'].map((r, i) => i === 8 ? '     ====       ' : r),
  p: ['', '', '', '', '', '', '', '', '        s    s  ', '#####<<<<<<<<###', '################'],
  q: ['', '', '', '', '', '        s       ', '      =====     ', '', '          z     ', ...K_FLAT],
  u: ['', '', '', '', '', '', '', '', '    u    u   u  ', ...K_FLAT],
  v: ['', '', '', '', '', '            v   ', '           ###  ', '           ###  ', '    u      ###  ', ...K_FLAT],
  i: ['', '', '', '', '', '', '', '', '   i    i   z   ', ...K_FLAT],
  l: ['', '', '', '       d        ', '', '', '', '', '', '###cccc##cccc###', '###    ##    ###'],
  y: ['           #    ', '           #    ', '           #    ', '           #    ', '        y  #    ', '           #    ', '           #    ', '           #    ', '     u     # r  ', ...K_FLAT],
  o: ['           #    ', '           #    ', '           #    ', '   y       #    ', '           #    ', '           #    ', '   ====    #    ', '           #    ', '       z   #  s ', ...K_FLAT],
  A: ['', '', '', '', '', '', '   ====        ====     ', '', '!                       ', '########################', '########################'],
  B: ['', '', '', '        ====            ', '', '', '  ===          ===      ', '', '!                       ', '########################', '########################'],
  // areny szefów
  w: ['', '', '', '', '', '', '   ====         ', '', '', ...K_FLAT],
  x: ['', '', '', '', '', '', '  ====    ====  ', '', '', ...K_FLAT],
};
// traps: fale kolejnych zasadzek; litery to typy wrogów, wchodzą na zmianę z prawej i z lewej
const K_LEVELS = [
  { map: 'akbuqjAcdkvgBmfw', run: 'eurokrata', snipe: 'urzednik', boss: 'mur', traps: [['rr', 'zr'], ['uu', 'zzr']] },
  { map: 'akpiqjuBkyvmpidAjoew', run: 'poborca', snipe: 'kontroler', boss: 'hydra', traps: [['rzr', 'sud'], ['zz', 'uurd']] },
  { map: 'akliqjlvBknyumglAjdcx', run: 'lobbysta', snipe: 'komisarz', boss: 'helikopter', traps: [['ddr', 'zsr'], ['uzu', 'zzd']] },
  { map: 'akqihjoulBkpmviyAjnfodw', run: 'czerwony', snipe: 'agitator', boss: 'serce', traps: [['zrz', 'dsu'], ['uuuu', 'zzs', 'rrrd']] },
];
const K_FOES = { s: { hp: 20, w: 20, h: 46, score: 200 }, t: { kind: 'dzialko', hp: 40, w: 26, h: 24, score: 300 }, d: { kind: 'dron', hp: 10, w: 28, h: 16, score: 150 }, r: { hp: 10, w: 20, h: 46, score: 100 },
  z: { hp: 20, w: 22, h: 46, score: 300 }, u: { kind: 'kruczek', hp: 10, w: 22, h: 14, score: 150 }, v: { kind: 'mozdzierz', hp: 30, w: 30, h: 24, score: 300 }, y: { kind: 'bezpiecznik', hp: 30, w: 38, h: 32, score: 200 } };
const K_TIPS = { z: 'TARCZA: PRZESKOCZ I STRZELAJ W PLECY', u: 'KRUCZEK PRAWNY: POŁÓŻ SIĘ [S] I STRZELAJ', v: 'MOŹDZIERZ: NIE BIEGNIJ PROSTO', y: 'BRAMA ZAMKNIĘTA: ZESTRZEL BEZPIECZNIK', i: 'GEJZER: POCZEKAJ, AŻ ZGAŚNIE', c: 'INFLACJA: GRUNT TRACI WARTOŚĆ' };
const tip = (k, id) => { if (!k.tip && !k.seen[id]) { k.seen[id] = true; k.tip = { text: K_TIPS[id], t: 240 }; } };

function initKontra(g) {
  const L = K_LEVELS[g.level], rows = Array(ROWS).fill(''), was = g.kontra, foes = [], drops = [];
  for (const id of L.map) K_CHUNKS[id].forEach((r, y) => { rows[y] += r.padEnd(K_CHUNKS[id][9].length); });
  const k = { ...L, tiles: [], foes, drops, shots: [], arena: false, next: 120, arms: was?.arms || 0, t: 0, pick: !was, traps: [...L.traps], seen: was?.seen || {}, tip: null, jets: [], spots: [], lock: null, crumble: {}, duo: was?.duo || [g.player, { ...fighter('hero', 70, 222), variant: 1 }] };
  k.tiles = rows.map((row, cy) => [...row].map((ch, cx) => {
    const x = (cx + 0.5) * TILE, y = (cy + 1) * TILE;
    if (ch === 'i') k.jets.push({ x, y, off: cx * 23 }); else if (ch === '!') k.spots.push(cx * TILE); else if (K_FOES[ch]) addFoe(k, ch, x, y); else if (ch === 'k' || ch === 'j' || ch === 'g') drops.push({ kind: { k: 'paczka', j: 'kielbasa', g: 'grochowka' }[ch], x, y, w: 26, h: 20, t: 0 }); else return ch;
    return ' ';
  }));
  k.width = k.tiles[0].length * TILE; k.spots.sort((a, b) => a - b);
  g.kontra = k; g.cam = 0; g.boss = null;
  for (const h of k.duo) Object.assign(h, { hp: h.hp > 0 ? h.hp : h.maxHp / 2, x: h === g.player ? 80 : 50, y: 9 * TILE, vx: 0, vy: 0, z: 0, w: 18, h: 50, out: 0, safe: 90, wait: 0, arm: h.arm || 'zwykla', aim: [1, 0], face: 1, state: 'idle', ground: true, safeX: 80 });
}
function addFoe(k, type, x, y, more = {}) {
  const c = { ...K_FOES[type] }; c.kind ??= type === 's' ? k.snipe : k.run;
  k.foes.push({ ...c, type, maxHp: c.hp, x, y, baseY: y, vx: -0.01, vy: 0, t: Math.floor(x) % 60, flash: 0, face: -1, ...more });
}

const mateOf = (k, h) => k.duo.find(o => o !== h);
function hurtHero(g, h, dmg, dir) {
  const k = g.kontra;
  if (h.safe > 0 || h.out) return;
  dmg *= [0.6, 0.65, 0.7, 0.75][g.level]; // pierwsze poziomy uczą
  h.hp = Math.max(0, h.hp - (h === g.player ? suitTakes(g, dmg) : dmg * 0.5 * TRUD[g.diff].dmg)); h.safe = 80; h.flash = 6; h.vy = -4;
  g.events.push({ type: 'hit', x: h.x, y: h.y + 45, dir, knock: true, hero: true });
  if (h.hp > 0) return;
  h.out = BACK_IN; h.arm = 'zwykla';
  const mate = mateOf(k, h);
  if (h !== g.player) return;
  if (mate.out) { g.state = 'over'; g.events.push({ type: 'over' }); return; }
  g.player = mate; mate.safe = 120;
  g.events.push({ type: 'boost', text: mate.variant ? 'TERAZ KORWIN!' : 'TERAZ BRAUN!', x: mate.x, y: mate.y + 20 });
}

const solidAt = (k, x, y) => isSolid(tileAt(k, Math.floor(x / TILE), Math.floor(y / TILE)));
const floorUnder = (k, x, y) => { for (let cy = Math.max(0, Math.floor(y / TILE)); cy < ROWS; cy++) { const ch = tileAt(k, Math.floor(x / TILE), cy); if (isSolid(ch) || ch === '=') return cy * TILE; } return null; };

// Ruch i strzał jednego bohatera. y > 0 na ziemi bez ruchu: leży; z ruchem: celuje w dół.
function stepHero(g, h, inp) {
  const k = g.kontra;
  h.t++; h.safe = Math.max(0, h.safe - 1); h.flash = Math.max(0, h.flash - 1); h.wait = Math.max(0, h.wait - 1);
  if (h.out) { // po przerwie wraca z połową zdrowia, spadając z góry
    if (--h.out === 0) Object.assign(h, { hp: h.maxHp / 2, safe: 120, x: g.player.x, y: 60, vy: 0 }); // nad graczem, bo stały punkt ekranu bywa wewnątrz bramy
    return;
  }
  const prone = h.ground && inp.y > 0 && !inp.x, drop = prone && inp.jump && tileAt(k, Math.floor(h.x / TILE), Math.floor((h.y + 2) / TILE)) === '=';
  h.h = prone ? 22 : 50;
  h.vx = prone ? 0 : inp.x * 2.4; if (inp.x) h.face = Math.sign(inp.x);
  h.aim = prone || (!inp.x && !inp.y) ? [h.face, 0] : [Math.sign(inp.x), Math.sign(inp.y)];
  if (drop) { h.y += 2; h.ground = false; }
  else if (inp.jump && h.ground && !prone) { h.vy = -JUMP_V; h.held = true; g.events.push({ type: 'jump' }); }
  if (h.held && h.vy < -4.5 && !inp.jumpHeld) h.vy = -4.5;
  if (h.vy >= 0) h.held = false;
  moveBody(k, h);
  h.x = clamp(h.x, g.cam + 12, Math.min(g.cam + W - 12, k.arena ? k.wall : Infinity));
  if (h.ground) {
    if (tileAt(k, Math.floor(h.x / TILE), Math.floor((h.y + 2) / TILE)) === '<') h.x = Math.max(g.cam + 12, h.x - 1);
    const cx = Math.floor(h.x / TILE), cy = Math.floor((h.y + 2) / TILE);
    if (tileAt(k, cx, cy) === 'c') { k.crumble[cx + ',' + cy] ??= 26; tip(k, 'c'); }
    else if ([-1, 0, 1].every(d => solidAt(k, h.x + d * TILE, h.y + 2) && tileAt(k, cx + d, cy) !== 'c')) h.safeX = h.x;
  }
  if (h.y > H + 50) { // przepaść: wraca na ostatni pewny grunt
    h.safe = 0; hurtHero(g, h, 18, 0);
    h.x = Math.max(h.safeX, g.cam + 30); while (floorUnder(k, h.x, 0) === null) h.x += TILE;
    Object.assign(h, { y: floorUnder(k, h.x, 0), vy: 0 });
  }
  if (inp.x && h.ground) h.walk += 2.6;
  h.state = !h.ground ? 'jump' : inp.x ? 'walk' : 'idle';
  if (inp.hitHeld && !h.wait) fire(g, h);
}
const muzzle = h => h.h < 30 ? [h.x + h.face * 24, h.y - 9] : [h.x + h.aim[0] * 17, h.y - 31 + h.aim[1] * 19];
function fire(g, h) {
  const a = ARMS[h.arm], [x, y] = muzzle(h), dir = Math.atan2(h.aim[1], h.aim[0]), mine = h === g.player;
  h.wait = a.rate;
  for (const s of a.spread) g.kontra.shots.push({ own: true, arm: h.arm, variant: h.variant, x, y, vx: Math.cos(dir + s) * a.speed, vy: Math.sin(dir + s) * a.speed, dmg: a.dmg * (mine ? g.hot ? 2 : 1 : 0.5), t: 0, hit: [] });
  if (mine) g.events.push({ type: 'pew' });
}

// Partner (i bot w testach): celuje w najbliższego, skacze nad przepaścią i pociskami, trzyma się celu x.
function brain(g, h, goal, leash = Infinity) { // leash: dalej od celu x najpierw wraca, potem strzela
  const k = g.kontra, inp = { x: 0, y: 0, hitHeld: false, jump: false, jumpHeld: true }, off = goal - h.x;
  const at = o => [o.x - h.x, o.y - o.h / 2 - (h.y - 31)], dist = o => Math.hypot(...at(o));
  const prey = k.foes.filter(o => !o.shut && !guards(o, h.x, h.arm) && !(o.type === 'z' && !h.ground && Math.abs(o.x - h.x) < 40) && o.x > g.cam - 10 && o.x < g.cam + W + 10).sort((a, b) => dist(a) - dist(b))[0];
  if (Math.abs(off) > 16) inp.x = Math.sign(off);
  if (prey && Math.abs(off) < leash) {
    const [dx, dy] = at(prey), a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, ax = Math.round(Math.cos(a)), ay = Math.round(Math.sin(a));
    const miss = Math.abs(Math.sin(a) * dx - Math.cos(a) * dy); // jak daleko od celu przejdzie pocisk
    inp.hitHeld = miss < (ax ? prey.h / 2 + 12 : prey.w / 2 + 2); // pionowo liczy się szerokość celu
    if (!inp.x || inp.hitHeld) { inp.y = ay; if (ax !== 0 ? ax !== h.face || ay : 0) inp.x = ax; else if (ax && inp.x === -ax) inp.x = 0; else if (!ax && Math.abs(off) < 60) inp.x = 0; }
    if (!inp.hitHeld && !inp.x && Math.abs(dy) > 30) inp.x = Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : -Math.sign(dx) || 1; // szuka linii strzału
    if (inp.y > 0 && !inp.x) inp.y = 0;
    if (prey.h < 20 && h.ground && Math.abs(dx) < 190 && Math.abs(prey.y - h.y) < 12) { const side = Math.sign(dx) || 1; if (h.face === side) { inp.x = 0; inp.y = 1; inp.hitHeld = true; return inp; } inp.x = side; inp.y = 0; } // leży i strzela w kruczka
  }
  if (!h.ground) return inp;
  const near = k.shots.find(s => !s.own && Math.abs(s.x + s.vx * 12 - h.x) < 18 && s.y + s.vy * 12 > h.y - 56 && s.y + s.vy * 12 < h.y + 4);
  const bump = k.foes.find(o => 'rz'.includes(o.type) && Math.abs(o.x - h.x) < 44 && Math.abs(o.y - h.y) < 30);
  const d = inp.x || h.face, gap = inp.x && floorUnder(k, h.x + d * 16, h.y - 4) === null, wall = inp.x && solidAt(k, h.x + d * 20, h.y - 8);
  const jet = inp.x && k.jets.find(j => (j.x - h.x) * d > 0 && Math.abs(j.x - h.x) < 46 && jetPhase(k, j) > 70);
  if (jet) { inp.x = 0; return inp; }
  if (gap || wall || bump) inp.jump = true;
  else if (near) { if (near.y + near.vy * 12 < h.y - 24) { inp.x = 0; inp.y = 1; } else inp.jump = true; }
  return inp;
}

// Tarcza zatrzymuje kule lecące w jej przód; piana z broni F i strzał z góry ją omijają.
const guards = (o, x, arm) => o.type === 'z' && arm !== 'fala' && (x - o.x) * o.face > 0;
// Gejzer: 0-94 cisza, 95-124 ostrzeżenie, 125-169 wybuch.
const jetPhase = (k, j) => (k.t + j.off) % 170;
function stepKontraTerrain(g) {
  const k = g.kontra;
  if (k.tip && --k.tip.t <= 0) k.tip = null;
  for (const j of k.jets) {
    if (j.x < g.cam - 20 || j.x > g.cam + W - 40) continue;
    tip(k, 'i'); const c = jetPhase(k, j), box = { x: j.x, y: j.y, w: 26, h: 96 };
    if (c === 125) g.events.push({ type: 'whoosh' });
    if (c < 125) continue;
    for (const h of k.duo) if (!h.out && overlap(h, box)) hurtHero(g, h, 14, 0);
    for (const o of k.foes) if (!o.part && !o.dead && overlap(o, box)) hitFoe(g, o, 2);
  }
  for (const key in k.crumble) { // kafel pęka, a po chwili wraca, więc przejście nigdy nie znika na dobre
    const [x, y] = key.split(',').map(Number), c = --k.crumble[key];
    if (c === 0) k.tiles[y][x] = ' ';
    else if (c < -130 && k.duo.every(h => h.out || Math.abs(h.x - (x + 0.5) * TILE) > 30 || h.y < y * TILE)) { k.tiles[y][x] = 'c'; delete k.crumble[key]; }
  }
  // zasadzka: ekran staje, dopóki nie padną wszystkie fale
  const spot = k.spots[0];
  if (!k.lock && spot !== undefined && g.cam >= spot) { k.spots.shift(); g.cam = spot; k.lock = { x: spot, waves: [...k.traps.shift()], wait: 50 }; g.events.push({ type: 'lock', text: 'ZASADZKA!', x: spot + W / 2, y: 200 }); }
  const L = k.lock; if (!L || k.foes.some(o => o.trap && !o.dead) || --L.wait > 0) return;
  const wave = L.waves.shift(); L.wait = 30;
  if (!wave) { k.lock = null; k.next = 120; g.score += 1000; g.energy = Math.min(100, g.energy + 25); g.events.push({ type: 'lock', open: true, text: 'DROGA WOLNA!', x: L.x + W / 2, y: 200 }); return; }
  [...wave].forEach((c, i) => {
    const left = i % 2, x = L.x + (c === 'd' ? 110 + i * 70 : left ? -14 - i * 9 : W + 14 + i * 9);
    addFoe(k, c, x, c === 'd' ? -20 : 9 * TILE, { awake: true, trap: L.x, dir: left ? 1.7 : -1.7, face: left ? 1 : -1 });
  });
}

function hitFoe(g, o, dmg) {
  const k = g.kontra;
  if (o.shut) { if (k.t % 8 === 0) g.events.push({ type: 'clank', text: o.shut, x: o.x, y: o.y + 50 }); return; }
  o.hp = Math.max(0, o.hp - dmg / TRUD[g.diff].hp); o.flash = 5;
  g.events.push({ type: 'bosshit', x: o.x, y: o.y - o.h / 2 });
  if (o.hp > 0 || o.dead) return;
  o.dead = true; g.score += o.score; g.energy = Math.min(100, g.energy + 8);
  g.events.push({ type: o.part ? 'boom' : 'pop', x: o.x, y: o.y - o.h / 2 });
  if (o.type === 'y') { const cx = Math.floor(o.x / TILE); for (const row of k.tiles.slice(0, 9)) for (let x = cx; x < cx + 9; x++) if (row[x] === '#') row[x] = ' '; g.events.push({ type: 'lock', open: true, text: 'BRAMA OTWARTA!', x: o.x + 30, y: 200 }); }
  if (KINDS[o.kind] && Math.random() < 0.3) g.events.push({ type: 'quip', kind: o.kind, x: o.x, y: o.y + 50 });
}
const shootAt = (g, x, y, speed, spread = 0, more = {}) => { const p = g.player, a = Math.atan2(p.y - p.h / 2 - y, p.x - x) + spread; g.kontra.shots.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, dmg: 10, t: 0, ...more }); };

// Salwa: kasuje wrogie pociski i rani wszystkich na ekranie; ładuje się pokonanymi.
function salvo(g) {
  const k = g.kontra, p = g.player;
  g.energy = 0; p.safe = Math.max(p.safe, 60); k.shots = k.shots.filter(s => s.own);
  for (const o of k.foes) if (!o.shut && o.x > g.cam - 10 && o.x < g.cam + W + 10) hitFoe(g, o, 40);
  g.events.push({ type: 'foamwave', x: p.x, y: p.y, text: p.variant ? 'SALWA HONOROWA!' : undefined });
}
function stepKontraFoe(g, o) {
  const k = g.kontra, p = g.player;
  if (o.x > g.cam + W + 30 && !o.awake) return;
  o.awake = true; o.t++; o.flash = Math.max(0, o.flash - 1);
  if (o.x < g.cam - 50 || o.y > H + 60) { o.dead = true; return; }
  if (K_TIPS[o.type] && o.x < g.cam + W - 30) tip(k, o.type);
  if (o.type === 'r') { // biegnie, nad przepaścią i ścianą skacze
    o.vx = o.dir ??= p.x < o.x ? -1.5 : 1.5;
    if (o.ground && (o.wall || floorUnder(k, o.x + Math.sign(o.vx) * 14, o.y - 4) === null)) o.vy = -7.5;
    moveBody(k, o);
    if (o.trap !== undefined && (o.x < o.trap + 14 && o.dir < 0 || o.x > o.trap + W - 14 && o.dir > 0)) o.dir *= -1; // w zasadzce zawraca
  } else if (o.type === 'd') {
    if (o.trap !== undefined && o.baseY < 84) o.baseY += 1.5;
    o.x += Math.sin(o.t / 50) * 1.5; o.y = o.baseY + Math.sin(o.t / 23) * 14;
    if (o.t % 120 === 60) k.shots.push({ x: o.x, y: o.y, vx: 0, vy: 2.2, dmg: 10, t: 0 });
  } else if (o.type === 'z') { // idzie na gracza, obraca się z opóźnieniem, więc da się zajść od tyłu
    const dx = p.x - o.x; o.turn = dx * o.face < 0 ? (o.turn || 0) + 1 : 0; if (o.turn > 85) { o.face *= -1; o.turn = 0; }
    const line = k.foes.some(f => f !== o && f.type === 'z' && !f.dead && (f.x - o.x) * o.face > 0 && Math.abs(f.x - o.x) < 44 && Math.abs(f.y - o.y) < 20); // nie wchodzą na siebie
    const walk = (Math.abs(dx) > 26 || (o.trap !== undefined && (o.x < o.trap + 20 || o.x > o.trap + W - 20))) && !o.turn && !line && floorUnder(k, o.x + o.face * 14, o.y - 4) !== null; o.vx = o.face * (walk ? 0.9 : 0.01);
    moveBody(k, o);
    if (o.t % 150 === 110 && !o.turn) k.shots.push({ x: o.x + o.face * 18, y: o.y - 30, vx: o.face * 2.6, vy: 0, dmg: 10, t: 0 });
  } else if (o.type === 'u') { // czeka, a z bliska pełznie i wybucha przy dotyku
    const dx = p.x - o.x; if (Math.abs(dx) < 200 || o.trap !== undefined) o.vx = Math.sign(dx || 1) * 1.1; else o.vx = -0.01;
    if (floorUnder(k, o.x + Math.sign(o.vx) * 12, o.y - 4) === null) o.vx = 0.01;
    moveBody(k, o);
  } else if (o.type === 'v') { // celuje tam, dokąd gracz biegnie
    if (o.t % 120 === 80 && o.x - p.x < 400) { const T = 74, tx = p.x + p.vx * 50, x = o.x - 8, y = o.y - 26; k.shots.push({ x, y, vx: (tx - x) / T, vy: (216 - y) / T - 0.05 * T, grav: 0.1, dmg: 16, t: 0, look: 'wezwanie', mark: tx }); g.events.push({ type: 'whoosh' }); }
  } else if (o.type !== 'y') {
    o.face = p.x < o.x ? -1 : 1; o.vx = o.face * 0.01;
    if (o.type === 's') { if (o.trap !== undefined && (o.x < o.trap + 40 || o.x > o.trap + W - 40)) o.vx = o.x < o.trap + W / 2 ? 1.5 : -1.5; moveBody(k, o); }
    const c = o.t % (o.type === 't' ? 150 : 125);
    if (o.type === 't' ? c === 100 || c === 112 || c === 124 : c === 90) shootAt(g, o.x + o.face * 14, o.y - o.h * 0.6, 2.3);
  }
  for (const h of k.duo) if (!h.out && o.type !== 'y' && overlap(h, o)) {
    hurtHero(g, h, o.type === 'u' ? 16 : 10, h.x < o.x ? -1 : 1);
    if (o.type === 'u') { o.dead = true; g.events.push({ type: 'boom', x: o.x, y: o.y - 8 }); break; }
    if (o.type === 'z' && h.y > o.y - 34) h.x = Math.max(g.cam + 12, o.x + (h.x < o.x ? -1 : 1) * (o.w + h.w) / 2); // przez tarczę się nie przebiegnie
  }
}

// --- szefowie: część z hp to zwykły wróg z part; pasek szefa sumuje części ---
const part = (k, kind, x, y, w, h, hp, more) => { const o = { kind, part: true, type: 'p', x, y, w, h, hp, maxHp: hp, score: 800, flash: 0, t: 0, vx: -0.01, face: -1, baseX: x, baseY: y, awake: true, ...more }; k.foes.push(o); return o; };
const K_BOSS = {
  mur: { // najpierw działka, potem pieczęć
    start(k, r) { k.wall = r - 92; part(k, 'armata', r - 62, 96, 48, 34, 55); part(k, 'armata', r - 62, 216, 48, 34, 55); part(k, 'pieczec', r - 42, 164, 52, 52, 150, { shut: 'NAJPIERW DZIAŁKA!' }); },
    step(g, k, b, parts) {
      const guns = parts.filter(o => o.kind === 'armata'), core = parts.find(o => o.kind === 'pieczec');
      guns.forEach(o => { if (b.t % 120 === (o.baseY > 150 ? 20 : 80)) for (const s of [-0.16, 0.16]) shootAt(g, o.x - 30, o.y - 17, 2.5, s); });
      if (core && !guns.length) { core.shut = null; if (b.t % 70 === 0) for (const s of [-0.5, -0.25, 0, 0.25, 0.5]) shootAt(g, core.x - 30, core.y - 26, 2.3, s); }
      if (b.t % 170 === 100) addFoe(k, 'r', k.wall + 20, 9 * TILE, { awake: true });
    },
  },
  hydra: { // trzy głowy; im mniej zostało, tym szybciej plują
    start(k, r) { k.wall = r - 120; ['PIT', 'CIT', 'VAT'].forEach((name, i) => part(k, 'glowa', r - 90 + i * 12, 92 + i * 56, 46, 36, 105, { name, n: i })); },
    step(g, k, b, parts) {
      const every = 50 + parts.length * 32;
      for (const o of parts) {
        o.x = o.baseX + Math.sin(b.t / 34 + o.n * 2) * 26; o.y = o.baseY + Math.sin(b.t / 25 + o.n) * 15;
        const c = (b.t + o.n * 47) % every; o.open = c > every - 24;
        if (c === 0) { if (o.n === 1) for (const s of [-0.28, 0, 0.28]) shootAt(g, o.x - 26, o.y - 16, 2.2, s); else if (o.n === 2) k.shots.push({ x: o.x - 26, y: o.y - 20, vx: -2.6, vy: -3.6, grav: 0.1, dmg: 10, t: 0, look: 'moneta' }); else shootAt(g, o.x - 26, o.y - 16, 3); }
      }
    },
  },
  helikopter: { // zrzuca inflację: monety odbijają się od ziemi, a co jakiś czas schodzi nisko
    start(k, r) { part(k, 'helikopter', r - 120, 90, 108, 46, 560); },
    step(g, k, b, [o]) {
      const c = b.t % 620, low = c > 430 && c < 590;
      if (!low) { o.x = k.end - W / 2 + Math.sin(b.t / 75) * 170; o.y += clamp(88 + Math.sin(b.t / 30) * 8 - o.y, -2.5, 2.5); }
      else { if (c === 431) { o.face = o.x > k.end - W / 2 ? -1 : 1; g.events.push({ type: 'whoosh' }); } o.y += clamp(172 - o.y, -2.5, 2.5); if (c > 480) o.x = clamp(o.x + o.face * 3.6, k.end - W + 50, k.end - 50); }
      if (!low && b.t % (b.hp < b.maxHp / 2 ? 34 : 48) === 0) k.shots.push({ x: o.x, y: o.y, vx: (Math.random() - 0.5) * 2.4, vy: 1, grav: 0.1, bounce: 2, dmg: 10, t: 0, look: 'moneta' });
      if (b.t % 260 === 130) addFoe(k, 'r', o.x, o.y + 46, { awake: true });
    },
  },
  serce: { // odporne, dopóki zaciska się na nim czerwona taśma
    start(k, r) { k.wall = r - 112; part(k, 'serce', r - 62, 182, 84, 84, 300); },
    step(g, k, b, [o]) {
      const c = b.t % 260, open = c >= 110; o.shut = open ? null : 'CZERWONA TAŚMA!';
      if (c === 110) { g.events.push({ type: 'lock', open: true, text: 'SERCE ODSŁONIĘTE!', x: o.x - 40, y: o.y + 60 }); for (let i = 0; i < 7; i++) { const a = Math.PI * (0.62 + i * 0.125); k.shots.push({ x: o.x - 30, y: o.y - 42, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2, dmg: 10, t: 0 }); } }
      if (!open && c % 50 === 20) shootAt(g, o.x - 40, o.y - 50, 2.6);
      if (c % 130 === 60 && k.foes.length < 6) k.foes.push({ kind: 'paragraf', type: 'l', x: o.x - 50, y: 60 + Math.random() * 90, baseY: 0, w: 22, h: 22, hp: 8, maxHp: 8, score: 50, vx: -1, vy: 0, t: 0, flash: 0, awake: true });
    },
  },
};
function stepKontraBoss(g) {
  const k = g.kontra, b = g.boss, parts = k.foes.filter(o => o.part && !o.dead);
  if (!b || g.cleared) return;
  b.t++; b.hp = parts.reduce((s, o) => s + o.hp, 0);
  if (parts.length) { if (b.t > 50) K_BOSS[b.kind].step(g, k, b, parts); return; }
  g.score += 3000; for (const o of k.foes) o.dead = true; k.shots = [];
  clearLevel(g);
}

function dropArm(g, x, y) { const k = g.kontra; k.drops.push({ kind: 'bron', arm: ARM_ORDER[k.arms++ % 4], x, y, w: 26, h: 22, vx: 0, vy: -4, t: 0, loose: true }); }
function stepDrops(g) {
  const k = g.kontra;
  for (const o of k.drops) {
    if (o.x > g.cam + W + 20) continue;
    o.t++;
    if (o.kind === 'paczka') { o.baseY ??= o.y; o.x += 1.3; o.y = o.baseY + Math.sin(o.t / 16) * 22; if (o.x < g.cam - 30 || o.t > 700) o.dead = true; continue; }
    if (o.loose) moveBody(k, o);
    if (o.y > H + 40 || o.x < g.cam - 40) o.dead = true;
    const h = [g.player, mateOf(k, g.player)].find(h => !h.out && overlap(h, o)); // pierwszeństwo ma gracz
    if (!h) continue;
    o.dead = true;
    if (o.kind === 'bron') { h.arm = o.arm; g.events.push({ type: 'boost', text: ARM_TEXT[o.arm], x: h.x, y: h.y + 20 }); }
    else if (o.kind === 'grochowka') suitUp(g);
    else { for (const m of k.duo) if (!m.out) m.hp = Math.min(m.maxHp, m.hp + 30); g.events.push({ type: 'eat', x: h.x, y: h.y + 45 }); }
  }
  k.drops = k.drops.filter(o => !o.dead);
}
function stepShotsKontra(g) {
  const k = g.kontra;
  for (const s of k.shots) {
    s.t++; s.vy += s.grav || 0; s.x += s.vx; s.y += s.vy;
    if (s.bounce && s.vy > 0 && solidAt(k, s.x, s.y + 5)) { s.bounce--; s.vy = -3.4; } else if (s.t > 2 && solidAt(k, s.x, s.y)) s.dead = true;
    if (s.x < g.cam - 20 || s.x > g.cam + W + 20 || s.y < -30 || s.y > H + 20) s.dead = true;
    const box = { x: s.x, y: s.y + 4, w: 8, h: 8 };
    if (!s.own) { for (const h of k.duo) if (!s.dead && !h.out && !h.safe && overlap(h, box)) { s.dead = true; hurtHero(g, h, s.dmg, Math.sign(s.vx)); } continue; }
    const pack = k.drops.find(o => o.kind === 'paczka' && o.x < g.cam + W && overlap(box, { ...o, w: 34, h: 30 }));
    if (pack) { pack.dead = s.dead = true; g.events.push({ type: 'pop', x: pack.x, y: pack.y - 10 }); dropArm(g, pack.x, pack.y); }
    for (const o of k.foes) {
      if (s.dead || o.dead || s.hit.includes(o) || !overlap(box, o)) continue;
      if (guards(o, s.x - s.vx, s.arm) && Math.abs(s.vx) > Math.abs(s.vy) * 1.5) { s.dead = true; if (k.t % 4 === 0) g.events.push({ type: 'clank', text: 'TARCZA!', x: o.x, y: o.y + 50 }); continue; }
      const a = ARMS[s.arm]; s.hit.push(o); hitFoe(g, o, s.dmg); if (!a.pierce) s.dead = true;
      if (a.blast) { g.events.push({ type: 'pop', x: s.x, y: s.y }); for (const f of k.foes) if (f !== o && !f.dead && Math.hypot(f.x - s.x, f.y - f.h / 2 - s.y) < a.blast) hitFoe(g, f, s.dmg); }
    }
  }
  k.shots = k.shots.filter(s => !s.dead);
}

function stepKontra(g, inp) {
  const k = g.kontra;
  if (k.pick) { // wybór bohatera: czas jeszcze nie płynie
    g.levelT = g.t;
    if (inp.x && inp.x !== k.held) { const want = inp.x > 0 ? 1 : 0; g.player = k.duo.find(h => h.variant === want); }
    k.held = inp.x;
    if (inp.hit || inp.jump) { k.pick = false; g.energy = 50; g.player.x = 80; mateOf(k, g.player).x = 50; g.events.push({ type: 'korwin', x: 120, y: 200 }); }
    return;
  }
  k.t++;
  if (inp.laser) { if (g.energy >= 100) salvo(g); else g.events.push({ type: 'empty' }); }
  const end = k.width - W;
  stepHero(g, g.player, inp);
  if (g.state !== 'play') return;
  const ally = mateOf(k, g.player);
  stepHero(g, ally, brain(g, ally, k.arena ? Math.max(g.cam + 40, g.player.x - 60) : g.player.x - 44, 110));
  if (!ally.out && (ally.x < g.cam + 14 && ally.wall || Math.abs(ally.x - g.player.x) > 260)) Object.assign(ally, { x: g.player.x, y: 50, vy: 0, safe: 60 });
  g.cam = k.lock ? k.lock.x : clamp(Math.max(g.cam, g.player.x - 190), 0, end);
  stepKontraTerrain(g);
  if (!k.arena && g.cam >= end - 1) {
    k.arena = true; k.end = k.width; k.wall = Infinity; g.cam = end;
    K_BOSS[k.boss].start(k, k.width);
    const hp = k.foes.reduce((s, o) => s + (o.part ? o.hp : 0), 0);
    g.boss = { kind: k.boss, hp, maxHp: hp, t: 0 }; g.events.push({ type: 'boss', kind: k.boss });
  }
  if (!k.arena && !k.lock && --k.next <= 0) { // kolejni biegacze, czasem zza pleców
    k.next = ([140, 90, 80, 70][g.level] + Math.random() * 60) / TRUD[g.diff].rate;
    const back = Math.random() < 0.2, x = back ? g.cam + 2 : g.cam + W + 20, y = floorUnder(k, x, 60);
    if (y !== null && k.foes.filter(o => o.type === 'r' && o.awake).length < 4) addFoe(k, 'r', x, y, { dir: back ? 1.9 : -1.5, awake: true });
  }
  if (k.arena && k.t % 900 === 0) { const x = g.cam + 60 + Math.random() * 200; k.drops.push({ kind: 'kielbasa', x, y: 60, w: 26, h: 20, vx: 0, vy: 0, t: 0, loose: true }); }
  if (k.arena && k.t % 700 === 300) k.drops.push({ kind: 'paczka', x: g.cam - 10, y: 90, w: 26, h: 20, t: 0 });
  for (const o of k.foes) if (o.type === 'l') { // paragraf-larwa leci do gracza
    o.t++; o.flash = Math.max(0, o.flash - 1); const a = Math.atan2(g.player.y - 20 - o.y, g.player.x - o.x); o.vx += (Math.cos(a) * 1.5 - o.vx) * 0.04; o.vy += (Math.sin(a) * 1.5 - o.vy) * 0.04; o.x += o.vx; o.y += o.vy;
    for (const h of k.duo) if (!h.out && overlap(h, o)) { hurtHero(g, h, 8, Math.sign(o.vx)); o.dead = true; }
  } else if (o.part) { o.t++; o.flash = Math.max(0, o.flash - 1); for (const h of k.duo) if (!h.out && overlap(h, o)) hurtHero(g, h, 12, -1); }
  else stepKontraFoe(g, o);
  stepShotsKontra(g); stepDrops(g); stepKontraBoss(g);
  k.foes = k.foes.filter(o => !o.dead);
}
