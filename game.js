const view = document.getElementById('c'), ctx = view.getContext('2d');
const portrait = new Image();
portrait.src = PORTRAIT_SRC;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const far = buildFar(), near = buildNear();

let g = newGame(), mode = 'title', clock = 0, shake = 0, fx = [], banner = null;

// --- sterowanie ---
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', KeyJ: 'hit', KeyZ: 'hit', KeyL: 'jump', KeyC: 'jump', Space: 'jump', KeyI: 'foam', KeyV: 'foam', KeyK: 'laser', KeyX: 'laser' };
const held = {}, pressed = {};
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = KEYS[e.code];
  if (k || e.code === 'Enter') e.preventDefault();
  if (e.repeat) return;
  audio ??= new AudioContext();
  if (k) held[k] = pressed[k] = true;
  if (e.code === 'KeyM') muted = !muted;
  if (e.code === 'KeyP' && mode !== 'title' && g.state === 'play') mode = mode === 'play' ? 'pause' : 'play';
  if (e.code === 'Enter') {
    if (mode === 'pause') mode = 'play';
    else if (mode === 'title' || (g.state !== 'play' && g.endT > 40)) start();
  }
});
addEventListener('keyup', e => { if (KEYS[e.code]) held[KEYS[e.code]] = false; });
addEventListener('blur', () => { for (const k in held) held[k] = false; if (mode === 'play' && g.state === 'play') mode = 'pause'; });

function start() { g = newGame(); fx = []; mode = 'play'; shake = 0; say('OTWIERAM OBRADY!', 80); }
function say(s, t) { banner = { s, t }; }

// --- dźwięk ---
let audio, muted = false;
function tone(from, to, dur, type = 'square', vol = 0.12, delay = 0) {
  if (!audio || muted) return;
  const t = audio.currentTime + delay, o = audio.createOscillator(), a = audio.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(a).connect(audio.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, freq, vol = 0.25, delay = 0) {
  if (!audio || muted) return;
  const n = Math.floor(audio.sampleRate * dur), b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), a = audio.createGain();
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; a.gain.value = vol;
  s.connect(f).connect(a).connect(audio.destination); s.start(audio.currentTime + delay);
}

// --- muzyka: 8 taktów w a-moll, krok = szesnastka, półtony od A ---
const _ = null;
const LEAD = [
  12, _, 12, 10, 12, _, 7, _,   3, 5, 7, _, 10, 7, 5, 3,     8, _, 8, 7, 8, _, 12, _,    10, _, 5, _, 2, 5, 10, _,
  12, _, 15, _, 14, 12, 10, 7,  12, _, 7, _, 3, 5, 7, _,     5, 8, 12, _, 17, _, 15, 12, 11, _, 14, _, 16, 14, 11, 7,
];
const BASS = [0, 0, -4, -2, 0, 0, 5, 7];
let step = 0, nextStep = 0;
function music() {
  if (!audio || mode === 'pause' || g.state !== 'play') return;
  nextStep = Math.max(nextStep, audio.currentTime);
  const len = g.foes.some(f => f.kind === 'marszalek') ? 0.095 : 0.115; // marszałek przyspiesza tempo
  while (nextStep < audio.currentTime + 0.15) {
    const d = nextStep - audio.currentTime, s = step % 16, hz = (base, n) => base * 2 ** (n / 12);
    const b = hz(110, BASS[step >> 4] + (s % 4 === 2 ? 12 : 0));
    if (s % 2 === 0) {
      tone(b, b, len * 1.8, 'sawtooth', 0.06, d);
      const n = LEAD[step >> 1];
      if (n !== null) { const f = hz(220, n); tone(f, f, len * 2.6, 'square', 0.035, d); tone(f * 1.005, f * 1.005, len * 2.6, 'square', 0.02, d); }
    }
    if (s % 8 === 0 || s === 10) tone(150, 42, 0.12, 'sine', 0.22, d);
    if (s % 8 === 4) noise(0.11, 3500, 0.1, d);
    if (s % 4 === 2) noise(0.03, 12000, 0.05, d);
    nextStep += len; step = (step + 1) % 128;
  }
}

