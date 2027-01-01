// Gabinety 3D: widok z oczu, labirynt na siatce. Jednostka = jedno pole. Bez DOM.
// # segregatory, W okienko, P plakat, X drzwi na pieczątki; S start, s pieczątka, h kiełbasa, b bateria, g grochówka
// e eurokrata, k KSeF, t ETS, c komisarz, z szef ZUS
const MAZE = [
  '######W#####P#######W#',
  '#S....#......#...q..s#',
  '#.....#..q...#.......#',
  '#.....P......W....k..#',
  '#.........#..........#',
  '###.###...#..#####.###',
  '#.....#####..#...#...#',
  '#..q..W...#..#.k.....#',
  '#.....#.s.#g.#...#...#',
  '#.h...#...#..W...###.#',
  '###.###.q.#..#.h.#...#',
  '#.................q..#',
  '#..k..#...#..#...#...#',
  '#.....#..k#..#####.###',
  '#.b...#...#..P.......#',
  '####.##...#..#..q....#',
  '#.....#####..#.....s.#',
  '#.q......o...#..k.o..#',
  '#.....#.......b......#',
  '#######X##############',
  '#.............g......#',
  '#..........z.........#',
  '#.h................b.#',
  '#....................#',
  '########W###P###W#####',
];
// o beczka z proszkiem: wybucha od ciosu, lasera i pocisku, rani wszystkich w pobliżu
// Piętra: pierwsze ręczne, kolejne z ziarna (zawsze takie same). Szef czeka w sali za drzwiami X.
const FLOORS = [
  { map: MAZE },
  { seed: 11, foes: 'dddddlll', boss: 'f' },
  { seed: 23, foes: 'ccccctttjj', boss: 'y' },
  { seed: 37, foes: 'iiiippppeeee', boss: 'm' },
  { seed: 41, foes: 'aaaaavvvvv', boss: 'n' },
  { seed: 59, foes: 'UvTvUvTvUvTv', boss: 'r' },
  { seed: 73, foes: 'OOOOOOOjjjjj', boss: 'u' },
];
function buildFloor({ map, seed, foes, boss }) {
  if (map) return map;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, int = n => Math.floor(rnd() * n);
  const w = 21, h = 19, m = Array.from({ length: h }, () => Array(w).fill('#')), stack = [[1, 1]];
  m[1][1] = '.';
  while (stack.length) { // korytarze: przeszukiwanie w głąb po nieparzystych polach
    const [x, y] = stack.at(-1), next = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([a, b]) => m[y + b]?.[x + a] === '#' && x + a > 0 && x + a < w - 1);
    if (!next.length) { stack.pop(); continue; }
    const [a, b] = next[int(next.length)];
    m[y + b / 2][x + a / 2] = m[y + b][x + a] = '.'; stack.push([x + a, y + b]);
  }
  for (let i = 0; i < 70; i++) { const x = 1 + int(w - 2), y = 1 + int(h - 2); if ((x + y) % 2) m[y][x] = '.'; } // pętle, żeby dało się obejść wroga
  for (let i = 0; i < 4; i++) { const x = 3 + int(7) * 2, y = 3 + int(6) * 2; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) m[y + b][x + a] = '.'; }
  const put = (ch, far) => { for (;;) { const x = 1 + int(w - 2), y = 1 + int(h - 2); if (m[y][x] === '.' && x + y > far) { m[y][x] = ch; return; } } };
  m[1][1] = 'S'; m[1][w - 2] = m[h - 2][1] = m[h - 2][w - 2] = 's';
  for (const ch of foes) put(ch, 9);
  for (const ch of 'hhbbgoooo') put(ch, 6);
  m.forEach(row => row.forEach((ch, x) => { if (ch === '#' && rnd() < 0.14) row[x] = rnd() < 0.5 ? 'W' : 'P'; }));
  m[h - 1][9] = 'X'; // pole nad drzwiami jest nieparzyste, więc zawsze wolne
  const room = ['.'.repeat(w - 2), '.'.repeat(9) + boss + '.'.repeat(w - 12), '.h' + '.'.repeat(w - 6) + 'b.', 'g' + '.'.repeat(w - 3)];
  return [...m.map(r => r.join('')), ...room.map(r => '#' + r + '#'), '###W###P###W###P#####'];
}
const MAZE_FAN = { zus: [-0.25, 0, 0.25], fiskus: [0, 1, 2, 3, 4, 5, 6, 7].map(i => i * Math.PI / 4), zielony: [-0.5, -0.25, 0, 0.25, 0.5], robespierre: [-0.12, 0.12], lenin: [-0.3, 0, 0.3], marks: [-0.1, 0.1], luter: [-0.22, 0, 0.22] }; // rozrzut strzałów szefa
const MAZE_FOES = { q: 'urzednik', d: 'poborca', v: 'czerwony', O: 'obrazoburca', T: 'sankiulota', U: 'pamflecista', u: 'luter', j: 'rys', a: 'agitator', n: 'lenin', r: 'marks', p: 'posel', i: 'sledczy', l: 'lad', f: 'fiskus', y: 'zielony', m: 'robespierre', e: 'eurokrata', k: 'ksef', t: 'ets', c: 'komisarz', z: 'zus' };
const STAMPS = 3;

