// Dwie małe gry: zbijanie podatków (arkanoid) i kolejka do okienka (wąż). Bez DOM.
function hurtArcade(g, dmg) {
  const p = g.player;
  p.hp = Math.max(0, p.hp - suitTakes(g, dmg)); p.flash = 10; g.events.push({ type: 'ouch' });
  if (p.hp === 0) { g.state = 'over'; g.events.push({ type: 'over' }); }
}

// --- zbijanie podatków: p PIT, c CIT, v VAT, z ZUS, e ETS, x granat (wybucha), r przepis nie do ruszenia, F i Z szefowie ---
// co dwa poziomy inne daniny na tych samych klockach
const DUES = [['PIT', 'CIT', 'VAT'], ['CŁO', 'PCC', 'NFZ'], ['CO2', 'ESG', 'SUP'], ['JPK', 'BDO', 'WHT'], ['PLAN', 'NORMA', 'KOŁCHOZ'], ['WAS?', 'QUOI?', 'CHE?']];
const brickName = (kind, level) => DUES[level >> 1]['pcv'.indexOf(kind)] || TAXES[kind][0];
const TAXES = { p: ['PIT', 1], c: ['CIT', 1], v: ['VAT', 1], z: ['ZUS', 2], e: ['ETS', 2], x: ['BUM', 1], r: ['RODO', 1] };
// slide: co drugi rząd jeździ na boki
const WALLS = [
  { rows: ['pppppppppp', 'cccccccccc', 'vvvvvvvvvv', '..zz..zz..'] },
  { rows: ['z.pp..pp.z', 'zccc..cccz', 'vvv.ee.vvv', '.pp.ee.pp.', '..cccccc..'] },
  { rows: ['p.c.v.p.c.', '.v.x.c.x.v', 'c.v.p.c.v.', '.p.c.v.p.c', 'v.x.c.v.x.', '.c.v.p.c.v'] },
  { rows: ['....Z.....', '', '', '', '', 'pc.vxxv.cp', 'vp.c..c.pv'] },
  { rows: ['eeeeeeeeee', '.pp.cc.vv.', 'eexeeeexee', '.vv.pp.cc.', '.eeeeeeee.'], slide: true },
  { rows: ['pp.cccc.vv', 'rr.vxxv.rr', 'cc.pppp.cc', 'vv.r..r.vv', 'pp.rccr.pp', '...vvvv...'] },
  { rows: ['.rrrrrrrr.', '.rzzxxzzr.', '.rzeeeezr.', '.rzezzezr.', '.r..xx..r.', 'pcvpcvpcvp'], slide: false },
  { rows: ['....F.....', '', '', '', '', 'ze.zeez.ez', 'pcvxvpxcvp', 'r..r..r..r'] },
  { rows: ['ppxppppxpp', 'cccccccccc', 'vvvxvvxvvv', 'pppppppppp', 'cc.zzzz.cc', 'vvvvvvvvvv'], down: 0.02 }, // down: mur powoli opada
  { rows: ['....M.....', '', '', '', '', 'cvx.pp.xvc', 'pcvpcvpcvp', '.r..rr..r.'] },
  { rows: ['....ee....', '...zvvz...', '...pccp...', '..vpxxpv..', '..cvppvc..', '.zpcvvcpz.', '.vcpxxpcv.'], slide: true },
];
const PADDLE_Y = 206, BALL_R = 5, BRICK_W = 46, BRICK_H = 15;

