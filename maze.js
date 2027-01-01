// Gabinety 3D: widok z oczu, labirynt na siatce. Jednostka = jedno pole. Bez DOM.
// # segregatory, W okienko, P plakat, X drzwi na pieczątki; S start, s pieczątka, h kiełbasa, b bateria, g grochówka
// e eurokrata, k KSeF, t ETS, c komisarz, z szef ZUS
const MAZE = [
  '######W#####P#######W#',
  '#S....#......#...e..s#',
  '#.....#..e...#.......#',
  '#.....P......W....k..#',
  '#.........#..........#',
  '###.###...#..#####.###',
  '#.....#####..#...#...#',
  '#..e..W...#..#.t.....#',
  '#.....#.s.#g.#...#...#',
  '#.h...#...#..W...###.#',
  '###.###.c.#..#.h.#...#',
  '#.................e..#',
  '#..k..#...#..#...#...#',
  '#.....#..t#..#####.###',
  '#.b...#...#..P.......#',
  '####.##...#..#..c....#',
  '#.....#####..#.....s.#',
  '#.e..........#..k....#',
  '#.....#.......b......#',
  '#######X##############',
  '#.............g......#',
  '#..........z.........#',
  '#.h................b.#',
  '#....................#',
  '########W###P###W#####',
];
const MAZE_FOES = { e: 'eurokrata', k: 'ksef', t: 'ets', c: 'komisarz', z: 'zus' };
const STAMPS = 3;

