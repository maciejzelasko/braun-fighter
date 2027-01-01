// Zasady gry bez DOM: ten sam plik ładuje przeglądarka i test.js. Jeden krok = 1/60 s.
const W = 480, H = 270, FLOOR_TOP = 186, FLOOR_BOT = 260;
const LASER_COST = 35, LASER_TIME = 32, LASER_ON = 10;
const WAVES = [
  { at: 60, foes: ['eurokrata', 'eurokrata', 'eurokrata'] },
  { at: 480, foes: ['eurokrata', 'posel', 'eurokrata', 'komisarz'] },
  { at: 900, foes: ['sledczy', 'sledczy', 'sledczy', 'eurokrata', 'komisarz'] },
  { at: 1340, foes: ['posel', 'komisarz', 'sledczy', 'sledczy', 'sledczy', 'posel', 'eurokrata'] },
  { at: 1780, foes: ['marszalek', 'posel', 'komisarz', 'eurokrata', 'komisarz'] },
];
const LEVEL = 1780 + W;
const KINDS = {
  eurokrata: { hp: 32, speed: 0.95, dmg: 6, reach: 40, windup: 20, score: 100, blind: 80 },
  komisarz: { hp: 46, speed: 0.75, dmg: 10, reach: 56, windup: 26, score: 200, blind: 80 },
  posel: { hp: 55, speed: 1.2, dmg: 8, reach: 50, windup: 22, score: 250, blind: 80 },
  sledczy: { hp: 44, speed: 1.05, dmg: 5, reach: 46, windup: 32, score: 150, blind: 80 },
  marszalek: { hp: 230, speed: 0.7, dmg: 16, reach: 64, windup: 30, score: 1000, armor: true, blind: 25 },
};
// Trzy ciosy gaśnicą; ostatni przewraca.
const COMBO = [
  { dmg: 9, hit: 9, len: 21, reach: 64 },
  { dmg: 11, hit: 9, len: 22, reach: 64 },
  { dmg: 17, hit: 13, len: 32, reach: 70, knock: true },
];
const AIR_HIT = { dmg: 14, from: 4, reach: 58 };
const FOAM = { min: 10, drain: 1, refill: 0.12, reach: 150, band: 18, pulse: 6 };
// Płonące śmietniki: ugaszenie pianą leczy.
const BINS = [[400, 200], [800, 206], [1200, 198], [1620, 204], [2090, 200]], BIN_FIRE = 6, BIN_HEAL = 20;
const DODGE_Z = 20; // powyżej tej wysokości ciosy wrogów chybiają
const BARWY = 5; // ile klubów ma poseł obrotowy
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function fighter(kind, x, y) {
  const hp = kind === 'hero' ? 100 : KINDS[kind].hp;
  return { kind, x, y, z: 0, vx: 0, vz: 0, face: 1, hp, maxHp: hp, state: 'idle', t: 0, combo: 0, queued: false, cd: 40, safe: 0, flash: 0, walk: 0, variant: 0, side: 1 };
}

function newGame() {
  return { t: 0, cam: 0, wave: 0, locked: false, score: 0, energy: 100, foam: 100, state: 'play', endT: 0, player: fighter('hero', 70, 222), foes: [], items: [], bins: BINS.map(([x, y]) => ({ x, y, fire: BIN_FIRE })), events: [] };
}

function setState(f, state) { f.state = state; f.t = 0; }

function damage(g, f, dmg, dir, knock) {
  if (f.state === 'down' || f.safe > 0 || f.hp <= 0) return false;
  const armor = f.kind !== 'hero' && KINDS[f.kind].armor;
  f.hp = Math.max(0, f.hp - dmg);
  f.flash = 6;
  if (f.hp === 0 || (knock && !armor)) {
    setState(f, 'down'); f.vx = dir * 3; f.vz = 3.4; f.face = -dir;
  } else if (!armor || knock) {
    setState(f, 'hurt'); f.vx = dir * 1.6;
  }
  if (f.kind === 'posel' && f.hp > 0) { // zmienia klub i przechodzi na drugą stronę
    f.variant = (f.variant + 1) % BARWY; f.side = f.x > g.player.x ? -1 : 1; f.cd = 45;
    g.events.push({ type: 'switch', x: f.x, y: f.y });
  }
  if (f.hp === 0 && f.kind !== 'hero') { g.score += KINDS[f.kind].score; g.events.push({ type: 'quip', kind: f.kind, x: f.x, y: f.y }); }
  g.events.push({ type: 'hit', x: f.x, y: f.y, dir, knock: !!knock, hero: f.kind === 'hero' });
  return true;
}

