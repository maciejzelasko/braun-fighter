// Dwie małe gry: zbijanie podatków (arkanoid) i kolejka do okienka (wąż). Bez DOM.
function hurtArcade(g, dmg) {
  const p = g.player;
  p.hp = Math.max(0, p.hp - suitTakes(g, dmg)); p.flash = 10; g.events.push({ type: 'ouch' });
  if (p.hp === 0) { g.state = 'over'; g.events.push({ type: 'over' }); }
}

// --- zbijanie podatków: p PIT, c CIT, v VAT, z ZUS, e ETS, F szef ---
const TAXES = { p: ['PIT', 1], c: ['CIT', 1], v: ['VAT', 1], z: ['ZUS', 2], e: ['ETS', 2] };
const WALLS = [
  ['pppppppppp', 'cccccccccc', 'vvvvvvvvvv', '..zz..zz..'],
  ['z.pp..pp.z', 'zccc..cccz', 'vvv.ee.vvv', '.pp.ee.pp.', '..cccccc..'],
  ['....F.....', '', '', '', '', 'ze.zeez.ez', 'pcvpcvpcvp'],
];
const PADDLE_Y = 206, BALL_R = 5, BRICK_W = 46, BRICK_H = 15;

function initBricks(g, level = 0) {
  const bricks = [];
  WALLS[level].forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === 'F') bricks.push({ boss: true, kind: 'fiskus', x: W / 2, y: 100, w: 54, h: 66, hp: 12, maxHp: 12, flash: 0, vx: 1 });
    else if (TAXES[ch]) bricks.push({ kind: ch, x: 10 + (x + 0.5) * BRICK_W, y: 62 + (y + 0.5) * BRICK_H, w: BRICK_W - 2, h: BRICK_H - 2, hp: TAXES[ch][1], flash: 0 });
  }));
  g.bricks = { level, bricks, balls: [], drops: [], jets: [], wide: 0, serve: 50, beam: 0 };
  g.boss = bricks.find(b => b.boss) || null;
  g.player.x = W / 2;
  if (g.boss) g.events.push({ type: 'boss', kind: 'fiskus' });
}
const paddleWidth = m => m.wide > 0 ? 100 : 66;

function hitBrick(g, b, n = 1) {
  const m = g.bricks;
  if (b.hp <= 0 || (b.boss && b.flash > 0)) return;
  b.hp -= n; b.flash = b.boss ? 14 : 6;
  if (b.hp > 0) { g.events.push({ type: 'bosshit', x: b.x, y: b.y }); return; }
  g.score += b.boss ? 3000 : 50; g.events.push({ type: 'pop', x: b.x, y: b.y });
  if (b.boss) { g.events.push({ type: 'boom', x: b.x, y: b.y + 30 }); finish(g); }
  else if (Math.random() < 0.18) m.drops.push({ kind: ['kielbasa', 'szeroka', 'druga', 'grochowka'][Math.floor(Math.random() * 4)], x: b.x, y: b.y });
}

