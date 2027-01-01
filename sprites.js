// Postacie składane z kończyn, progowane do twardych pikseli i obrysowane na czarno.
const SW = 200, SH = 160, FX = 100, FY = 150; // rozmiar klatki i punkt między stopami
const headImg = new Image();
headImg.src = HEAD_SRC;

const LOOKS = {
  hero: { leg: 25, torso: 37, arm: 17, wide: 19, limb: 9, tie: '#a01828', coat: '#26242b', coat2: '#45434d', pants: '#1c1b21', pants2: '#33313a', shoe: '#0d0c10', skin: '#e08a58', weapon: 'gasnica' },
  eurokrata: { leg: 24, torso: 34, arm: 16, wide: 18, limb: 9, coat: '#1c3c94', coat2: '#4468cc', pants: '#182c6c', pants2: '#2c4694', shoe: '#14121a', skin: '#e2a077', tie: '#f4c820', hair: '#6a4426', glasses: true, weapon: 'teczka' },
  komisarz: { leg: 24, torso: 35, arm: 16, wide: 20, limb: 9, coat: '#2c7a3c', coat2: '#5cb45c', pants: '#6c5c40', pants2: '#8c7a58', shoe: '#3b1d14', skin: '#d99468', tie: '#a4d844', hair: '#c87030', weapon: 'wiatrak' },
  posel: { leg: 24, torso: 34, arm: 16, wide: 19, limb: 9, pants: '#3c3a44', pants2: '#5a5864', shoe: '#14121a', skin: '#e6a880', hair: '#2c2420', weapon: 'choragiewka' },
  sledczy: { leg: 24, torso: 35, arm: 16, wide: 19, limb: 9, coat: '#a08458', coat2: '#c8ac78', pants: '#4c4438', pants2: '#686050', shoe: '#2a1c14', skin: '#dc9c74', weapon: 'lupa' },
  marszalek: { leg: 27, torso: 43, arm: 20, wide: 31, limb: 13, coat: '#5e1c34', coat2: '#a03c5c', pants: '#2a2a2e', pants2: '#48484e', shoe: '#14121a', skin: '#dc9468', tie: '#f2c230', wig: true, boss: true, weapon: 'laska' },
};

const VARIANTS = {
  // kluby posła obrotowego; barwy zmyślone, bez odniesienia do prawdziwych partii
  posel: [['#8c3ca8', '#c070dc'], ['#e07c20', '#ffb050'], ['#18a098', '#58dcd0'], ['#d84888', '#ff88b8'], ['#a89c28', '#e4d850']].map(([coat, coat2]) => ({ coat, coat2, tie: coat2 })),
  sledczy: [{ tie: '#a01828', hat: '#6c5434' }, { tie: '#2c5ca0', hat: '#3c3c44', coat: '#5c6068', coat2: '#888c98' }, { tie: '#3c8048', hat: '#4c3828', coat: '#74543c', coat2: '#a07c5c' }],
};