function initMaze(g) {
  const m = { map: buildFloor(FLOORS[g.level]).map(r => [...r]), x: 1.5, y: 1.5, a: 0.3, foes: [], puffs: [], picks: [], barrels: [], shots: [], stamps: 0, swing: 0, beam: 0, bob: 0, foaming: false };
  m.map.forEach((row, y) => row.forEach((ch, x) => {
    const at = { mx: x + 0.5, my: y + 0.5 };
    if (ch === 'S') Object.assign(m, { x: at.mx, y: at.my });
    else if (MAZE_FOES[ch]) m.foes.push(Object.assign(fighter(MAZE_FOES[ch], 0, 0), at, { awake: false }));
    else if (ch === 'o') m.barrels.push({ kind: ch, ...at });
    else if ('shbg'.includes(ch)) m.picks.push({ kind: ch, ...at });
    else return;
    row[x] = '.';
  }));
  for (const f of m.foes) f.hp = f.maxHp = Math.min(f.hp, 280);
  m.a = m.map[1][2] === '.' ? 0.2 : Math.PI / 2; // twarzą do korytarza
  g.maze = m;
}
const wallAt = (m, x, y) => m.map[Math.floor(y)]?.[Math.floor(x)] !== '.';

// DDA: pierwsza ściana na promieniu, odległość wzdłuż kierunku (dx, dy).
function castRay(m, x, y, dx, dy) {
  let cx = Math.floor(x), cy = Math.floor(y), side = 0;
  const ix = Math.abs(1 / dx), iy = Math.abs(1 / dy), sx = Math.sign(dx), sy = Math.sign(dy);
  let tx = dx < 0 ? (x - cx) * ix : (cx + 1 - x) * ix, ty = dy < 0 ? (y - cy) * iy : (cy + 1 - y) * iy;
  for (let i = 0; i < 64; i++) {
    if (tx < ty) { tx += ix; cx += sx; side = 0; } else { ty += iy; cy += sy; side = 1; }
    const ch = m.map[cy]?.[cx];
    if (ch !== '.') {
      const dist = side ? ty - iy : tx - ix, hit = side ? x + dist * dx : y + dist * dy;
      return { dist, side, ch, u: hit - Math.floor(hit) };
    }
  }
  return { dist: 64, side: 0, ch: '#', u: 0 };
}
function sees(m, o) {
  const dx = o.mx - m.x, dy = o.my - m.y, d = Math.hypot(dx, dy) || 0.01;
  return castRay(m, m.x, m.y, dx / d, dy / d).dist > d;
}
function slide(m, o, kx, ky, dx, dy, rad = 0.25) {
  const free = (x, y) => !wallAt(m, x - rad, y - rad) && !wallAt(m, x + rad, y - rad) && !wallAt(m, x - rad, y + rad) && !wallAt(m, x + rad, y + rad);
  if (free(o[kx] + dx, o[ky])) o[kx] += dx;
  if (free(o[kx], o[ky] + dy)) o[ky] += dy;
}

// Położenie względem wzroku: d = w głąb, s = w bok.
function inView(m, o) {
  const dx = o.mx - m.x, dy = o.my - m.y, c = Math.cos(m.a), s = Math.sin(m.a);
  return { d: dx * c + dy * s, s: -dx * s + dy * c };
}