const BRICK_BOSS = { M: { kind: 'marks', w: 40, h: 60, hp: 11 }, F: { kind: 'fiskus', w: 54, h: 66, hp: 18 }, Z: { kind: 'zus', w: 56, h: 60, hp: 14 } };
function initBricks(g) {
  const bricks = [];
  const { rows, slide, down = 0 } = WALLS[g.level];
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const boss = BRICK_BOSS[ch];
    if (boss) bricks.push({ ...boss, boss: true, x: W / 2, y: 98, maxHp: boss.hp, flash: 0, vx: 1, clock: 0, variant: 1 });
    else if (TAXES[ch]) bricks.push({ kind: ch, x: 10 + (x + 0.5) * BRICK_W, y: 62 + (y + 0.5) * BRICK_H, w: BRICK_W - 2, h: BRICK_H - 2, hp: TAXES[ch][1], flash: 0, slide: slide && y % 2 ? 1 : 0, baseX: 10 + (x + 0.5) * BRICK_W });
  }));
  g.bricks = { down, bricks, stale: 0, balls: [], drops: [], jets: [], wide: 0, serve: 50, beam: 0 };
  g.boss = bricks.find(b => b.boss) || null;
  g.player.x = W / 2;
  if (g.boss) g.events.push({ type: 'boss', kind: g.boss.kind });
}
const solidBrick = b => b.hp > 0 && (b.kind !== 'marks' || b.variant); // widmo Marksa przenika
const paddleWidth = m => m.wide > 0 ? 110 : 78;
const SMASH = 14, FIRE = 90; // okno na podbicie i czas, przez który podbita moneta przebija klocki

function hitBrick(g, b, n = 1) {
  const m = g.bricks;
  if (!solidBrick(b) || (b.boss && b.flash > 0)) return;
  if (b.kind === 'r') { b.flash = 4; g.events.push({ type: 'tick' }); return; }
  if (b.kind === 'zus' && !b.variant) { g.events.push({ type: 'clank', x: b.x, y: b.y + 130 }); b.flash = 1; return; }
  b.hp -= n; b.flash = b.boss ? 14 : 6;
  if (b.hp > 0) { g.events.push({ type: 'bosshit', x: b.x, y: b.y }); return; }
  g.score += b.boss ? 3000 : 50; g.events.push({ type: 'pop', x: b.x, y: b.y });
  if (b.boss) { g.events.push({ type: 'boom', x: b.x, y: b.y + 30 }); clearLevel(g); }
  else if (b.kind === 'x') { // granat zabiera sąsiadów
    g.events.push({ type: 'boom', x: b.x, y: b.y + 30 });
    for (const o of m.bricks) if (o !== b && o.kind !== 'r' && Math.abs(o.x - b.x) < 60 && Math.abs(o.y - b.y) < 24) hitBrick(g, o, 2);
  }
  else if (Math.random() < 0.24) m.drops.push({ kind: ['kielbasa', 'szeroka', 'druga', 'grochowka'][Math.floor(Math.random() * 4)], x: b.x, y: b.y });
}