// Kąty od pionu w dół, dodatnie do przodu: [udo, łydka], [ramię, przedramię], broń.
const REST = { lean: 0.05, front: [0.28, 0.12], back: [-0.2, -0.38], arm: [0.15, 0.55], arm2: [-0.1, 0.5], wpn: 0.25 };
const GUARD = { ...REST, arm: [0.5, 1.9], arm2: [0.8, 2.1], wpn: 2.7 };
const WIDE = { front: [0.65, 0.05], back: [-0.45, -0.75] };
const POSES = {
  swing0: [{ lean: -0.2, arm: [-1, -1.7], wpn: -2.3 }, { ...WIDE, lean: 0.3, arm: [1.45, 1.55], wpn: 1.6, arm2: [-0.6, -0.2] }],
  swing1: [{ lean: 0.25, arm: [-0.6, -0.4], wpn: -0.9 }, { ...WIDE, lean: 0, arm: [1.9, 2.1], wpn: 2.1, arm2: [-0.7, -0.4] }],
  swing2: [{ lean: -0.3, arm: [2.9, 3.4], wpn: 3.8, arm2: [2.7, 3.2] }, { ...WIDE, lean: 0.5, arm: [1.1, 1.05], wpn: 1.15, arm2: [0.9, 1.1] }],
  foe: [{ lean: -0.2, arm: [-0.9, 1.2], wpn: 3.7 }, { ...WIDE, lean: 0.25, arm: [1.5, 1.55], wpn: 1.5, arm2: [0.4, 1.9] }],
  bat: [{ lean: -0.25, arm: [2.7, 3.5], wpn: 4.1 }, { ...WIDE, lean: 0.35, arm: [1.25, 1.35], wpn: 1.45, arm2: [0.2, 1.4] }],
  laser: { ...WIDE, lean: 0.12, arm: [-0.35, -0.1], wpn: -0.1, arm2: [-0.8, 0.5] },
  jump: { lean: 0.15, front: [1.1, -0.3], back: [0.3, -1.1], arm: [0.7, 1.2], arm2: [-0.9, -0.4], wpn: 0.9 },
  jumphit: { lean: 0.35, front: [1.35, 1.25], back: [0.2, -1.3], arm: [1.2, 1.1], arm2: [-1, -0.6], wpn: 1.1 },
  foam: { ...WIDE, lean: 0.05, arm: [-0.3, 0.7], wpn: 0.1, arm2: [1.2, 1.5], hose: true },
  foamed: { lean: -0.15, front: [0.3, 0.1], back: [-0.3, -0.5], arm: [1.1, 2.7], arm2: [1, 2.6], wpn: 3.3, blobs: true },
  hurt: { lean: -0.4, front: [0.5, 0.2], back: [-0.1, -0.5], arm: [0.9, 1.4], arm2: [0.6, 1.1], wpn: 0.6 },
  down: { lean: -0.05, front: [0.3, 0.1], back: [-0.15, -0.3], arm: [-0.9, -1.2], arm2: [0.9, 1.4], wpn: -1.5 },
};

function poseOf(f) {
  const hero = f.kind === 'hero', base = hero ? REST : GUARD;
  if (f.state === 'attack') {
    const name = hero ? 'swing' + f.combo : f.kind === 'eurokrata' ? 'foe' : 'bat';
    const at = hero ? COMBO[f.combo].hit : KINDS[f.kind].windup;
    const i = f.t < at - 3 ? 0 : f.t < at + 10 ? 1 : -1;
    return i < 0 ? ['base0', base] : [name + i, { ...base, ...POSES[name][i] }];
  }
  if (POSES[f.state]) return [f.state, { ...base, ...POSES[f.state] }];
  if (f.state === 'walk') {
    const i = Math.floor(f.walk / 6) % 8, a = i / 8 * Math.PI * 2, s = Math.sin(a) * 0.55, c = Math.cos(a);
    return ['walk' + i, { ...base, lean: 0.1, front: [s, s - Math.max(0, c) * 0.8], back: [-s, -s - Math.max(0, -c) * 0.8],
      arm: hero ? [-s * 0.5, 0.3 - s * 0.4] : base.arm, arm2: hero ? [s * 0.8, s * 0.8 + 0.5] : base.arm2 }];
  }
  const i = Math.floor(f.t / 28) % 2;
  return ['base' + i, i ? { ...base, lean: base.lean + 0.04, arm: [base.arm[0], base.arm[1] + 0.12] } : base];
}