// Bezwładność, lot i wstawanie; true, gdy postać nie panuje nad sobą.
function stunned(g, f) {
  f.t++; f.safe = Math.max(0, f.safe - 1); f.flash = Math.max(0, f.flash - 1);
  f.x += f.vx; f.z = Math.max(0, f.z + f.vz);
  if (f.z > 0) f.vz -= 0.25;
  else { if (f.vz < -1 && f.state === 'down') g.events.push({ type: 'thud', x: f.x, y: f.y }); f.vz = 0; f.vx *= 0.82; }
  if (f.state === 'hurt' && f.t > 18 && f.z === 0) setState(f, 'idle');
  if (f.state === 'foamed' && f.t > KINDS[f.kind].blind) setState(f, 'idle');
  if (f.state === 'down' && f.hp > 0 && f.t > 62) { setState(f, 'idle'); f.safe = f.kind === 'hero' ? 70 : 12; }
  return f.state === 'hurt' || f.state === 'down' || f.state === 'foamed';
}

function move(f, dx, dy, speed) {
  const n = Math.hypot(dx, dy);
  if (n < 0.01) { if (f.state === 'walk') setState(f, 'idle'); return; }
  if (f.state !== 'walk') setState(f, 'walk');
  f.x += dx / n * speed; f.y = clamp(f.y + dy / n * speed * 0.7, FLOOR_TOP, FLOOR_BOT);
  f.walk += speed;
}

function strike(g, p, reach, band, dmg, knock) {
  let n = 0;
  for (const f of g.foes) {
    const ahead = (f.x - p.x) * p.face;
    if (ahead > -12 && ahead < reach && Math.abs(f.y - p.y) < band && damage(g, f, dmg, p.face, knock)) n++;
  }
  return n;
}

// Piana oślepia i odpycha; zostawia co najmniej 1 HP, dobić trzeba czymś innym.
function sprayFoam(g, p) {
  g.foam = Math.max(0, g.foam - FOAM.drain);
  g.events.push({ type: 'foam', x: p.x, y: p.y, dir: p.face, t: p.t });
  if (p.t % FOAM.pulse) return;
  for (const b of g.bins) {
    const ahead = (b.x - p.x) * p.face;
    if (!b.fire || ahead < 0 || ahead > FOAM.reach || Math.abs(b.y - p.y) > FOAM.band) continue;
    if (--b.fire === 0) { p.hp = Math.min(p.maxHp, p.hp + BIN_HEAL); g.score += 50; g.events.push({ type: 'doused', x: b.x, y: b.y }); }
  }
  for (const f of g.foes) {
    const ahead = (f.x - p.x) * p.face;
    if (ahead < 0 || ahead > FOAM.reach || Math.abs(f.y - p.y) > FOAM.band || f.state === 'down' || f.safe > 0) continue;
    if (f.hp > 1) f.hp--;
    setState(f, 'foamed'); f.vx = p.face * (KINDS[f.kind].armor ? 0.3 : 1);
  }
}