function hurtMaze(g, dmg, f) {
  const p = g.player;
  if (p.safe > 0 || p.hp <= 0) return;
  p.hp = Math.max(0, p.hp - suitTakes(g, dmg)); p.safe = 30; p.flash = 12;
  g.events.push({ type: 'ouch' });
  if (f?.kind === 'zus') { g.energy = Math.max(0, g.energy - 15); g.events.push({ type: 'tax', text: 'SKŁADKA POBRANA!', x: W / 2, y: 220 }); }
}
function blast(g, b) {
  const m = g.maze, near = o => Math.hypot(o.mx - b.mx, o.my - b.my) < 2.2;
  if (!m.barrels.includes(b)) return;
  m.barrels = m.barrels.filter(o => o !== b);
  m.puffs.push({ kind: 'puff', mx: b.mx, my: b.my, t: 0 });
  g.events.push({ type: 'boom', x: W / 2, y: 190 });
  for (const f of m.foes) if (near(f)) hitMazeFoe(g, f, 60);
  if (Math.hypot(m.x - b.mx, m.y - b.my) < 1.6) hurtMaze(g, 15);
  for (const o of m.barrels) if (near(o)) blast(g, o);
}
// Najkrótsza droga do najbliższej pieczątki, potem do szefa: pole o kilka kroków dalej albo null.
function mazeGuide(m) {
  const aims = m.picks.filter(o => o.kind === 's'), goals = (aims.length ? aims : m.foes.filter(f => f.hp > 0 && KINDS[f.kind].boss)).map(o => Math.floor(o.mx) + ',' + Math.floor(o.my));
  const from = new Map([[Math.floor(m.x) + ',' + Math.floor(m.y), null]]);
  for (const k of from.keys()) {
    if (goals.includes(k)) { const path = []; for (let c = k; c; c = from.get(c)) path.unshift(c); const [x, y] = path[Math.min(2, path.length - 1)].split(','); return { mx: +x + 0.5, my: +y + 0.5 }; }
    const [x, y] = k.split(',').map(Number);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (x + a) + ',' + (y + b); if (m.map[y + b]?.[x + a] === '.' && !from.has(n)) from.set(n, k); }
  }
  return null;
}
function hitMazeFoe(g, f, dmg, laser) {
  if (f.hp <= 0 || f.state === 'ghost') return;
  f.awake = true;
  if (laser && f.kind === 'ets') { f.hp = Math.min(f.maxHp, f.hp + 20); g.events.push({ type: 'tax', text: 'OPŁATA ZA EMISJĘ!', x: W / 2, y: 220 }); return; }
  if (f.kind === 'zus' && f.variant === 0) { dmg *= 0.25; g.events.push({ type: 'clank', x: W / 2, y: 230 }); }
  dmg = shielded(g, f, dmg, [], { x: W / 2, y: 230 });
  f.hp = Math.max(0, f.hp - dmg / TRUD[g.diff].hp); f.flash = 6; unmask(g, f, { x: W / 2, y: 230 });
  g.events.push({ type: 'thump' });
  if (f.hp === 0) {
    setState(f, 'down'); g.score += KINDS[f.kind].score;
    g.events.push({ type: 'quip', kind: f.kind, x: W / 2, y: 215 });
    if (KINDS[f.kind].boss) { g.events.push({ type: 'boom', x: W / 2, y: 190 }); clearLevel(g); }
  } else if (!KINDS[f.kind].armor) setState(f, 'hurt');
}