function stepBricks(g, inp) {
  const m = g.bricks, p = g.player, half = paddleWidth(m) / 2;
  p.flash = Math.max(0, p.flash - 1); p.t++;
  m.wide = Math.max(0, m.wide - 1); m.beam = Math.max(0, m.beam - 1);
  g.energy = Math.min(100, g.energy + 0.09);
  p.x = clamp(p.x + (inp.mouse ? clamp(inp.mouse.x - p.x, -11, 11) : inp.x * 4.6), half, W - half);
  p.state = inp.x ? 'walk' : 'idle'; if (inp.x) { p.face = inp.x; p.walk += 3; }
  const slow = !!inp.foam && g.foam > 0;
  if (slow) { g.foam = Math.max(0, g.foam - 1); g.events.push({ type: 'spritz' }); } else if (!inp.foam) g.foam = Math.min(100, g.foam + 0.2);

  m.swing = Math.max(0, (m.swing || 0) - 1);
  if (inp.hit && !m.swing) { m.swing = SMASH; p.face = m.balls[0]?.x < p.x ? -1 : 1; g.events.push({ type: 'whoosh' }); }
  if (m.swing) { p.state = 'attack'; p.combo = 0; p.t = COMBO[0].hit + SMASH - m.swing - 4; } // zamach gaśnicą
  if ((inp.laser || inp.jump) && !m.beam) {
    if (g.energy < laserCost(g)) g.events.push({ type: 'empty' });
    else {
      g.energy -= laserCost(g); m.beam = 16; m.beamX = p.x; g.events.push({ type: 'laser' });
      for (const b of m.bricks) if (Math.abs(b.x - p.x) < b.w / 2 + 2) hitBrick(g, b, 2);
    }
  }
  if (g.hot && g.t % 14 === 0) { m.jets.push({ x: p.x, y: PADDLE_Y }); g.events.push({ type: 'pew' }); } // sikawka strzela sama
  m.jets = m.jets.filter(o => {
    o.y -= 6;
    const b = m.bricks.find(b => solidBrick(b) && Math.abs(o.x - b.x) < b.w / 2 + 2 && Math.abs(o.y - b.y) < b.h / 2 + 3);
    if (b) hitBrick(g, b);
    return !b && o.y > 56;
  });
  if (!m.balls.length && --m.serve <= 0) { m.balls.push({ x: p.x, y: PADDLE_Y - 8, vx: Math.random() < 0.5 ? -1.2 : 1.2, vy: -2.6 }); g.events.push({ type: 'jump' }); }

  const speed = (3.3 + Math.min(g.level, 5) * 0.1) * (slow ? 0.5 : 1);
  for (const o of m.balls) for (let i = 0; i < 2; i++) {
    o.fire = Math.max(0, (o.fire || 0) - 0.5);
    const k = speed * (o.fire ? 1.3 : 1) / 2 / Math.hypot(o.vx, o.vy);
    for (const [pos, vel, size] of [['x', 'vx', 'w'], ['y', 'vy', 'h']]) {
      o[pos] += o[vel] * k;
      const b = m.bricks.find(b => solidBrick(b) && Math.abs(o.x - b.x) < b.w / 2 + BALL_R && Math.abs(o.y - b.y) < b.h / 2 + BALL_R);
      if (!b) continue;
      if (o.fire && !b.boss && b.kind !== 'r') { hitBrick(g, b, 2); continue; } // podbita leci na wylot
      g.energy = Math.min(100, g.energy + 2);
      const side = Math.sign(o[pos] - b[pos]) || 1; // odbicie zawsze od środka klocka, więc piłka nie grzęźnie
      o[vel] = side * Math.abs(o[vel]); o[pos] = b[pos] + side * (b[size] / 2 + BALL_R);
      hitBrick(g, b);
    }
    if (o.x < BALL_R || o.x > W - BALL_R) { o.vx = (o.x < BALL_R ? 1 : -1) * Math.abs(o.vx); o.x = clamp(o.x, BALL_R, W - BALL_R); }
    if (o.y < 56 + BALL_R) { o.vy = Math.abs(o.vy); o.y = 56 + BALL_R; }
    if (o.vy > 0 && o.y > PADDLE_Y - BALL_R && o.y < PADDLE_Y + 9 && Math.abs(o.x - p.x) < half + BALL_R) {
      const a = clamp((o.x - p.x) / half, -1, 1) * 1.05; // miejsce trafienia ustala kąt
      o.vx = Math.sin(a) * 3; o.vy = -Math.cos(a) * 3; o.y = PADDLE_Y - BALL_R; o.fire = 0;
      if (m.swing) { o.fire = FIRE; m.swing = 0; g.events.push({ type: 'parry', text: 'PODBICIE!', x: p.x, y: 300 }); }
      g.events.push({ type: 'tick' });
    }
  }
  if (g.cleared) return;
  const had = m.balls.length;
  m.balls = m.balls.filter(o => o.y < H + 10);
  if (had && !m.balls.length) { m.serve = 60; hurtArcade(g, 18); }

  for (const b of m.bricks) {
    b.flash = Math.max(0, b.flash - 1);
    if (b.slide) b.x = b.baseX + Math.sin(g.t / 60) * 18;
    if (!b.boss) {
      b.y += m.down * (slow ? 0.3 : 1);
      if (m.down && b.y > PADDLE_Y - 16) { b.hp = 0; g.events.push({ type: 'tax', text: 'PLAN WYKONANY!', x: b.x, y: 290 }); hurtArcade(g, 8); if (g.state !== 'play') return; }
      continue;
    }
    if (b.kind === 'marks') { const solid = ++b.clock % 320 < 250 ? 1 : 0; if (solid !== b.variant) { b.variant = solid; g.events.push({ type: 'warp', x: b.x, y: b.y + 130, text: solid ? 'MARKS WRACA!' : 'WIDMO KRĄŻY!' }); } }
    if (b.kind === 'zus') { const open = ++b.clock % 330 < 210 ? 1 : 0; if (open !== b.variant) { b.variant = open; g.events.push({ type: 'lock', open, x: b.x, y: b.y + 110 }); } }
    b.x += b.vx * (b.hp < 6 ? 1.8 : 1);
    if (b.x < 50 || b.x > W - 50) b.vx = b.x < 50 ? 1 : -1;
    if (g.t % (b.hp < 6 ? 130 : 170) === 0) m.drops.push({ kind: 'wezwanie', x: b.x, y: b.y + 36 });
  }
  m.drops = m.drops.filter(d => {
    d.y += d.kind === 'wezwanie' ? 1.9 : 1.2;
    if (d.y < PADDLE_Y - 4 || Math.abs(d.x - p.x) > (d.kind === 'wezwanie' ? 16 : half + 8)) return d.y < H + 10;
    if (d.kind === 'wezwanie') { hurtArcade(g, 10); return false; }
    g.events.push({ type: 'coin' }); g.score += 100;
    if (d.kind === 'kielbasa') p.hp = Math.min(p.maxHp, p.hp + 25);
    if (d.kind === 'grochowka') suitUp(g);
    if (d.kind === 'szeroka') m.wide = 900;
    if (d.kind === 'druga') m.balls.push({ x: p.x, y: PADDLE_Y - 8, vx: -1, vy: -2.6 });
    return false;
  });
  m.bricks = m.bricks.filter(b => b.hp > 0);
  const left = m.bricks.filter(b => b.kind !== 'r');
  // ostatnie klocki same wygasają, żeby nie polować na nie w nieskończoność
  m.stale = left.length <= 4 && !left.some(b => b.boss) ? m.stale + 1 : 0;
  if (left.length && m.stale > 600) { m.bricks = m.bricks.filter(b => !left.includes(b)); g.events.push({ type: 'tax', text: 'PRZEDAWNIONE!', x: W / 2, y: 260 }); clearLevel(g); }
  else if (!left.length && g.state === 'play') clearLevel(g);
}