function stepPlayer(g, inp) {
  const p = g.player;
  if (!stunned(g, p)) {
    if (p.state === 'attack') {
      const c = COMBO[p.combo];
      if (inp.hit && p.t > 4) p.queued = true;
      if (p.t === c.hit) {
        g.events.push({ type: 'swing', x: p.x + p.face * 50, y: p.y, dir: p.face, foam: !!c.knock });
        g.energy = Math.min(100, g.energy + 7 * strike(g, p, c.reach, 15, c.dmg, c.knock));
      }
      if (p.t >= c.len) {
        const next = p.queued && p.combo < 2 ? p.combo + 1 : -1;
        setState(p, next < 0 ? 'idle' : 'attack'); p.combo = Math.max(0, next); p.queued = false;
        if (inp.x) p.face = Math.sign(inp.x);
      }
    } else if (p.state === 'laser') {
      if (p.t === LASER_ON) { g.events.push({ type: 'laser' }); strike(g, p, W, 17, 36, true); }
      if (p.t >= LASER_TIME) setState(p, 'idle');
    } else if (p.state === 'jump' || p.state === 'jumphit') {
      if (p.state === 'jump' && inp.hit) { setState(p, 'jumphit'); p.queued = false; }
      if (p.state === 'jumphit') {
        if (p.t === AIR_HIT.from) g.events.push({ type: 'swing', x: p.x + p.face * 45, y: p.y, dir: p.face });
        // queued: cios już trafił, jeden skok = jedno trafienie
        const n = p.t >= AIR_HIT.from && !p.queued ? strike(g, p, AIR_HIT.reach, 15, AIR_HIT.dmg, true) : 0;
        if (n) { p.queued = true; g.energy = Math.min(100, g.energy + 7 * n); }
      }
      if (p.z === 0) { setState(p, 'idle'); p.vx = 0; p.queued = false; }
    } else if (p.state === 'foam') {
      if (inp.x) p.face = Math.sign(inp.x);
      if (g.foam > 0 && (inp.foam || p.t < 10)) sprayFoam(g, p);
      else setState(p, 'idle');
    } else if (inp.foam && g.foam >= FOAM.min) {
      setState(p, 'foam');
    } else if (inp.jump) {
      if (inp.x) p.face = Math.sign(inp.x);
      setState(p, 'jump'); p.vz = 4.8; p.vx = inp.x * 2.4;
      g.events.push({ type: 'jump' });
    } else if (inp.laser && g.energy >= LASER_COST) {
      g.energy -= LASER_COST; setState(p, 'laser');
    } else if (inp.hit) {
      setState(p, 'attack'); p.combo = 0; p.queued = false;
    } else {
      if (inp.laser) g.events.push({ type: 'empty' });
      if (inp.x) p.face = Math.sign(inp.x);
      move(p, inp.x, inp.y, 1.9);
    }
  }
  p.x = clamp(p.x, g.cam + 22, g.cam + W - 22);
  g.energy = Math.min(100, g.energy + 0.09);
  if (p.state !== 'foam') g.foam = Math.min(100, g.foam + FOAM.refill);
}

// Komisja śledcza: otacza z dwóch stron i uderza jednocześnie, gdy wszyscy sprawni są na miejscu.
function stepProbe(g, f) {
  const p = g.player, k = KINDS.sledczy;
  const team = g.foes.filter(o => o.kind === 'sledczy' && o.hp > 0), slot = team.indexOf(f);
  const near = o => Math.abs(p.x - o.x) < k.reach && Math.abs(p.y - o.y) < 12;
  const able = team.filter(o => o.state === 'idle' || o.state === 'walk');
  f.face = p.x < f.x ? -1 : 1;
  f.cd--;
  const chase = p.state !== 'down' && p.hp > 0;
  // po 90 klatkach czekania na resztę uderza ten, kto może
  if (chase && f.cd <= 0 && near(f) && (f.cd < -90 || able.every(o => o.cd <= 0 && near(o)))) {
    const squad = f.cd < -90 ? [f] : able;
    for (const o of squad) { setState(o, 'attack'); o.face = p.x < o.x ? -1 : 1; }
    g.events.push({ type: 'question', x: f.x, y: f.y });
    return;
  }
  const gap = !chase ? 120 : f.cd > 0 ? 74 : 32, off = slot === 2 ? (p.y + 10 > FLOOR_BOT ? -10 : 10) : 0;
  const mx = clamp(p.x + (slot === 1 ? -gap : gap), g.cam + 14, g.cam + W - 14) - f.x, my = clamp(p.y + off, FLOOR_TOP, FLOOR_BOT) - f.y;
  move(f, Math.abs(mx) > 3 ? mx : 0, Math.abs(my) > 1 ? my : 0, k.speed);
}