function stepMazeFoe(g, f) {
  const m = g.maze, k = f.kind === 'rys' ? stats(f) : KINDS[f.kind], boss = !!k.boss;
  f.t++; f.flash = Math.max(0, f.flash - 1); f.cd--;
  if (f.hp <= 0) return;
  if (f.kind === 'zielony') f.hp = Math.min(f.maxHp, f.hp + 0.05);
  if (f.kind === 'robespierre' && f.hp < f.maxHp / 2 && !f.called) { // wzywa posiłki
    f.called = true;
    for (const d of [-1, 1]) m.foes.push(Object.assign(fighter('eurokrata', 0, 0), { mx: 10.5 + d * 6, my: m.map.length - 2.5, awake: true }));
  }
  if (f.kind === 'zus') { f.clock++; f.variant = f.clock % LOCK_CYCLE >= LOCK_SHUT ? 1 : 0; }
  if (f.kind === 'lenin' && f.variant && ++f.clock > 420) { f.variant = f.clock = 0; g.events.push({ type: 'crack', x: W / 2, y: 240, back: true }); }
  if (f.state === 'ghost') { // widmo wychodzi z innej ściany sali
    if (f.t > WARP_TIME) { f.mx = 2.5 + Math.floor(Math.random() * 16); f.my = m.map.length - 2.5 - Math.floor(Math.random() * 3); setState(f, 'idle'); f.cd = 15; }
    return;
  }
  if (f.kind === 'marks' && f.awake && ++f.clock % 260 === 0) { setState(f, 'ghost'); g.events.push({ type: 'warp', x: W / 2, y: 230, text: 'WIDMO KRĄŻY!' }); return; }
  if (f.state === 'foamed') { if (f.t > k.blind) setState(f, 'idle'); return; }
  if (f.state === 'hurt') { if (f.t > 16) setState(f, 'idle'); return; }
  const dx = m.x - f.mx, dy = m.y - f.my, d = Math.hypot(dx, dy), see = d < 11 && sees(m, f);
  if (see) { if (!f.awake && boss) { g.boss = f; g.events.push({ type: 'boss', kind: f.kind }); } f.awake = true; f.lastX = m.x; f.lastY = m.y; }
  if (f.state === 'attack') {
    if (f.t === k.windup) {
      if (f.ranged) for (const a of MAZE_FAN[f.kind] || [0]) {
        const b = Math.atan2(dy, dx) + a; m.shots.push({ mx: f.mx, my: f.my, vx: Math.cos(b) * 0.07, vy: Math.sin(b) * 0.07, t: 0, dmg: k.dmg });
      } else if (d < 1.5 && see) hurtMaze(g, k.dmg, f);
    }
    if (f.t > k.windup + 16) { setState(f, 'idle'); f.cd = 40 + Math.random() * 50; }
    return;
  }
  if (!f.awake) return;
  const shooter = f.kind === 'ksef' || THROWS[f.kind] || (boss && !(f.kind === 'lenin' && !f.variant)); // pomnik tylko idzie
  if (see && f.cd <= 0 && (d < 1.25 || (shooter && d < 8))) { f.ranged = d >= 1.25; setState(f, 'attack'); unmask(g, f, { x: W / 2, y: 230 }); return; }
  const gx = (f.lastX ?? m.x) - f.mx, gy = (f.lastY ?? m.y) - f.my, gd = Math.hypot(gx, gy);
  if (gd < (see ? (f.kind === 'ksef' || THROWS[f.kind] ? 3 : 1) : 0.2)) { if (f.state === 'walk') setState(f, 'idle'); return; }
  if (f.state !== 'walk') setState(f, 'walk');
  const v = k.speed * 0.028; f.walk += k.speed;
  slide(m, f, 'mx', 'my', gx / gd * v, gy / gd * v);
}