function drawBody(c, L, p) {
  const go = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];
  const line = (pts, w, col) => {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath();
    pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
  };
  const poly = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.fill(); };
  c.lineCap = c.lineJoin = 'round';

  // Biodra na takiej wysokości, żeby niższa stopa dotykała ziemi.
  const drop = ([a, b]) => (Math.cos(a) + Math.cos(b)) * L.leg;
  const hip = [FX, FY - 4 - Math.max(drop(p.front), drop(p.back))];
  const up = p.lean + Math.PI, neck = go(...hip, -up, L.torso);
  neck[0] = hip[0] + Math.sin(p.lean) * L.torso;
  const side = [Math.cos(p.lean), Math.sin(p.lean)];
  // Punkt tułowia: u wzdłuż przodu (-1..1), v od bioder (0) do szyi (1).
  const at = (u, v) => [hip[0] + (neck[0] - hip[0]) * v + side[0] * u * L.wide / 2, hip[1] + (neck[1] - hip[1]) * v + side[1] * u * L.wide / 2];

  const leg = ([a, b], ox, dark) => {
    const h = [hip[0] + ox, hip[1]], k = go(...h, a, L.leg), f = go(...k, b, L.leg);
    line([h, k, f], L.limb + 1, dark ? '#000' : L.pants); line([h, k, f], L.limb - 1, L.pants);
    if (!dark) line([h, k, f].map(([x, y]) => [x + 1, y]), 2, L.pants2);
    line([[f[0] - 1, f[1] + 1], [f[0] + 7, f[1] + 1]], 6, L.shoe);
  };
  const arm = ([a, b], u, dark) => {
    const s = at(u, 0.9), e = go(...s, a, L.arm), h = go(...e, b, L.arm - 2);
    line([s, e, h], L.limb + 1, '#08070a'); line([s, e, h], L.limb - 1, L.coat);
    if (!dark) line([s, e, h].map(([x, y]) => [x, y - 2]), 2, L.coat2);
    const hand = go(...h, b, 4);
    line([h, hand], L.limb - 1, L.skin);
    return hand;
  };

  const nozzle = arm(p.arm2, 0.5, true);
  leg(p.back, -3, true);
  leg(p.front, 3, false);
  poly([at(-0.9, 1), at(0.8, 1), at(1.1, 0.5), at(1.05, -0.25), at(-1.15, -0.3), at(-1.1, 0.5)], L.coat);
  poly([at(0.05, 1), at(0.85, 1), at(0.95, 0.75), at(0.75, 0.3)], '#eceaf2');
  poly([at(0.4, 1), at(0.7, 1), at(0.85, 0.55), at(0.72, 0.3), at(0.55, 0.55)], L.tie);
  line([at(0, 0.98), at(0.65, 0.3), at(0.7, -0.2)], 1.4, L.coat2);
  if (L.boss) { line([at(-0.7, 0.95), at(0.95, 0.1)], 6, '#f0ece0'); line([at(-0.75, 0.86), at(0.95, 0.01)], 3, '#d02838'); } // szarfa

  const hx = Math.round(neck[0] + Math.sin(p.lean) * 8 + 1), hy = Math.round(neck[1] + 5);
  if (L.weapon === 'gasnica') {
    c.imageSmoothingEnabled = false;
    c.drawImage(headImg, hx - 14, hy - 42);
  } else {
    const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(hx + x, hy + y, w, h); };
    const s = L.boss ? 3 : 0;
    r(-6, -8, 12, 10, '#a86040');
    c.fillStyle = L.skin; c.beginPath(); c.roundRect(hx - 11 - s, hy - 30 - s, 23 + s * 2, 28 + s, [10, 10, 7, 6]); c.fill();
    r(-10 - s, -14, 4, 11, '#b8704a'); r(-4, -5, 14, 3, '#b8704a');       // cień żuchwy
    r(-5, -20, 4, 7, '#b8704a'); r(-4, -19, 2, 4, L.skin);                 // ucho
    r(4, -19, 8, 3, '#4a2a1c'); r(5, -16, 3, 3, '#fff'); r(7, -16, 2, 3, '#111'); // brew, oko
    r(11 + s, -16, 3, 6, L.skin); r(11 + s, -11, 3, 1, '#b8704a');
    r(5, -7, 7, 2, '#5c1a18');
    if (L.hair) { r(-12, -31, 22, 7, L.hair); r(-12, -26, 7, 11, L.hair); r(8, -28, 4, 4, L.hair); }
    if (L.hat) { r(-10, -36, 19, 11, L.hat); r(-16, -27, 32, 4, L.hat); r(-10, -29, 19, 2, '#111'); r(9, -8, 6, 3, '#4a2a1c'); }
    if (L.glasses) { r(3, -18, 9, 7, '#111'); r(4, -17, 7, 5, '#a8d8f0'); r(7, -16, 2, 3, '#111'); r(-4, -17, 7, 1, '#111'); }
    if (L.wig) { // peruka z lokami
      r(-15, -36, 27, 9, '#e8e4d8'); r(-17, -30, 13, 28, '#e8e4d8');
      for (let y = -28; y < 0; y += 6) r(-17, y, 12, 2, '#a8a498');
      for (let x = -12; x < 10; x += 6) r(x, -35, 2, 7, '#b8b4a8');
      r(3, -10, 13, 3, '#e8e4d8'); r(12, -9, 5, 4, '#e8e4d8');
    }
  }

  const hand = arm(p.arm, -0.35, false);
  if (L.weapon) {
    c.save(); c.translate(...hand); c.rotate(-p.wpn);
    const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    if (L.weapon === 'gasnica') {
      r(-2, -3, 4, 6, '#2b2b30'); r(-5, -4, 10, 3, '#55555e');
      c.fillStyle = '#c8141c'; c.beginPath(); c.roundRect(-6, 3, 12, 27, 4); c.fill();
      r(2, 6, 2, 20, '#ff5a50'); r(-6, 12, 12, 8, '#f0ece0'); r(-4, 14, 7, 1, '#c8141c'); r(-4, 17, 5, 1, '#333');
      line([[4, -2], [9, 4], [8, 14]], 2, '#111');
    } else if (L.weapon === 'teczka') {
      r(-2, -1, 4, 5, '#2b2b30'); r(-10, 4, 20, 15, '#24489c'); r(-10, 4, 20, 2, '#5c84dc');
      for (const [x, y] of [[-1, 7], [4, 9], [4, 13], [-1, 15], [-6, 13], [-6, 9]]) r(x, y, 2, 2, '#ffd830');
    } else if (L.weapon === 'choragiewka') {
      line([[0, -5], [0, 32]], 3, '#c89c5c'); r(0, 15, 17, 14, L.coat2); r(0, 20, 17, 4, L.coat); r(13, 15, 4, 3, L.coat);
    } else if (L.weapon === 'lupa') {
      line([[0, -5], [0, 14]], 4, '#4a2c18'); c.fillStyle = '#d8b040'; c.beginPath(); c.arc(0, 22, 10, 0, 7); c.fill();
      c.fillStyle = '#b8e4f4'; c.beginPath(); c.arc(0, 22, 7, 0, 7); c.fill(); r(-4, 18, 3, 4, '#fff');
    } else if (L.weapon === 'wiatrak') {
      line([[0, -5], [0, 24]], 4, '#e8ecec');
      for (const a of [0.4, 2.5, 4.6]) line([[0, 24], [Math.sin(a) * 13, 24 + Math.cos(a) * 13]], 4, '#f8fafa');
      r(-2, 22, 4, 4, '#c83c3c');
    } else {
      line([[0, -12], [0, 28]], 5, '#6a3c1c'); line([[1, -10], [1, 26]], 1.5, '#a86c38');
      r(-4, 24, 8, 3, '#f2c230'); c.fillStyle = '#f2c230'; c.beginPath(); c.arc(0, 31, 5, 0, 7); c.fill();
    }
    c.restore();
    line([hand, hand], L.limb - 1, L.skin);
  }
  if (p.hose) {
    const [x, y] = nozzle;
    line([hand, [hand[0] + 12, hand[1] + 4], [x - 6, y + 9], [x, y]], 2.5, '#111');
    line([[x - 1, y], [x + 8, y]], 5, '#2b2b30'); line([nozzle, nozzle], L.limb - 1, L.skin);
  }
  if (p.blobs) {
    for (const [x, y, r] of [[-6, -27, 7], [4, -30, 6], [9, -20, 7], [3, -13, 6], [10, -8, 5], [-4, 2, 6], [6, 7, 7], [1, 18, 5]]) {
      c.fillStyle = '#c4d4e0'; c.beginPath(); c.arc(hx + x, hy + y + 1, r, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + x - 1, hy + y - 1, r - 1, 0, 7); c.fill();
    }
  }
}