function stepFoe(g, f, i) {
  const p = g.player, k = KINDS[f.kind];
  if (!stunned(g, f)) {
    const dx = p.x - f.x, dy = p.y - f.y;
    if (f.state === 'attack') {
      if (f.t === k.windup && dx * f.face > -10 && dx * f.face < k.reach + 6 && Math.abs(dy) < 13 && p.z < DODGE_Z) damage(g, p, k.dmg, f.face, f.kind === 'marszalek');
      if (f.t > k.windup + 18) { setState(f, 'idle'); f.cd = 45 + Math.random() * 60; }
    } else if (f.kind === 'sledczy') stepProbe(g, f);
    else {
      f.face = dx < 0 ? -1 : 1;
      f.cd--;
      // Naraz napiera najwyżej dwóch, reszta krąży.
      const engaged = i < 2 && p.state !== 'down' && p.hp > 0;
      if (engaged && f.cd <= 0 && Math.abs(dx) < k.reach && Math.abs(dy) < 8) setState(f, 'attack');
      else {
        const gap = engaged ? (f.cd > 0 ? k.reach + 22 : k.reach - 8) : 130;
        const tx = clamp(p.x + (f.kind === 'posel' ? f.side : -f.face) * gap, g.cam + 14, g.cam + W - 14), ty = engaged ? p.y : p.y + (i % 2 ? 34 : -34);
        const mx = tx - f.x, my = clamp(ty, FLOOR_TOP, FLOOR_BOT) - f.y;
        move(f, Math.abs(mx) > 3 ? mx : 0, Math.abs(my) > 3 ? my : 0, k.speed);
      }
    }
    for (const o of g.foes) if (o !== f && Math.abs(o.x - f.x) < 22 && Math.abs(o.y - f.y) < 9) {
      f.x += o.x > f.x || (o.x === f.x && g.foes.indexOf(o) > i) ? -0.5 : 0.5;
    }
  }
  f.x = clamp(f.x, g.cam - 60, g.cam + W + 60);
}

function stepLevel(g) {
  const p = g.player, wave = WAVES[g.wave];
  if (!g.locked && wave) {
    g.cam = clamp(p.x - W * 0.45, g.cam, Math.min(g.cam + 3, wave.at));
    if (g.cam >= wave.at) {
      g.locked = true;
      wave.foes.forEach((kind, i) => {
        const side = i % 2 ? -1 : 1;
        const f = fighter(kind, side > 0 ? g.cam + W + 30 + i * 12 : g.cam - 30 - i * 10, FLOOR_TOP + 12 + (i * 29) % 60);
        f.side = side; f.variant = kind === 'sledczy' ? i % 3 : 0;
        g.foes.push(f);
      });
      if (wave.foes.includes('marszalek')) g.events.push({ type: 'boss' });
      else if (wave.foes.includes('sledczy')) g.events.push({ type: 'probe' });
    }
  }
  const last = g.foes[g.foes.length - 1];
  g.foes = g.foes.filter(f => f.hp > 0 || f.t < 80);
  if (g.locked && !g.foes.length) {
    g.locked = false; g.wave++;
    if (g.wave === WAVES.length) { g.state = 'win'; g.events.push({ type: 'win' }); return; }
    // Prawa część ekranu: kamera zaraz ruszy i lewą zasłoni.
    g.items.push({ x: clamp(last.x, g.cam + W * 0.6, g.cam + W - 40), y: last.y });
    g.events.push({ type: 'go' });
  }
  g.items = g.items.filter(it => {
    if (p.hp <= 0 || Math.abs(it.x - p.x) > 20 || Math.abs(it.y - p.y) > 12) return true;
    p.hp = Math.min(p.maxHp, p.hp + 35); g.events.push({ type: 'eat', x: p.x, y: p.y });
    return false;
  });
  if (p.hp <= 0 && p.t > 100) { g.state = 'over'; g.events.push({ type: 'over' }); }
}

// inp: x,y w -1..1; hit, laser i jump tylko w klatce wciśnięcia, foam przez cały czas trzymania
function update(g, inp) {
  g.t++;
  if (g.state !== 'play') { g.endT++; return; }
  stepPlayer(g, inp);
  g.foes.forEach((f, i) => stepFoe(g, f, i));
  stepLevel(g);
}

if (typeof module !== 'undefined') module.exports = { newGame, update, fighter, LASER_COST, WAVES };