function stepMaze(g, inp) {
  const m = g.maze, p = g.player;
  p.safe = Math.max(0, p.safe - 1); p.flash = Math.max(0, p.flash - 1);
  m.swing = Math.max(0, m.swing - 1); m.beam = Math.max(0, m.beam - 1);
  g.energy = Math.min(100, g.energy + 0.09);
  m.a += (inp.turn || 0) * 0.043 + (inp.look || 0);
  const c = Math.cos(m.a), s = Math.sin(m.a), fwd = -inp.y, side = inp.side || 0, n = Math.hypot(fwd, side) || 1, v = 0.052;
  if (fwd || side) { m.bob += 0.16; slide(m, m, 'x', 'y', (c * fwd - s * side) / n * v, (s * fwd + c * side) / n * v); }

  if ((inp.hit || inp.hitHeld) && !m.swing) {
    m.swing = 24; g.events.push({ type: 'whoosh' });
  }
  if (m.swing === 14) {
    for (const f of m.foes) { const o = inView(m, f); if (o.d > 0 && o.d < 1.7 && Math.abs(o.s) < 0.7) {
      const soft = f.state === 'foamed'; // spieniony nie ma jak się zasłonić
      hitMazeFoe(g, f, 18 * meleeMul(g) * (soft ? 2 : 1)); if (soft) g.events.push({ type: 'tax', text: 'PODWÓJNY CIOS!', x: W / 2, y: 220 });
    } }
    for (const b of m.barrels) { const o = inView(m, b); if (o.d > 0 && o.d < 1.7 && Math.abs(o.s) < 0.7) blast(g, b); }
    for (const b of m.shots) { // odbity pocisk leci tam, gdzie patrzysz
      const o = inView(m, b); if (b.own || o.d < 0 || o.d > 1.8 || Math.abs(o.s) > 0.8) continue;
      Object.assign(b, { own: true, mx: m.x + c * 0.5, my: m.y + s * 0.5, vx: c * 0.16, vy: s * 0.16, t: 13 }); g.events.push({ type: 'parry', text: 'ODBITE!', x: W / 2, y: 250 });
    }
  }
  if ((inp.laser || inp.jump) && !m.beam) {
    if (g.energy < laserCost(g)) g.events.push({ type: 'empty' });
    else {
      g.energy -= laserCost(g); m.beam = 18; g.events.push({ type: 'laser' });
      const far = castRay(m, m.x, m.y, c, s).dist;
      for (const f of m.foes) { const o = inView(m, f); if (o.d > 0 && o.d < far + 0.4 && Math.abs(o.s) < 0.4) hitMazeFoe(g, f, 42, true); }
      for (const b of m.barrels) { const o = inView(m, b); if (o.d > 0 && o.d < far && Math.abs(o.s) < 0.35) blast(g, b); }
    }
  }
  m.foaming = !!inp.foam && g.foam > 0;
  if (m.foaming) {
    g.foam = Math.max(0, g.foam - 1); g.events.push({ type: 'spritz' });
    if (g.t % 6 === 0) for (const f of m.foes) {
      const o = inView(m, f);
      if (f.hp <= 0 || f.state === 'ghost' || o.d < 0 || o.d > 4 || Math.abs(o.s) > 0.3 + o.d * 0.2 || !sees(m, f)) continue;
      f.hp = Math.max(Math.min(f.hp, 1), f.hp - (g.hot ? 4 : 1));
      crack(g, f, { x: W / 2, y: 240 });
      f.awake = true; setState(f, 'foamed');
    }
  } else g.foam = Math.min(100, g.foam + 0.15);

  m.puffs = m.puffs.filter(o => ++o.t < 24);
  for (const f of m.foes) stepMazeFoe(g, f);
  m.shots = m.shots.filter(b => {
    b.mx += b.vx; b.my += b.vy; b.t++;
    const barrel = b.t > 12 && m.barrels.find(o => Math.hypot(b.mx - o.mx, b.my - o.my) < 0.35);
    if (barrel) { blast(g, barrel); return false; }
    if (b.own) { const f = m.foes.find(f => f.hp > 0 && f.state !== 'ghost' && Math.hypot(b.mx - f.mx, b.my - f.my) < 0.45); if (f) { hitMazeFoe(g, f, 40); return false; } }
    else if (Math.hypot(b.mx - m.x, b.my - m.y) < 0.35) { hurtMaze(g, b.dmg); return false; }
    return !wallAt(m, b.mx, b.my) && b.t < 300;
  });
  m.picks = m.picks.filter(o => {
    if (Math.hypot(o.mx - m.x, o.my - m.y) > 0.55) return true;
    if (o.kind === 'h') { p.hp = Math.min(p.maxHp, p.hp + 40); g.events.push({ type: 'eat', x: W / 2, y: 250 }); }
    if (o.kind === 'g') suitUp(g);
    if (o.kind === 'b') { g.energy = 100; g.events.push({ type: 'coin' }); }
    if (o.kind === 's') {
      m.stamps++; g.score += 300; g.events.push({ type: 'stamp', n: m.stamps });
      if (m.stamps === STAMPS) m.map = m.map.map(row => row.map(ch => ch === 'X' ? '.' : ch));
    }
    return false;
  });
  if (p.hp <= 0 && g.state === 'play') { g.state = 'over'; g.events.push({ type: 'over' }); }
}