// Twarda alfa i czarny obrys; white = wariant błysku po trafieniu.
function harden(cv, white) {
  const c = cv.getContext('2d'), w = cv.width, h = cv.height, im = c.getImageData(0, 0, w, h), d = im.data, solid = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) solid[i] = d[i * 4 + 3] > 127;
  for (let i = 0; i < w * h; i++) {
    const x = i % w;
    if (solid[i]) { d[i * 4 + 3] = 255; if (white) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255; }
    else {
      const edge = (x && solid[i - 1]) || (x < w - 1 && solid[i + 1]) || solid[i - w] || solid[i + w];
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 8; d[i * 4 + 3] = edge ? 255 : 0;
    }
  }
  c.putImageData(im, 0, 0);
  return cv;
}
function canvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }

const spriteCache = new Map();
function sprite(f) {
  const [name, pose] = poseOf(f), white = f.flash > 3, key = f.kind + f.variant + name + white;
  if (!spriteCache.has(key)) {
    const cv = canvas(SW, SH);
    drawBody(cv.getContext('2d', { willReadFrequently: true }), { ...LOOKS[f.kind], ...VARIANTS[f.kind]?.[f.variant] }, pose);
    spriteCache.set(key, harden(cv, white));
  }
  return spriteCache.get(key);
}