function stepBricks(g, inp) {
  const m = g.bricks, p = g.player, half = paddleWidth(m) / 2;
  p.flash = Math.max(0, p.flash - 1); p.t++;
  m.wide = Math.max(0, m.wide - 1); m.beam = Math.max(0, m.beam - 1);
  g.energy = Math.min(100, g.energy + 0.09);
  p.x = clamp(p.x + inp.x * 4.6, half, W - half);
  p.state = inp.x ? 'walk' : 'idle'; if (inp.x) { p.face = inp.x; p.walk += 3; }
  const slow = !!inp.foam && g.foam > 0;
  if (slow) { g.foam = Math.max(0, g.foam - 1); g.events.push({ type: 'spritz' }); } else if (!inp.foam) g.foam = Math.min(100, g.foam + 0.2);

  if (inp.laser && !m.beam) {
    if (g.energy < laserCost(g)) g.events.push({ type: 'empty' });
    else {
      g.energy -= laserCost(g); m.beam = 16; m.beamX = p.x; g.events.push({ type: 'laser' });
      for (const b of m.bricks) if (Math.abs(b.x - p.x) < b.w / 2 + 2) hitBrick(g, b, 2);
    }
  }
  if (g.hot && g.t % 14 === 0) { m.jets.push({ x: p.x, y: PADDLE_Y }); g.events.push({ type: 'pew' }); } // sikawka strzela sama
  m.jets = m.jets.filter(o => {
    o.y -= 6;
    const b = m.bricks.find(b => b.hp > 0 && Math.abs(o.x - b.x) < b.w / 2 + 2 && Math.abs(o.y - b.y) < b.h / 2 + 3);
    if (b) hitBrick(g, b);
    return !b && o.y > 56;
  });
  if (!m.balls.length && --m.serve <= 0) { m.balls.push({ x: p.x, y: PADDLE_Y - 8, vx: Math.random() < 0.5 ? -1.2 : 1.2, vy: -2.6 }); g.events.push({ type: 'jump' }); }

  const speed = (2.9 + m.level * 0.35 + Math.min(0.8, g.t / 6000)) * (slow ? 0.5 : 1);
  for (const o of m.balls) for (let i = 0; i < 2; i++) {
    const k = speed / 2 / Math.hypot(o.vx, o.vy);
    for (const [pos, vel, size] of [['x', 'vx', 'w'], ['y', 'vy', 'h']]) {
      o[pos] += o[vel] * k;
      const b = m.bricks.find(b => b.hp > 0 && Math.abs(o.x - b.x) < b.w / 2 + BALL_R && Math.abs(o.y - b.y) < b.h / 2 + BALL_R);
      if (!b) continue;
      const side = Math.sign(o[pos] - b[pos]) || 1; // odbicie zawsze od środka klocka, więc piłka nie grzęźnie
      o[vel] = side * Math.abs(o[vel]); o[pos] = b[pos] + side * (b[size] / 2 + BALL_R);
      hitBrick(g, b);
    }
    if (o.x < BALL_R || o.x > W - BALL_R) { o.vx = (o.x < BALL_R ? 1 : -1) * Math.abs(o.vx); o.x = clamp(o.x, BALL_R, W - BALL_R); }
    if (o.y < 56 + BALL_R) { o.vy = Math.abs(o.vy); o.y = 56 + BALL_R; }
    if (o.vy > 0 && o.y > PADDLE_Y - BALL_R && o.y < PADDLE_Y + 9 && Math.abs(o.x - p.x) < half + BALL_R) {
      const a = clamp((o.x - p.x) / half, -1, 1) * 1.05; // miejsce trafienia ustala kąt
      o.vx = Math.sin(a) * 3; o.vy = -Math.cos(a) * 3; o.y = PADDLE_Y - BALL_R;
      g.events.push({ type: 'tick' });
    }
  }
  if (g.state !== 'play') return;
  const had = m.balls.length;
  m.balls = m.balls.filter(o => o.y < H + 10);
  if (had && !m.balls.length) { m.serve = 60; hurtArcade(g, 25); }

  for (const b of m.bricks) {
    b.flash = Math.max(0, b.flash - 1);
    if (!b.boss) continue;
    b.x += b.vx * (b.hp < 6 ? 1.8 : 1);
    if (b.x < 50 || b.x > W - 50) b.vx = b.x < 50 ? 1 : -1;
    if (g.t % (b.hp < 6 ? 75 : 115) === 0) m.drops.push({ kind: 'wezwanie', x: b.x, y: b.y + 36 });
  }
  m.drops = m.drops.filter(d => {
    d.y += d.kind === 'wezwanie' ? 1.9 : 1.2;
    if (d.y < PADDLE_Y - 4 || Math.abs(d.x - p.x) > (d.kind === 'wezwanie' ? 16 : half + 8)) return d.y < H + 10;
    if (d.kind === 'wezwanie') { hurtArcade(g, 15); return false; }
    g.events.push({ type: 'coin' }); g.score += 100;
    if (d.kind === 'kielbasa') p.hp = Math.min(p.maxHp, p.hp + 25);
    if (d.kind === 'grochowka') suitUp(g);
    if (d.kind === 'szeroka') m.wide = 900;
    if (d.kind === 'druga') m.balls.push({ x: p.x, y: PADDLE_Y - 8, vx: -1, vy: -2.6 });
    return false;
  });
  m.bricks = m.bricks.filter(b => b.hp > 0);
  if (g.state === 'play' && !m.bricks.length) { p.hp = Math.min(p.maxHp, p.hp + 25); g.events.push({ type: 'go' }); initBricks(g, m.level + 1); }
}