// --- efekty ---
function spray(n, x, y, floor, dir, cols, power) {
  for (let i = 0; i < n; i++) fx.push({ x, y, floor, vx: dir * Math.random() * power + (Math.random() - 0.5) * 2, vy: -Math.random() * 3, t: 30 + Math.random() * 40, col: cols[i % cols.length], size: 1 + (i % 3) });
}
const QUIPS = {
  eurokrata: ['ZŁOŻĘ REZOLUCJĘ!', 'BEZ DYREKTYWY?!', 'WYRAŻAM ZANIEPOKOJENIE!', 'TO NIE PO PROCEDURZE!'],
  komisarz: ['MÓJ ŚLAD WĘGLOWY!', 'TO NIEEKOLOGICZNE!', 'A GDZIE KAUCJA?!'],
  posel: ['ZAWSZE BYŁEM Z WAMI!', 'ZAKŁADAM WŁASNY KLUB!', 'TO NIE BYŁ MÓJ PODPIS!'],
  sledczy: ['NIE MAM WIĘCEJ PYTAŃ!', 'PROSZĘ O PRZERWĘ!', 'RAPORT ZA PÓŁ ROKU!'],
  marszalek: ['ZAMYKAM POSIEDZENIE!'],
};
const shout = (word, x, y, t, col = '#fff') => fx.push({ word, x: clamp(x, g.cam + 90, g.cam + W - 90), y, t, col, size: 10 });
const EVENTS = {
  swing(e) { noise(0.12, 900, 0.12); if (e.foam) { noise(0.4, 5000, 0.15); spray(26, e.x, e.y - 40, e.y, e.dir, ['#fff', '#d8e4ec'], 4); } },
  hit(e) {
    noise(0.15, 1400, 0.4); tone(e.hero ? 150 : 420, 60, 0.18, 'square', 0.15);
    spray(e.knock ? 22 : 10, e.x, e.y - 72, e.y, e.dir, e.hero ? ['#c01820', '#e83038'] : ['#fff', '#e8e0c8', '#c8d4e8'], 3.5);
    fx.push({ word: e.hero ? 'AŁA!' : ['ŁUP!', 'BACH!', 'GONG!', 'TRZASK!'][g.t % 4], x: e.x, y: e.y - 105, t: 26, col: e.hero ? '#ff6058' : '#ffd840' });
    if (e.knock) shake = 8;
  },
  foam(e) {
    if (e.t % 4 === 0) noise(0.12, 6000, 0.1);
    for (let i = 0; i < 4; i++) fx.push({ x: e.x + e.dir * NOZZLE.x, y: e.y + NOZZLE.y, floor: e.y + (Math.random() - 0.5) * 16, vx: e.dir * (2.5 + Math.random() * 2.5), vy: (Math.random() - 0.6) * 1.6, t: 24 + Math.random() * 40, col: i % 3 ? '#fff' : '#c4d4e0', size: 2 + i % 4 });
  },
  quip(e) {
    const q = QUIPS[e.kind];
    shout(q[Math.floor(Math.random() * q.length)], e.x, e.y - 128, 75);
  },
  switch(e) { tone(330, 660, 0.1, 'triangle', 0.15); if (Math.random() < 0.5) shout('ZMIENIAM KLUB!', e.x, e.y - 128, 45, '#ffb050'); },
  question(e) { tone(500, 500, 0.08, 'square', 0.1); tone(700, 700, 0.12, 'square', 0.1, 0.1); shout('PYTANIE KOMISJI!', e.x, e.y - 124, 32, '#ff8070'); },
  probe() { say('KOMISJA ŚLEDCZA', 130); tone(110, 70, 0.6, 'sawtooth', 0.2); },
  thud() { tone(90, 35, 0.2, 'sine', 0.4); shake = Math.max(shake, 5); },
  laser() { tone(1800, 120, 0.4, 'sawtooth', 0.14); tone(900, 90, 0.4, 'square', 0.08); shake = 8; },
  jump() { tone(220, 520, 0.14, 'square', 0.08); },
  empty() { tone(160, 110, 0.1); },
  eat(e) { [440, 550, 660].forEach((f, i) => tone(f, f, 0.08, 'square', 0.1, i * 0.07)); fx.push({ word: 'MNIAM!', x: e.x, y: e.y - 105, t: 40, col: '#80e070' }); },
  doused(e) { noise(0.6, 4000, 0.2); [440, 660].forEach((f, i) => tone(f, f, 0.1, 'square', 0.1, i * 0.08)); fx.push({ word: 'UGASZONE!', x: e.x, y: e.y - 75, t: 45, col: '#80e070' }); },
  go() { say('NAPRZÓD! >>>', 110); tone(520, 780, 0.2); },
  boss() { say('WIELKI MARSZAŁEK', 130); tone(80, 50, 0.9, 'sawtooth', 0.25); },
  win() { [392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.22, 'square', 0.12, i * 0.16)); },
  over() { tone(300, 50, 1, 'sawtooth', 0.2); },
};