const textCache = new Map();
function text(c, s, x, y, col = '#fff', size = 10, align = 'left') {
  const key = s + col + size;
  if (!textCache.has(key)) {
    // shortcut: czyszczenie całego bufora po 300 napisach, wystarcza dopóki zmienia się tylko licznik punktów
    if (textCache.size > 300) textCache.clear();
    const font = `900 ${size}px Verdana, Geneva, sans-serif`, m = canvas(1, 1).getContext('2d');
    m.font = font;
    const cv = canvas(Math.ceil(m.measureText(s).width) + 4, Math.ceil(size * 1.5) + 2), t = cv.getContext('2d', { willReadFrequently: true });
    t.font = font; t.fillStyle = col; t.fillText(s, 2, Math.round(size * 1.15));
    textCache.set(key, harden(cv));
  }
  const cv = textCache.get(key);
  c.drawImage(cv, Math.round(x - (align === 'center' ? cv.width / 2 : align === 'right' ? cv.width : 0)), Math.round(y));
}

// Ulica: daleka warstwa (paralaksa) i bliska z chodnikiem.
function buildFar() {
  const cv = canvas(1400, 150), c = cv.getContext('2d');
  ['#3b3450', '#544058', '#75505c', '#99655c', '#b87f62'].forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * 30, 1400, 30); });
  for (let y = 28; y < 150; y += 30) for (let x = 0; x < 1400; x += 4) c.fillRect(x, y, 2, 2);
  for (let x = 0, i = 0; x < 1400; i++) {
    const w = 70 + (i * 37) % 60, h = 60 + (i * 53) % 50;
    c.fillStyle = '#3d3545'; c.fillRect(x, 150 - h, w, h);
    for (let wy = 156 - h; wy < 145; wy += 9) for (let wx = x + 5; wx < x + w - 5; wx += 8) {
      c.fillStyle = (wx * 7 + wy * 13) % 11 < 3 ? '#d8a850' : '#2c2735'; c.fillRect(wx, wy, 4, 5);
    }
    x += w + 12 + (i * 29) % 30;
  }
  // Pałac Kultury na horyzoncie
  for (const px of [330, 960]) for (const [w, h] of [[90, 48], [54, 74], [30, 112], [18, 122], [8, 130], [2, 148]]) {
    c.fillStyle = '#2e2838'; c.fillRect(px - w / 2, 150 - h, w, h);
    if (w > 8) { c.fillStyle = '#d8a850'; for (let y = 156 - h; y < 146; y += 9) for (let x = px - w / 2 + 4; x < px + w / 2 - 3; x += 9) if ((x * 5 + y) % 4 < 2) c.fillRect(x, y, 2, 4); }
  }
  return cv;
}