// --- kolejka: numerki wydłużają ogonek, otwarte okienko go obsługuje ---
const QW = 24, QH = 10, MIN_QUEUE = 4;
// gates: pary drzwi obrotowych [x1, y1, x2, y2], wejście jednymi = wyjście drugimi
// need: ilu petentów obsłużyć, walls: ściany [x, y, szer, wys], guards: ochrona chodzi między x0 a x1 i rozrywa kolejkę
const OFFICES = [
  { need: 12 },
  { need: 16, walls: [[11, 0, 1, 4], [11, 7, 1, 3]] },
  { need: 18, walls: [[6, 2, 4, 1], [14, 2, 4, 1], [6, 7, 4, 1], [14, 7, 4, 1]], guards: [[8, 4, 23]] },
  { need: 20, walls: [[10, 2, 1, 6], [16, 0, 1, 4], [16, 6, 1, 4]], guards: [[8, 1, 15], [1, 1, 15]] },
  { need: 24, walls: [[8, 1, 1, 3], [8, 6, 1, 3], [15, 1, 1, 3], [15, 6, 1, 3]], guards: [[5, 11, 23], [0, 2, 21], [9, 2, 21]] },
  { need: 22, walls: [[11, 0, 2, 10]], gates: [[9, 2, 15, 7], [9, 7, 15, 2]] },
  { need: 26, walls: [[11, 0, 2, 10], [4, 3, 1, 1], [4, 7, 1, 1], [19, 3, 1, 1], [19, 7, 1, 1]], gates: [[9, 1, 14, 8], [9, 8, 14, 1]], guards: [[9, 0, 10], [0, 13, 23]] },
];
const VIP_TIME = 480, LONG_QUEUE = 7; // protekcja w klatkach; tylu petentów naraz usuwa segregatory zamiast je dokładać
const sameCell = (a, b) => a && b && a.x === b.x && a.y === b.y;
function initQueue(g) {
  const { need, walls = [], guards = [], gates = [] } = OFFICES[g.level];
  g.queue = { gates: gates.flatMap(([x, y, x2, y2]) => [{ x, y, to: { x: x2, y: y2 } }, { x: x2, y: y2, to: { x, y } }]), need, guards: guards.map(([y, x0, x1]) => ({ x: x1, y, x0, x1, d: -1 })), walls: walls.flatMap(([x, y, w, h]) => Array.from({ length: w * h }, (_, i) => ({ x: x + i % w, y: y + Math.floor(i / w) }))), body: [], dir: { x: 1, y: 0 }, turns: [], prev: { x: 0, y: 0 }, wait: 40, grow: 0, served: 0, eaten: 0, boxes: [], ticket: null, desk: null, deskT: 0, beam: 0 };
  resetQueue(g); g.queue.ticket = freeCell(g);
}
function resetQueue(g) {
  const q = g.queue;
  q.vip = 0; q.body = [{ x: 4, y: 5 }, { x: 3, y: 5 }]; q.dir = { x: 1, y: 0 }; q.turns = []; q.grow = 0; q.wait = 40;
  q.boxes = q.boxes.filter(b => b.y !== 5 || b.x > 8); // po wpadce start ma być wolny
  for (const k of ['ticket', 'desk']) if (q.body.some(b => sameCell(b, q[k]))) q[k] = freeCell(g);
}
function freeCell(g) {
  const q = g.queue, head = q.body[0];
  for (;;) {
    const c = { x: 1 + Math.floor(Math.random() * (QW - 2)), y: 1 + Math.floor(Math.random() * (QH - 2)) };
    if (Math.abs(c.x - head.x) + Math.abs(c.y - head.y) > 4 && ![...q.body, ...q.boxes, ...q.walls, ...q.gates, q.ticket, q.desk].some(o => sameCell(o, c))) return c;
  }
}
// Segregator nie może odciąć żadnej części urzędu.
function addBox(g) {
  const q = g.queue;
  for (let n = 0; n < 30; n++) {
    const shut = new Set([...q.walls, ...q.boxes, freeCell(g)].map(b => b.x + QW * b.y)), seen = new Set([q.body[0].x + QW * q.body[0].y]);
    const box = [...shut].at(-1);
    for (const c of seen) for (const d of [...q.gates.filter(o => o.x + QW * o.y === c).map(o => o.to.x + QW * o.to.y - c), c % QW ? -1 : 0, c % QW < QW - 1 ? 1 : 0, -QW, QW]) if (c + d >= 0 && c + d < QW * QH && !shut.has(c + d)) seen.add(c + d);
    if (seen.size + shut.size === QW * QH) { q.boxes.push({ x: box % QW, y: Math.floor(box / QW) }); return; }
  }
}
const queueBlocked = (q, c) => c.x < 0 || c.y < 0 || c.x >= QW || c.y >= QH || [...q.boxes, ...q.walls].some(b => sameCell(b, c)) || (!q.vip && [...q.guards, ...q.body.slice(0, -1)].some(b => sameCell(b, c))); // protekcja omija ochronę i własną kolejkę