function initMaze(g) {
  const m = { map: MAZE.map(r => [...r]), x: 1.5, y: 1.5, a: 0.3, foes: [], picks: [], shots: [], stamps: 0, swing: 0, beam: 0, bob: 0, foaming: false };
  m.map.forEach((row, y) => row.forEach((ch, x) => {
    const at = { mx: x + 0.5, my: y + 0.5 };
    if (ch === 'S') Object.assign(m, { x: at.mx, y: at.my });
    else if (MAZE_FOES[ch]) m.foes.push(Object.assign(fighter(MAZE_FOES[ch], 0, 0), at, { awake: false }));
    else if ('shbg'.includes(ch)) m.picks.push({ kind: ch, ...at });
    else return;
    row[x] = '.';
  }));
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
function hitMazeFoe(g, f, dmg, laser) {
  if (f.hp <= 0) return;
  f.awake = true;
  if (laser && f.kind === 'ets') { f.hp = Math.min(f.maxHp, f.hp + 20); g.events.push({ type: 'tax', text: 'OPŁATA ZA EMISJĘ!', x: W / 2, y: 220 }); return; }
  if (f.kind === 'zus' && f.variant === 0) { dmg *= 0.25; g.events.push({ type: 'clank', x: W / 2, y: 230 }); }
  f.hp = Math.max(0, f.hp - dmg); f.flash = 6;
  g.events.push({ type: 'thump' });
  if (f.hp === 0) {
    setState(f, 'down'); g.score += KINDS[f.kind].score;
    g.events.push({ type: 'quip', kind: f.kind, x: W / 2, y: 215 });
    if (f.kind === 'zus') { g.events.push({ type: 'boom', x: W / 2, y: 190 }); finish(g); }
  } else if (!KINDS[f.kind].armor) setState(f, 'hurt');
}

function stepMazeFoe(g, f) {
  const m = g.maze, k = KINDS[f.kind], boss = f.kind === 'zus';
  f.t++; f.flash = Math.max(0, f.flash - 1); f.cd--;
  if (f.hp <= 0) return;
  if (boss) { f.clock++; f.variant = f.clock % LOCK_CYCLE >= LOCK_SHUT ? 1 : 0; }
  if (f.state === 'foamed') { if (f.t > k.blind) setState(f, 'idle'); return; }
  if (f.state === 'hurt') { if (f.t > 16) setState(f, 'idle'); return; }
  const dx = m.x - f.mx, dy = m.y - f.my, d = Math.hypot(dx, dy), see = d < 11 && sees(m, f);
  if (see) { if (!f.awake && boss) { g.boss = f; g.events.push({ type: 'boss', kind: 'zus' }); } f.awake = true; f.lastX = m.x; f.lastY = m.y; }
  if (f.state === 'attack') {
    if (f.t === k.windup) {
      if (f.ranged) for (const a of boss ? [-0.25, 0, 0.25] : [0]) {
        const b = Math.atan2(dy, dx) + a; m.shots.push({ mx: f.mx, my: f.my, vx: Math.cos(b) * 0.07, vy: Math.sin(b) * 0.07, t: 0, dmg: k.dmg });
      } else if (d < 1.5 && see) hurtMaze(g, k.dmg, f);
    }
    if (f.t > k.windup + 16) { setState(f, 'idle'); f.cd = 40 + Math.random() * 50; }
    return;
  }
  if (!f.awake) return;
  const shooter = f.kind === 'ksef' || boss;
  if (see && f.cd <= 0 && (d < 1.25 || (shooter && d < 8))) { f.ranged = d >= 1.25; setState(f, 'attack'); return; }
  const gx = (f.lastX ?? m.x) - f.mx, gy = (f.lastY ?? m.y) - f.my, gd = Math.hypot(gx, gy);
  if (gd < (see ? (f.kind === 'ksef' ? 3 : 1) : 0.2)) { if (f.state === 'walk') setState(f, 'idle'); return; }
  if (f.state !== 'walk') setState(f, 'walk');
  const v = k.speed * 0.028; f.walk += k.speed;
  slide(m, f, 'mx', 'my', gx / gd * v, gy / gd * v);
}

function stepMaze(g, inp) {
  const m = g.maze, p = g.player;
  p.safe = Math.max(0, p.safe - 1); p.flash = Math.max(0, p.flash - 1);
  m.swing = Math.max(0, m.swing - 1); m.beam = Math.max(0, m.beam - 1);
  g.energy = Math.min(100, g.energy + 0.09);
  m.a += (inp.turn || 0) * 0.043;
  const c = Math.cos(m.a), s = Math.sin(m.a), fwd = -inp.y, side = inp.side || 0, n = Math.hypot(fwd, side) || 1, v = 0.052;
  if (fwd || side) { m.bob += 0.16; slide(m, m, 'x', 'y', (c * fwd - s * side) / n * v, (s * fwd + c * side) / n * v); }

  if (inp.hit && !m.swing) {
    m.swing = 24; g.events.push({ type: 'whoosh' });
  }
  if (m.swing === 14) {
    for (const f of m.foes) { const o = inView(m, f); if (o.d > 0 && o.d < 1.7 && Math.abs(o.s) < 0.7) hitMazeFoe(g, f, 18 * meleeMul(g)); }
    m.shots = m.shots.filter(b => { const o = inView(m, b); return !(o.d > 0 && o.d < 1.8 && Math.abs(o.s) < 0.8); });
  }
  if (inp.laser && !m.beam) {
    if (g.energy < laserCost(g)) g.events.push({ type: 'empty' });
    else {
      g.energy -= laserCost(g); m.beam = 18; g.events.push({ type: 'laser' });
      const far = castRay(m, m.x, m.y, c, s).dist;
      for (const f of m.foes) { const o = inView(m, f); if (o.d > 0 && o.d < far + 0.4 && Math.abs(o.s) < 0.4) hitMazeFoe(g, f, 42, true); }
    }
  }
  m.foaming = !!inp.foam && g.foam > 0;
  if (m.foaming) {
    g.foam = Math.max(0, g.foam - 1); g.events.push({ type: 'spritz' });
    if (g.t % 6 === 0) for (const f of m.foes) {
      const o = inView(m, f);
      if (f.hp <= 0 || o.d < 0 || o.d > 4 || Math.abs(o.s) > 0.3 + o.d * 0.2 || !sees(m, f)) continue;
      f.hp = Math.max(Math.min(f.hp, 1), f.hp - (g.hot ? 4 : 1));
      f.awake = true; setState(f, 'foamed');
    }
  } else g.foam = Math.min(100, g.foam + 0.15);

  for (const f of m.foes) stepMazeFoe(g, f);
  m.shots = m.shots.filter(b => {
    b.mx += b.vx; b.my += b.vy; b.t++;
    if (Math.hypot(b.mx - m.x, b.my - m.y) < 0.35) { hurtMaze(g, b.dmg); return false; }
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