function buildNear() {
  const cv = canvas(LEVEL, H), c = cv.getContext('2d'), G = 172;
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const block = (x, w, wall, trim) => {
    r(x, 0, w, G, wall); r(x + w - 6, 0, 6, G, '#00000040');
    for (let y = 8; y < G - 40; y += 42) {
      r(x, y - 8, w, 2, '#00000038');
      for (let wx = x + 12, i = 0; wx < x + w - 34; wx += 42, i++) {
        const lit = (x + wx * 3 + y * 5) % 7 < 2;
        r(wx - 2, y - 2, 28, 26, '#d0ccc0'); r(wx, y, 24, 22, lit ? '#e8b850' : '#33384a');
        r(wx + 11, y, 2, 22, '#d0ccc0'); if (!lit) r(wx + 2, y + 2, 4, 9, '#59627a'); else r(wx + 14, y, 9, 20, '#f6dc98');
        if (i % 3 === 1) { r(wx - 8, y + 14, 40, 17, trim); r(wx - 8, y + 14, 40, 2, '#f0ece0'); for (let b = 0; b < 40; b += 5) r(wx - 8 + b, y + 17, 1, 14, '#00000050'); }
      }
      for (let vx = x + 42; vx < x + w; vx += 42) r(vx, y - 8, 1, 42, '#00000028');
    }
    r(x, G - 12, w, 12, '#4a4648');
  };
  const door = x => { r(x, G - 44, 34, 44, '#2a2628'); r(x + 3, G - 41, 13, 41, '#5a7078'); r(x + 18, G - 41, 13, 41, '#4a5e66'); r(x - 6, G - 50, 46, 6, '#8a8680'); };
  const stars = (x, y, rad, size) => { for (let i = 0; i < 12; i++) r(Math.round(x + Math.sin(i * Math.PI / 6) * rad), Math.round(y - Math.cos(i * Math.PI / 6) * rad), size, size, '#ffd830'); };
  const sign = (s, x, y, bg, col, size = 9) => { const w = s.length * size * 0.86 + 10; r(x - w / 2 - 1, y - 1, w + 2, size + 11, '#111'); r(x - w / 2, y, w, size + 9, bg); text(c, s, x, y + 1, col, size, 'center'); };
  block(0, 340, '#8d8579', '#5f7f6c'); door(150);
  sign('URZĄD DO SPRAW URZĘDÓW', 170, G - 72, '#a01828', '#fff', 9);
  text(c, 'PRZERWA 8-16', 215, G - 34, '#fff', 9);
  // szklane Biuro Dyrektyw
  r(420, 0, 420, G, '#28407c');
  for (let y = 4; y < G - 34; y += 22) for (let x = 424; x < 836; x += 26) { r(x, y, 23, 19, (x * 3 + y) % 5 ? '#4c74b4' : '#7ca4d4'); r(x + 2, y + 2, 5, 12, '#90b8e0'); }
  r(556, 28, 104, 88, '#1c3490'); stars(607, 71, 34, 5);
  r(420, G - 34, 420, 34, '#1c2848'); door(620);
  sign('BIURO DYREKTYW', 520, G - 28, '#1c3490', '#ffd830', 10);
  text(c, 'NORMA BANANA: 14 CM', 740, G - 30, '#ffd830', 8, 'center');
  // garaże na limuzyny
  for (let i = 0; i < 6; i++) { const x = 850 + i * 62; r(x, G - 64, 62, 64, '#6a6462'); r(x + 5, G - 54, 52, 54, '#34343c'); for (let y = G - 50; y < G; y += 6) r(x + 5, y, 52, 1, '#00000070'); r(x + 28, G - 26, 7, 3, '#c8c4bc'); r(x, G - 68, 62, 4, '#3c3838'); }
  sign('TYLKO LIMUZYNY SŁUŻBOWE', 1035, G - 88, '#f0ece0', '#ffd840', 9);
  block(1290, 380, '#7f8488', '#4c6488'); door(1450);
  sign('MINISTERSTWO ZAKAZÓW', 1467, G - 72, '#2c2c34', '#fff', 10);
  text(c, 'ZAKAZ ZAKAZYWANIA', 1510, G - 34, '#ff8070', 9);
  // gmach obrad: kolumny, schody, fryz
  r(1740, 24, 520, G - 24, '#b8ac94'); r(1730, 14, 540, 12, '#d8ccb0'); r(1740, 26, 520, 22, '#c8bca0'); r(1740, 48, 520, 3, '#786c5c');
  sign('IZBA WIECZNYCH OBRAD', 2100, 28, '#5e1c34', '#f2c230', 10);
  r(1740, 51, 520, G - 63, '#5c5048');
  for (let x = 1752; x < 2250; x += 46) { r(x + 26, 66, 14, 62, '#e8b850'); r(x + 32, 66, 2, 62, '#5c5048'); r(x, 51, 18, G - 63, '#e0d4b8'); r(x + 3, 54, 2, G - 66, '#f4ecd8'); r(x + 13, 54, 3, G - 66, '#a89c84'); r(x - 3, 51, 24, 5, '#f0e4c8'); r(x - 3, G - 17, 24, 5, '#f0e4c8'); }
  r(1735, G - 12, 530, 12, '#a49880'); r(1735, G - 12, 530, 2, '#d0c4a8'); r(1735, G - 6, 530, 1, '#7c705c');
  // kiosk
  r(345, G - 66, 72, 66, '#3c7048'); r(340, G - 72, 82, 9, '#e8dcc0'); r(352, G - 48, 58, 24, '#1c2430'); r(352, G - 24, 58, 3, '#d8d0c0');
  for (let i = 0; i < 6; i++) r(355 + i * 9, G - 44, 7, 10, ['#d84848', '#e8c848', '#58a0d8'][i % 3]);
  text(c, 'KIOSK', 381, G - 76, '#c02828', 9, 'center');
  // maszty
  for (const [x, eu] of [[1240, false], [1264, true]]) {
    r(x, G - 130, 2, 130, '#c8c4bc');
    if (eu) { r(x + 2, G - 128, 24, 16, '#1c3490'); stars(x + 13, G - 121, 5, 1); } else { r(x + 2, G - 128, 20, 7, '#f0ece0'); r(x + 2, G - 121, 20, 7, '#d02838'); }
  }
  // chodnik i jezdnia
  r(0, G, LEVEL, H - G, '#77726e'); r(0, G, LEVEL, 2, '#48444a');
  for (let y = G + 14, d = 14; y < 236; d += 5, y += d) r(0, y, LEVEL, 1, '#5a5558');
  c.strokeStyle = '#5a5558'; c.lineWidth = 1;
  for (let x = -60; x < LEVEL; x += 34) { c.beginPath(); c.moveTo(x + 40, G + 2); c.lineTo(x, 236); c.stroke(); }
  r(0, 236, LEVEL, 5, '#a8a29a'); r(0, 241, LEVEL, 3, '#3a363a'); r(0, 244, LEVEL, H, '#47434a');
  for (let i = 0; i < 1500; i++) r((i * 7919) % LEVEL, G + 3 + (i * 104729) % (H - G - 3), 2, 1, i % 2 ? '#00000030' : '#ffffff18');
  // maluchy przy krawężniku budynków
  const car = (x, col, dark) => {
    const y = G + 4;
    r(x + 4, y - 3, 84, 4, '#00000050'); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 1, y - 21); c.lineTo(x + 20, y - 25); c.lineTo(x + 32, y - 40); c.lineTo(x + 64, y - 40); c.lineTo(x + 78, y - 25); c.lineTo(x + 92, y - 20); c.lineTo(x + 92, y - 6); c.fill();
    c.fillStyle = '#1d2430'; c.beginPath(); c.moveTo(x + 25, y - 25); c.lineTo(x + 35, y - 37); c.lineTo(x + 47, y - 37); c.lineTo(x + 47, y - 25); c.fill();
    c.beginPath(); c.moveTo(x + 50, y - 25); c.lineTo(x + 50, y - 37); c.lineTo(x + 62, y - 37); c.lineTo(x + 72, y - 25); c.fill();
    r(x, y - 12, 92, 2, dark); r(x + 48, y - 25, 1, 17, dark); r(x - 2, y - 9, 96, 3, '#c8c4bc'); r(x + 88, y - 19, 4, 5, '#ffe8a0'); r(x, y - 19, 3, 5, '#d02020');
    for (const w of [x + 18, x + 74]) { c.fillStyle = '#141216'; c.beginPath(); c.arc(w, y - 5, 8, 0, 7); c.fill(); c.fillStyle = '#b8b4ac'; c.beginPath(); c.arc(w, y - 5, 3, 0, 7); c.fill(); }
  };
  car(985, '#5a1824', '#2c0a10'); car(1330, '#e0b838', '#94721c'); car(1840, '#4c8cb0', '#2c5870');
  return cv;
}