function stepQueue(g, inp) {
  const q = g.queue, p = g.player;
  p.flash = Math.max(0, p.flash - 1); q.beam = Math.max(0, q.beam - 1);
  g.energy = Math.min(100, g.energy + 0.09);
  // nowy kierunek tylko przy wciśnięciu, do dwóch skrętów w zapasie
  for (const d of [inp.x !== q.prev.x && inp.x && { x: inp.x, y: 0 }, inp.y !== q.prev.y && inp.y && { x: 0, y: inp.y }]) {
    const now = q.turns.at(-1) || q.dir;
    if (d && q.turns.length < 2 && !d.x !== !now.x) q.turns.push(d);
  }
  q.prev = { x: inp.x, y: inp.y };
  const slow = !!inp.foam && g.foam > 0;
  if (slow) { g.foam = Math.max(0, g.foam - 0.8); g.events.push({ type: 'spritz' }); } else if (!inp.foam) g.foam = Math.min(100, g.foam + 0.2);

  if ((inp.laser || inp.hit || inp.jump) && !q.beam) {
    if (g.energy < laserCost(g)) g.events.push({ type: 'empty' });
    else {
      g.energy -= laserCost(g); q.beam = 14; g.events.push({ type: 'laser' });
      const d = q.turns[0] || q.dir, c = { ...q.body[0] };
      do { c.x += d.x; c.y += d.y; } while (c.x >= 0 && c.y >= 0 && c.x < QW && c.y < QH && ![...q.boxes, ...q.walls].some(b => sameCell(b, c)));
      q.beamTo = c; q.boxes = q.boxes.filter(b => !sameCell(b, c));
    }
  }
  q.vip = Math.max(0, q.vip - 1);
  const people = q.body.length - 1 + q.grow;
  if (q.desk && --q.deskT <= 0) { q.desk = null; q.deskT = 90; g.events.push({ type: 'desk', open: false }); }
  else if (!q.desk && people >= MIN_QUEUE && --q.deskT <= 0) { q.desk = freeCell(g); q.deskT = 720; g.events.push({ type: 'desk', open: true }); }

  if (g.t % 26 === 0) for (const o of q.guards) {
    if (o.x + o.d < o.x0 || o.x + o.d > o.x1) o.d = -o.d;
    o.x += o.d;
    if (q.vip) continue;
    const i = q.body.findIndex(b => sameCell(b, o));
    if (i === 0) { resetQueue(g); hurtArcade(g, 34); return; }
    if (i > 0) { q.body.length = i; q.grow = 0; g.events.push({ type: 'tax', text: 'KOLEJKA PRZERWANA!', x: o.x * 20, y: 62 + o.y * 20 + 125 }); }
  }
  q.wait -= slow ? 0.5 : 1;
  if (q.wait > 0) return;
  q.wait += Math.max(6, 11 - g.level * 0.5 - q.served / 9);
  q.dir = q.turns.shift() || q.dir;
  let next = { x: q.body[0].x + q.dir.x, y: q.body[0].y + q.dir.y };
  const gate = q.gates.find(o => sameCell(o, next));
  if (gate) { next = { ...gate.to }; g.events.push({ type: 'jump' }); }
  if (g.hot && q.boxes.some(b => sameCell(b, next))) { // topór: przejście przez segregatory
    q.boxes = q.boxes.filter(b => !sameCell(b, next)); g.score += 30; g.events.push({ type: 'thump' });
  }
  if (queueBlocked(q, next)) { resetQueue(g); hurtArcade(g, 34); return; }
  q.body.unshift(next);
  if (q.grow) q.grow--; else q.body.pop();
  if (sameCell(next, q.ticket)) { q.grow++; g.score += 20; if (q.ticket.soup) suitUp(g); if (q.ticket.vip) { q.vip = VIP_TIME; g.events.push({ type: 'boost', text: 'PROTEKCJA!', x: next.x * 20, y: 187 + next.y * 20 }); } q.ticket = { ...freeCell(g), soup: ++q.eaten % 6 === 4, vip: q.eaten % 6 === 1 }; g.events.push({ type: 'coin' }); }
  if (sameCell(next, q.desk)) {
    q.served += people; g.score += people * people * 20; q.body.length = 1; q.grow = 1; q.desk = null; q.deskT = 60;
    g.events.push({ type: 'served', n: people });
    if (q.served >= q.need) { clearLevel(g); return; }
    if (people >= LONG_QUEUE) { q.boxes.splice(0, 4); g.events.push({ type: 'boost', text: 'BIUROKRACJA MALEJE!', x: W / 2, y: 260 }); } // ryzyko długiej kolejki się opłaca
    else for (let i = 0; i < 3; i++) addBox(g);
  }
}