// --- rysowanie ---
const NOZZLE = { x: 54, y: -76 }; // koniec węża w pozie „foam”
const EYE = { x: 7, y: -102 }; // opaska; względem stóp w pozie „laser”
function drawFighter(f) {
  const x = Math.round(f.x - g.cam), y = Math.round(f.y), dead = f.hp <= 0;
  ctx.fillStyle = '#00000060'; ctx.beginPath(); ctx.ellipse(x, y, f.state === 'down' ? 40 : 20, 5, 0, 0, 7); ctx.fill();
  if (dead && f.kind !== 'hero' && f.t > 50 && f.t % 6 < 3) return;
  if (f.safe > 0 && f.kind === 'hero' && f.safe % 6 < 3) return;
  ctx.save();
  ctx.translate(x, y - Math.round(f.z)); ctx.scale(f.kind === 'posel' && f.state === 'hurt' && f.t % 8 < 4 ? -f.face : f.face, 1); // poseł się obraca
  if (f.state === 'down') {
    const rise = !dead && f.t > 48 ? (62 - f.t) / 14 : 1;
    ctx.translate(0, -8); ctx.rotate(-Math.PI / 2 * Math.min(1, f.t / 14) * Math.max(0, rise)); ctx.translate(-10, 8);
  }
  ctx.drawImage(sprite(f), -FX, -FY);
  ctx.restore();
}
function drawBin(b) {
  const x = Math.round(b.x - g.cam), y = Math.round(b.y), r = (dx, dy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + dx, y + dy, w, h); };
  r(-16, -1, 34, 4, '#00000060'); r(-14, -31, 28, 32, '#080808'); r(-13, -30, 26, 30, '#4c5a54');
  for (let i = -9; i < 12; i += 6) r(i, -26, 2, 24, '#36423e');
  r(-15, -33, 30, 5, '#080808'); r(-14, -32, 28, 3, '#74847c');
  if (!b.fire) { r(-13, -36, 26, 5, '#c4d4e0'); r(-11, -39, 21, 6, '#fff'); r(8, -31, 4, 9, '#fff'); return; }
  for (let i = 0; i < 6; i++) { // płomień słabnie razem z b.fire
    const h = (12 + ((clock >> 2) * 7 + i * 5) % 13) * (0.4 + 0.6 * b.fire / BIN_FIRE), fxX = -12 + i * 4;
    r(fxX, -32 - h, 5, h, '#e84818'); r(fxX + 1, -32 - h * 0.65, 3, h * 0.65, '#f8a020'); r(fxX + 2, -32 - h * 0.3, 1, h * 0.3, '#fff0a0');
  }
}
function drawLaser(p) {
  if (p.state !== 'laser') return;
  const x = Math.round(p.x - g.cam) + p.face * EYE.x, y = Math.round(p.y) + EYE.y;
  const glow = (r, col) => { ctx.fillStyle = col; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  if (p.t < LASER_ON) { glow(2 + (p.t >> 1), '#ff202060'); glow(2, '#ff3030'); return; }
  if (p.t > LASER_ON + 15) return;
  const end = p.face > 0 ? W : 0, k = p.t % 4 < 2 ? 1 : 0;
  for (const [h, col] of [[12 + k * 4, '#ff101040'], [6 + k * 2, '#ff2828'], [2, '#fff4e0']]) { ctx.fillStyle = col; ctx.fillRect(Math.min(x, end), y - h / 2, Math.abs(end - x), h); }
  glow(5, '#ff5040'); glow(2, '#fff');
}
function bar(x, y, w, v, col, back = '#3a1418') {
  ctx.fillStyle = '#080808'; ctx.fillRect(x - 2, y - 2, w + 4, 11); ctx.fillStyle = back; ctx.fillRect(x, y, w, 7);
  ctx.fillStyle = col; ctx.fillRect(x, y, Math.round(w * v), 7); ctx.fillStyle = '#ffffff50'; ctx.fillRect(x, y + 1, Math.round(w * v), 1);
}
function drawHud() {
  const p = g.player, ready = g.energy >= LASER_COST;
  ctx.fillStyle = '#080808'; ctx.fillRect(6, 6, 38, 46); ctx.fillStyle = '#5a5660'; ctx.fillRect(8, 8, 34, 42); ctx.drawImage(headImg, 10, 8);
  bar(50, 13, 120, p.hp / p.maxHp, p.hp > 30 ? '#e8b830' : '#e03030'); text(ctx, 'ŻYCIE', 174, 8, '#fff', 8);
  bar(50, 27, 120, g.energy / 100, ready ? '#ff3030' : '#803038', '#201418'); text(ctx, 'LASER', 174, 22, ready ? '#ff8070' : '#a09090', 8);
  bar(50, 41, 120, g.foam / 100, g.foam >= FOAM.min ? '#e8f0f8' : '#707880', '#1c2430'); text(ctx, 'PIANA', 174, 36, '#d8e8f8', 8);
  text(ctx, String(g.score).padStart(6, '0'), W - 8, 6, '#ffd840', 13, 'right');
  const boss = g.foes.find(f => f.kind === 'marszalek');
  if (boss) { text(ctx, 'WIELKI MARSZAŁEK', W / 2, 243, '#fff', 8, 'center'); bar(140, 258, 200, boss.hp / boss.maxHp, '#d02838'); }
}
function shade(a) { ctx.fillStyle = `rgba(8,6,12,${a})`; ctx.fillRect(0, 0, W, H); }

function drawTitle() {
  ctx.fillStyle = '#17131c'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(near, 500, 0, W, H, 0, 0, W, H); shade(0.72);
  ctx.save(); ctx.scale(-1, 1); ctx.drawImage(portrait, -216, 0); ctx.restore();
  if (clock % 200 > 130) { // laser spod opaski przecina ekran
    const k = clock % 4 < 2 ? 2 : 0;
    ctx.fillStyle = '#ff101050'; ctx.fillRect(81, 76 - k, W, 14 + k * 2); ctx.fillStyle = '#ff2828'; ctx.fillRect(81, 80, W, 6); ctx.fillRect(75, 77, 12, 12); ctx.fillStyle = '#fff4e0'; ctx.fillRect(81, 82, W, 2); ctx.fillRect(78, 80, 6, 6);
  }
  text(ctx, 'BRAUN', 348, 14, '#ffd840', 42, 'center'); text(ctx, 'FIGHTER', 348, 98, '#e83038', 38, 'center');
  text(ctx, 'STRZAŁKI / WASD   RUCH', 348, 144, '#fff', 11, 'center');
  text(ctx, '[ J ]  GAŚNICA (x3 = COMBO)', 348, 157, '#fff', 11, 'center');
  text(ctx, '[ I ]  PIANA (TRZYMAJ)', 348, 170, '#d8e8f8', 11, 'center');
  text(ctx, '[ K ]  LASER Z OKA', 348, 183, '#ff8070', 11, 'center');
  text(ctx, '[ L ] / SPACJA  SKOK', 348, 196, '#fff', 11, 'center');
  text(ctx, '[ P ] PAUZA    [ M ] DŹWIĘK', 348, 212, '#b0a8b8', 9, 'center');
  if (clock % 60 < 40) text(ctx, 'WCIŚNIJ ENTER', 348, 236, '#ffd840', 14, 'center');
}

function draw() {
  ctx.imageSmoothingEnabled = false;
  if (mode === 'title') return drawTitle();
  const cam = Math.round(g.cam);
  ctx.save();
  if (shake > 0 && !calm) ctx.translate(Math.round((Math.random() - 0.5) * shake), Math.round((Math.random() - 0.5) * shake));
  ctx.fillStyle = '#322c46'; ctx.fillRect(-8, -8, W + 16, 40);
  ctx.drawImage(far, -Math.round(cam * 0.4), 22); ctx.drawImage(near, -cam, 0);
  for (const it of g.items) {
    const x = Math.round(it.x) - cam, y = Math.round(it.y - 4 - Math.abs(Math.sin(clock / 15)) * 4);
    ctx.fillStyle = '#00000060'; ctx.fillRect(x - 11, Math.round(it.y), 22, 3);
    ctx.fillStyle = '#080808'; ctx.fillRect(x - 13, y - 9, 26, 10); ctx.fillStyle = '#b04428'; ctx.fillRect(x - 12, y - 8, 24, 8);
    ctx.fillStyle = '#e88858'; ctx.fillRect(x - 10, y - 7, 20, 2); ctx.fillStyle = '#702010'; for (let i = -8; i < 9; i += 5) ctx.fillRect(x + i, y - 5, 1, 4);
  }
  for (const o of [g.player, ...g.foes, ...g.bins].sort((a, b) => a.y - b.y)) o.kind ? drawFighter(o) : drawBin(o);
  drawLaser(g.player);
  for (const p of fx) {
    if (p.word) text(ctx, p.word, p.x - cam, p.y, p.col, p.size ?? 14, 'center');
    else { ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x) - cam, Math.round(p.y), p.size, p.size); }
  }
  ctx.restore();
  drawHud();
  if (banner && (banner.t > 60 || banner.t % 10 < 7)) text(ctx, banner.s, W / 2, 84, '#ffd840', 26, 'center');
  if (mode === 'pause') { shade(0.6); text(ctx, 'PAUZA', W / 2, 95, '#fff', 30, 'center'); text(ctx, 'ENTER - GRAJ DALEJ', W / 2, 145, '#ffd840', 11, 'center'); }
  if (g.state !== 'play') {
    shade(Math.min(0.72, g.endT / 60));
    const won = g.state === 'win';
    text(ctx, won ? 'OBRADY ZAKOŃCZONE!' : 'KONIEC GRY', W / 2, 78, won ? '#80e070' : '#e83038', 30, 'center');
    text(ctx, 'PUNKTY: ' + g.score, W / 2, 128, '#fff', 14, 'center');
    if (g.endT > 40) text(ctx, 'ENTER - JESZCZE RAZ', W / 2, 162, '#ffd840', 12, 'center');
  }
}

function tick() {
  clock++;
  if (mode === 'play') {
    const on = k => held[k] || pressed[k] ? 1 : 0;
    update(g, { x: on('right') - on('left'), y: on('down') - on('up'), hit: !!pressed.hit, laser: !!pressed.laser, jump: !!pressed.jump, foam: !!on('foam') });
    for (const e of g.events) EVENTS[e.type](e);
    g.events.length = 0;
    shake = Math.max(0, shake - 1);
    if (banner && --banner.t <= 0) banner = null;
    for (const p of fx) {
      p.t--;
      if (p.word) p.y -= 0.6;
      else if (p.y < p.floor) { p.x += p.vx; p.y += p.vy; p.vy += 0.18; }
    }
    fx = fx.filter(p => p.t > 0);
  }
  for (const k in pressed) pressed[k] = false;
}

let last = performance.now(), acc = 0;
function frame(now) {
  acc = Math.min(acc + now - last, 100); last = now;
  while (acc >= 1000 / 60) { tick(); acc -= 1000 / 60; }
  music();
  draw();
  requestAnimationFrame(frame);
}
Promise.all([headImg.decode(), portrait.decode()]).then(() => requestAnimationFrame(frame));