// --- kolejka: numerki wydłużają ogonek, otwarte okienko go obsługuje ---
const QW = 24, QH = 10, TO_SERVE = 30, MIN_QUEUE = 4;
const sameCell = (a, b) => a && b && a.x === b.x && a.y === b.y;
function initQueue(g) {
  g.queue = { body: [], dir: { x: 1, y: 0 }, turns: [], prev: { x: 0, y: 0 }, wait: 40, grow: 0, served: 0, eaten: 0, boxes: [], ticket: null, desk: null, deskT: 0, beam: 0 };
  resetQueue(g); g.queue.ticket = freeCell(g);
}
function resetQueue(g) {
  const q = g.queue;
  q.body = [{ x: 4, y: 5 }, { x: 3, y: 5 }]; q.dir = { x: 1, y: 0 }; q.turns = []; q.grow = 0; q.wait = 40;
  q.boxes = q.boxes.filter(b => b.y !== 5 || b.x > 8); // po wpadce start ma być wolny
}
function freeCell(g) {
  const q = g.queue, head = q.body[0];
  for (;;) {
    const c = { x: 1 + Math.floor(Math.random() * (QW - 2)), y: 1 + Math.floor(Math.random() * (QH - 2)) };
    if (Math.abs(c.x - head.x) + Math.abs(c.y - head.y) > 4 && ![...q.body, ...q.boxes, q.ticket, q.desk].some(o => sameCell(o, c))) return c;
  }
}
const queueBlocked = (q, c) => c.x < 0 || c.y < 0 || c.x >= QW || c.y >= QH || q.boxes.some(b => sameCell(b, c)) || q.body.slice(0, -1).some(b => sameCell(b, c));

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

  if (inp.laser && !q.beam) {
    if (g.energy < laserCost(g)) g.events.push({ type: 'empty' });
    else {
      g.energy -= laserCost(g); q.beam = 14; g.events.push({ type: 'laser' });
      const d = q.turns[0] || q.dir, c = { ...q.body[0] };
      do { c.x += d.x; c.y += d.y; } while (c.x >= 0 && c.y >= 0 && c.x < QW && c.y < QH && !q.boxes.some(b => sameCell(b, c)));
      q.beamTo = c; q.boxes = q.boxes.filter(b => !sameCell(b, c));
    }
  }
  const people = q.body.length - 1 + q.grow;
  if (q.desk && --q.deskT <= 0) { q.desk = null; q.deskT = 90; g.events.push({ type: 'desk', open: false }); }
  else if (!q.desk && people >= MIN_QUEUE && --q.deskT <= 0) { q.desk = freeCell(g); q.deskT = 720; g.events.push({ type: 'desk', open: true }); }

  q.wait -= slow ? 0.5 : 1;
  if (q.wait > 0) return;
  q.wait += Math.max(6, 11 - q.served / 7);
  q.dir = q.turns.shift() || q.dir;
  const next = { x: q.body[0].x + q.dir.x, y: q.body[0].y + q.dir.y };
  if (g.hot && q.boxes.some(b => sameCell(b, next))) { // topór: przejście przez segregatory
    q.boxes = q.boxes.filter(b => !sameCell(b, next)); g.score += 30; g.events.push({ type: 'thump' });
  }
  if (queueBlocked(q, next)) { resetQueue(g); hurtArcade(g, 34); return; }
  q.body.unshift(next);
  if (q.grow) q.grow--; else q.body.pop();
  if (sameCell(next, q.ticket)) { q.grow++; g.score += 20; if (q.ticket.soup) suitUp(g); q.ticket = { ...freeCell(g), soup: ++q.eaten % 6 === 4 }; g.events.push({ type: 'coin' }); }
  if (sameCell(next, q.desk)) {
    q.served += people; g.score += people * people * 20; q.body.length = 1; q.grow = 1; q.desk = null; q.deskT = 60;
    g.events.push({ type: 'served', n: people });
    if (q.served >= TO_SERVE) { finish(g); return; }
    for (let i = 0; i < 3; i++) q.boxes.push(freeCell(g));
  }
}
