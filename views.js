// Rysowanie platformówki i widoku 3D.
function drawSmall(f, x, y, face, scale) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(face * scale, scale);
  ctx.drawImage(sprite(f), -FX, -FY); ctx.restore();
}
const PLAT_SKY = [ // niebo, grunt, cień na poziom
  ['#322c46', '#77726e', '#5a5558'], ['#581820', '#74504c', '#543834'], ['#244c40', '#7c6848', '#5c4a30'], ['#4c2c5c', '#8c5448', '#683a34'],
  ['#402c20', '#6c7078', '#4c5058'], ['#3c1c28', '#68606c', '#48424c'], ['#5c90b8', '#5c7c9c', '#3c5878'], ['#2c4468', '#6c5468', '#4c384c'],
  ['#6c4c68', '#8c7458', '#685040'], ['#383048', '#787068', '#545048'], ['#6c1c14', '#6c4438', '#4c2c24'], ['#8c3c18', '#a89468', '#80704c'],
  ['#28485c', '#7c7c88', '#5c5c68'], ['#4c3054', '#94845c', '#6c6040'], ['#3c5434', '#84705c', '#605040'], ['#201c28', '#605c64', '#444048'],
];
const PLAT_SCENE = ['', 'muzeum', 'archiwum', '', 'archiwum', 'skarbiec', '', 'muzeum', 'wittenberga', 'wittenberga', '', 'bruksela', '', 'palac', '', 'lubianka'];
const SODOM_SIGNS = ['BANKIET DLA LOBBYSTÓW', 'WALIZKI: SZATNIA', 'ZŁOTY CIELEC: WEJŚCIE VIP', 'ŁAPÓWKI BEZ KOLEJKI'];

function drawBackdrop(scene, sky, cam) {
  const r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  r(-8, -8, W + 16, H + 16, sky);
  if (scene) { // wnętrze lub miasto z bijatyki, dociągnięte do góry
    const img = halls['plat ' + scene] ??= buildHall(scene, 1920), x = -(Math.round(cam * 0.4) % img.width);
    for (const ix of [x, x + img.width]) if (ix < W) { ctx.drawImage(img, 0, 0, img.width, 10, ix, -8, img.width, 54); ctx.drawImage(img, 0, 0, img.width, 172, ix, 44, img.width, 172); }
  } else loopImage(far, cam * 0.3, 72);
  r(-8, -8, W + 16, H + 16, sky + '70'); r(-8, scene ? 214 : 222, W + 16, 70, sky);
}
function drawTiles(pl, cam, soil, dark) {
  const r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const tiles = (fn) => { for (let cx = Math.floor(cam / TILE); cx <= Math.floor((cam + W) / TILE); cx++) for (let cy = 0; cy < ROWS; cy++) fn(pl.tiles[cy][cx], cx * TILE - cam, cy * TILE, cx, cy); };
  tiles((ch, x, y, cx, cy) => {
    if (ch === '#') {
      const top = pl.tiles[cy - 1]?.[cx] !== '#';
      r(x, y, TILE, TILE, soil); r(x, y, 1, TILE, dark); r(x, y + TILE - 1, TILE, 1, dark);
      if (top && pl.rule === 'lod') { r(x, y, TILE, 7, '#a8e0f4'); r(x, y, TILE, 2, '#fff'); r(x + (cx * 5) % 12, y + 3, 8, 1, '#fff'); }
      else if (top) { r(x, y, TILE, 5, '#c8c0b4'); r(x, y + 5, TILE, 2, '#26222c'); } else r(x + 6 + (cx * 7) % 9, y + 8, 5, 3, dark);
    }
    if (ch === 'c') { const k = pl.crumble[cx + ',' + cy] > 0 ? clock % 4 - 1 : 0; r(x + k, y, TILE, 12, '#201408'); r(x + k + 1, y + 1, TILE - 2, 9, '#c8a468'); r(x + k + 1, y + 1, TILE - 2, 1, '#f0d8a0'); r(x + k + 7, y + 3, 1, 6, '#7c5c30'); r(x + k + 15, y + 2, 1, 5, '#7c5c30'); }
    if (ch === '>' || ch === '<') {
      r(x, y, TILE, TILE, soil); r(x, y, TILE, 9, '#18181c'); r(x, y + 1, TILE, 6, '#484850');
      const d = ch === '>' ? 1 : -1, o = Math.floor(clock / 3) * d; for (let i = 0; i < 3; i++) { const sx = (((i * 8 + o) % 24) + 24) % 24; r(x + Math.min(sx, 21), y + 2, 3, 4, '#f2c230'); }
      r(x + 8, y + 10, 8, 8, '#18181c'); r(x + 10, y + 12, 4, 4, '#a8a8b0');
    }
    if (ch === '/') { r(x + 3, y, 18, TILE, '#111'); r(x + 4, y, 16, TILE, '#f4f0e8'); for (let i = 0; i < 4; i++) r(x + 4 + i * 4, y + (i * 6) % 24, 4, 11, '#d82838'); r(x + 1, y + 11, 22, 2, '#111'); }
    if (ch === '&') { r(x, y, TILE, TILE, '#241c1c'); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) r(x + 1 + j * 12, y + 1 + i * 12, 10, 10, (cy + i + j) % 2 ? '#9c6048' : '#84503c'); for (const [a, b, w, h] of [[11, 2, 2, 8], [8, 9, 4, 2], [7, 10, 2, 8], [12, 15, 6, 2]]) r(x + a, y + b, w, h, '#140c0c'); }
    if (ch === '%') { r(x, y, TILE, TILE, '#14181c'); r(x + 1, y + 1, 22, 22, '#5c7080'); r(x + 1, y + 1, 22, 2, '#8ca4b4'); for (const k of [3, 13]) { r(x + 3, y + k, 18, 8, '#465662'); r(x + 7, y + k + 2, 10, 2, '#ece8dc'); r(x + 10, y + k + 5, 4, 2, '#c8d0d8'); } }
    if (ch === '*') { r(x, y, TILE, TILE, '#2c5c84'); r(x + 1, y + 1, 22, 22, '#8cd0ec'); r(x + 1, y + 1, 22, 3, '#e8fcff'); r(x + 4, y + 7, 2, 9, '#e8fcff'); r(x + 14, y + 11, 6, 2, '#c0ecfc'); r(x + 10, y + 16, 2, 5, '#58a8d0'); }
    if (ch === '|') { r(x + 4, y, 16, TILE, '#181008'); for (const k of [5, 10, 15]) { r(x + k, y, 4, TILE, '#a87c20'); r(x + k, y, 1, TILE, '#f2d060'); } if (cy % 3 === 0) r(x + 2, y + 9, 20, 5, '#6c4c10'); if (cy === 7) { r(x + 5, y + 2, 14, 14, '#111'); r(x + 7, y + 4, 10, 10, '#f2c230'); r(x + 11, y + 7, 2, 4, '#111'); } }
    if (ch === 'B') { r(x, y, TILE, TILE, '#3c1810'); for (let i = 0; i < 3; i++) for (let j = -1; j < 2; j++) { const bx = x + j * 12 + (i % 2) * 6 + 1; const l = Math.max(x + 1, bx), w = Math.min(x + 23, bx + 10) - l; if (w > 0) { r(l, y + 1 + i * 8, w, 6, '#b85838'); r(l, y + 1 + i * 8, w, 1, '#e08860'); } } }
    if (ch === '?' || ch === 'U') {
      const on = ch === '?'; r(x, y, TILE, TILE, '#201408'); r(x + 1, y + 1, 22, 22, on ? '#e8a820' : '#786858'); r(x + 1, y + 1, 22, 2, on ? '#ffe080' : '#988878');
      for (const [a, b] of [[3, 4], [19, 4], [3, 19], [19, 19]]) r(x + a, y + b, 2, 2, '#201408');
      if (on) text(ctx, '§', x + 12, y + (clock % 60 < 30 ? 1 : 2), '#fff', 14, 'center');
    }
    if (ch === 'O') for (let i = 0; i < 4; i++) { const h = 14 + ((clock >> 2) * 7 + i * 5 + cx * 3) % 14; r(x + i * 6, y + TILE - h, 6, h + 1, '#a01c10'); r(x + i * 6 + 1, y + TILE - h * 0.8, 4, h * 0.8 + 1, '#e84818'); r(x + i * 6 + 2, y + TILE - h * 0.45, 2, h * 0.45, '#ffd060'); }
    if (ch === 'X') { r(x, y, TILE, TILE, '#26303c'); r(x + 1, y + 1, 22, 22, '#5c7488'); r(x + 1, y + 1, 22, 2, '#90a8bc'); for (const k of [7, 15]) for (let i = 0; i < 4; i++) { r(x + 5 + i, y + k + 3 - i, 2, 2, '#ffd840'); r(x + 17 - i, y + k + 3 - i, 2, 2, '#ffd840'); } }
    if (ch === 'R' || ch === 'N') { const on = tileAt(pl, cx, cy) === ch, [a, b] = ch === 'R' ? ['#d02838', '#ff8080'] : ['#2c60b8', '#88b8ff']; if (on) { r(x, y, TILE, TILE, '#180c14'); r(x + 1, y + 1, 22, 22, a); r(x + 1, y + 1, 22, 3, b); r(x + 8, y + 9, 8, 8, b); } else for (const [dx, dy, w, h] of [[1, 1, 7, 2], [16, 1, 7, 2], [1, 21, 7, 2], [16, 21, 7, 2], [1, 1, 2, 7], [21, 1, 2, 7], [1, 16, 2, 7], [21, 16, 2, 7]]) r(x + dx, y + dy, w, h, a); }
    if (ch === '=') { r(x, y, TILE, 8, '#201408'); r(x, y + 1, TILE, 5, '#a87444'); r(x, y + 1, TILE, 1, '#e0b078'); r(x + 11, y + 2, 1, 4, '#6c4020'); }
    if (ch === 'p') {
      const first = pl.tiles[cy][cx - 1] !== 'p', rim = pl.tiles[cy - 1][cx] !== 'p', e = first ? 0 : TILE;
      r(x, y, TILE, TILE, '#38984a'); r(x + (first ? 5 : 2), y, 4, TILE, first ? '#88d878' : '#58b848'); r(x + e - (first ? 0 : 2), y, 2, TILE, '#102814'); if (!first) r(x + 16, y, 5, TILE, '#206030');
      if (rim) { r(x - (first ? 3 : 0), y, TILE + 3, 10, '#102814'); r(x - (first ? 1 : 0), y + 2, TILE + 1, 6, '#58b848'); r(x - (first ? 1 : 0), y + 2, TILE + 1, 1, '#a8f090'); }
    }
    if (ch === '^') for (let i = 0; i < 3; i++) { r(x + 3 + i * 7, y + 10, 2, 14, '#e8e8f0'); r(x + 1 + i * 7, y + 19, 6, 5, ['#d02838', '#3c6ca8', '#e8a820'][i]); }
  });
}
function drawPlat() {
  const pl = g.plat, p = g.player, cam = Math.round(g.cam), look = g.castle ? roomOf(g).look : g.level, [sky, soil, dark] = PLAT_SKY[look];
  const r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  drawBackdrop(PLAT_SCENE[look], sky, cam);
  const things = front => { for (const o of pl.things) if (o.x > cam - 80 && o.x < cam + W + 80 && (o.kind !== 'roslina') === front) drawCritter(o, o.x - cam, o.y); };
  if (pl.rule === 'ogien') for (let i = 0; i < 12; i++) { // szyldy i złote cielce w tle
    const x = 260 + i * 620 - cam; if (x < -200 || x > W + 200) continue;
    sign(ctx, SODOM_SIGNS[i % 4], x, 64, '#3c0c28', '#ffd840', 8); r(x - 62, 82, 3, 134, '#2c1420'); r(x + 60, 82, 3, 134, '#2c1420');
    r(x - 26, 192, 52, 24, '#58404c'); r(x - 30, 188, 60, 5, '#7c5c6c'); r(x - 18, 158, 34, 15, '#e0a820'); r(x - 18, 158, 34, 3, '#fff0a0'); for (const lx of [-17, -9, 5, 12]) r(x + lx, 172, 4, 16, '#b88010'); r(x + 12, 148, 16, 13, '#f2c230'); r(x + 24, 154, 7, 6, '#e0a820'); r(x + 12, 142, 3, 7, '#fff0a0'); r(x + 23, 142, 3, 7, '#fff0a0'); r(x + 21, 151, 2, 2, '#111'); r(x - 22, 159, 3, 12, '#b88010');
  }
  things(false);
  drawTiles(pl, cam, soil, dark);
  things(true);
  if (pl.rule === 'lot' && !p.ground && p.hp > 0) for (let i = 0; i < 4; i++) { const k = (clock * 2 + i * 7) % 26; r(p.x - cam - p.face * 8 - 4 + (i % 2) * 5, p.y - 8 + k, 6 - k / 6, 6 - k / 6, i % 2 ? '#fff' : '#c4d4e0'); }
  if (!(p.safe > 0 && p.safe % 6 < 3) && p.hp > 0) {
    const attack = pl.swing > 4, pose = { ...p, ...(pl.salt && { flash: 6 }), state: attack ? 'attack' : p.state, combo: 0, t: attack ? (pl.swing > 15 ? 2 : 12) : p.t };
    if (p.h < 30) { ctx.save(); ctx.translate(Math.round(p.x - cam), Math.round(p.y) - 4); ctx.rotate(-p.face * 1.25); drawSmall({ ...pose, state: 'walk' }, 0, 14, p.face, 0.44); ctx.restore(); }
    else drawSmall(pose, p.x - cam, p.y, p.face, 0.5);
  }
  if (pl.rule === 'ogien' && !pl.arena) for (let x = -8, edge = pl.fire - cam; x < edge + 10; x += 8) { // ściana ognia
    const h = 150 + ((x * 7 + (clock >> 2) * 23) % 70) - Math.max(0, x - edge + 30) * 2;
    r(x, H - h, 9, h, '#a01c10'); r(x + 1, H - h * 0.82, 7, h, '#e84818'); r(x + 2, H - h * 0.6, 5, h, '#f8a020'); r(x + 3, H - h * 0.35, 3, h, '#fff0a0');
  }
  const felix = pl.arena && pl.things.find(o => o.kind === 'dzierzynski' && !o.variant);
  if ((pl.rule === 'mrok' && !pl.light) || felix) drawDark(pl, p, cam);
  if (felix && clock % 90 > 5) for (const d of [1, 6]) r(felix.x - cam + felix.face * d - 1, felix.y - 73, 2, 2, '#ff3028');
  if (pl.rule === 'lod') for (let i = 0; i < 40; i++) r(((i * 67 - cam * 0.6 + Math.sin((clock + i * 30) / 40) * 14) % W + W) % W, (i * 41 + clock * (0.5 + i % 3 * 0.3)) % H, 2, 2, '#ffffffb0');
  const key = pl.things.filter(o => o.kind === 'teza' && o.x < (nextGate(pl) ?? 0) * TILE).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  if (key && (key.x < cam || key.x > cam + W)) text(ctx, key.x < cam ? '< TEZA' : 'TEZA >', key.x < cam ? 8 : W - 8, 120, clock % 40 < 28 ? '#ffe8a0' : '#a87c10', 11, key.x < cam ? 'left' : 'right');
  if (pl.cut > 1) for (const x of [pl.arena - cam, pl.width - pl.cut - cam]) { r(x, 0, pl.cut, 216, '#f2c23030'); for (let i = 0; i < 9; i++) r(x ? x : pl.cut - 4, i * 24 + 4, 4, 14, '#111'); text(ctx, 'ZABÓR', x + pl.cut / 2, 110, '#ffd840', 9, 'center'); }
  if (pl.beam > 2 && p.variant) { const d = Math.sin(pl.beam / 18 * Math.PI) * 220, x = p.x - cam + p.face * d, y = p.y - 34, w = 4 + clock % 4 * 2; for (const k of [-1, 1]) { ctx.fillStyle = '#e02030'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + k * w, y - 6); ctx.lineTo(x + k * w, y + 6); ctx.fill(); } } // muszka
  else if (pl.beam > 2) {
    const x = Math.round(p.x - cam) + p.face * 5, y = Math.round(p.y) - 51, end = p.face > 0 ? W : 0, k = clock % 4 < 2 ? 2 : 0;
    for (const [h, col] of [[8 + k, '#ff101050'], [4, '#ff2828'], [2, '#fff4e0']]) r(Math.min(x, end), y - h / 2, Math.abs(end - x), h, col);
    r(x - 3, y - 3, 6, 6, '#ff5040');
  }
}

// Ciemność z dziurami: widać okolicę bohatera, szefa, bezpieczniki i pociski.
let darkCv = null;
function drawDark(pl, p, cam) {
  darkCv ||= canvas(W, H);
  const c = darkCv.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.fillStyle = '#04060cf4'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-out';
  const hole = (x, y, rad) => { const d = c.createRadialGradient(x, y, rad * 0.35, x, y, rad); d.addColorStop(0, '#000'); d.addColorStop(1, '#0000'); c.fillStyle = d; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
  hole(p.x - cam + p.face * 14, p.y - 30, 92 + Math.sin(clock / 9) * 2);
  for (const o of pl.things) { const rad = { bezpiecznik: 34, kula: 24, meta: 70, grochowka: 30, kielbasa: 30 }[o.kind] || (o.boss && (o.kind !== 'dzierzynski' || o.variant) ? 84 : 0); if (rad && Math.abs(o.x - cam - W / 2) < W) hole(o.x - cam, o.y - Math.min(o.h, 80) / 2, rad); }
  ctx.drawImage(darkCv, 0, 0);
  for (const o of pl.things) if (WALKERS.includes(o.kind) && o.x > cam - 20 && o.x < cam + W + 20) for (const d of [-3, 2]) { ctx.fillStyle = '#ff5040'; ctx.fillRect(Math.round(o.x - cam + d + Math.sign(o.vx) * 2), Math.round(o.y - o.h + 7), 2, 2); } // oczy w mroku
}

function drawCritter(o, x, y) {
  x = Math.round(x); y = Math.round(y);
  const r = (dx, dy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + dx, y + dy, w, h); };
  const look = (kind, more) => ({ ...fighter(kind, 0, 0), flash: o.flash || 0, t: o.t, ...more });
  if (WALKERS.includes(o.kind)) drawSmall(look(o.kind, { state: o.foamed ? 'foamed' : o.ground ? 'walk' : 'jump', walk: o.t, variant: o.variant || (o.kind === 'posel' && o.hp < o.maxHp ? 1 : 0) }), x, y, Math.sign(o.vx), 0.45);
  else if (o.kind === 'winda') { r(-30, -11, 60, 11, '#111'); r(-29, -10, 58, 4, '#f2c230'); r(-29, -6, 58, 4, '#a87c10'); for (let i = -26; i < 26; i += 12) r(i, -10, 5, 4, '#26242b'); r(-29, -24, 2, 13, '#888'); r(27, -24, 2, 13, '#888'); }
  else if (o.boss && !['zielony', 'fiskus'].includes(o.kind)) drawSmall(look(o.kind, { state: !o.ground ? 'jump' : Math.abs(o.vx) > 0.2 ? 'walk' : 'idle', walk: o.t * 2, variant: o.variant || 0, flash: o.flash > 24 ? 6 : 0 }), x, y, o.face || -1, 0.72);
  else if (o.kind === 'zielony') drawSmall(look('zielony', { flash: o.flash > 24 ? 6 : 0 }), x, y, o.face || -1, 0.72);
  else if (o.kind === 'ksef') { drawSmall(look('ksef', o.foamed ? { state: 'foamed' } : o.t % 130 > 80 && o.t % 130 < 100 ? { state: 'attack', t: 30 } : {}), x, y, o.face || -1, 0.5); text(ctx, 'KSeF', x, y - 56, '#ffe8a0', 8, 'center'); }
  else if (o.kind === 'fiskus') {
    drawSmall(look('fiskus'), x, y, o.face || -1, 0.7);
    if (o.flash % 6 < 3) ['PIT', 'CIT', 'VAT'].forEach((s, i) => text(ctx, s, x, y - 58 + i * 15, '#ffe8a0', 8, 'center'));
  } else if (o.kind === 'roslina') {
    if (o.h < 3) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x - 30, y - 60, 60, 60); ctx.clip(); ctx.translate(x, y + 40 - o.h); ctx.scale(0.42, 0.42);
    ctx.drawImage(sprite(look('zielony', { t: 0 })), -FX, -FY + 22); ctx.restore();
  } else if (o.kind === 'drzwi') drawSmall(look('drzwi'), x, y, 1, 0.62);
  else if (o.kind === 'bezpiecznik') { r(-13, -32, 26, 32, '#111'); r(-12, -31, 24, 30, '#a8b0b8'); r(-9, -28, 18, 14, '#26303c'); r(-2, -27, 4, 6, '#ffe040'); r(-4, -22, 4, 6, '#ffe040'); r(-6, -10, 12, 6, clock % 30 < 15 ? '#ff4030' : '#601810'); }
  else if (o.kind === 'przejscie') {
    const open = doorOpen(g, o); r(-16, -60, 32, 60, '#111'); r(-14, -58, 28, 58, '#a87444'); r(-11, -54, 22, 54, open ? '#1c1420' : '#6c4828'); if (!open) { r(0, -54, 1, 54, '#3c2414'); r(-6, -32, 12, 10, '#111'); r(-5, -31, 10, 8, '#f2c230'); r(-1, -29, 2, 4, '#111'); }
    text(ctx, o.dir < 0 ? '▲' : '▼', x, y - 76, open ? '#80e070' : '#a89858', 11, 'center'); if (open && Math.abs(g.player.x - g.cam - x) < 20) text(ctx, '[W]', x, y - 92, '#ffd840', 9, 'center');
  } else if (o.kind === 'hydrant') { r(-9, -32, 18, 32, '#111'); r(-7, -30, 14, 28, '#d02828'); r(-7, -30, 4, 28, '#ff6858'); r(-12, -24, 24, 8, '#111'); r(-11, -23, 22, 6, '#f2c230'); r(-5, -37, 10, 7, '#111'); r(-4, -36, 8, 5, '#f2c230'); text(ctx, 'ZAPIS', x, y - 52, clock % 60 < 40 ? '#fff' : '#ffd840', 8, 'center'); }
  else if (o.kind === 'serce') { const b = Math.sin(clock / 12) * 2; for (const [k, col] of [[2, '#111'], [0, '#e02838']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x - 5, y - 14 + b, 6 + k, 0, 7); ctx.arc(x + 5, y - 14 + b, 6 + k, 0, 7); ctx.moveTo(x - 11 - k, y - 11 + b); ctx.lineTo(x, y + 2 + k + b); ctx.lineTo(x + 11 + k, y - 11 + b); ctx.fill(); } r(-7, -17 + b, 3, 3, '#ffb0b0'); }
  else if (o.kind === 'moc') { const b = Math.round(Math.sin(clock / 14) * 3), a = clock / 20; for (let i = 0; i < 8; i++) r(Math.cos(a + i * 0.785) * 22 - 1, -20 + b + Math.sin(a + i * 0.785) * 22, 3, 3, i % 2 ? '#ffd840' : '#fff'); r(-13, -33 + b, 26, 26, '#111'); r(-11, -31 + b, 22, 22, '#8c1428'); text(ctx, { foam: 'P', slide: 'S', laser: 'K', climb: 'L', pound: 'U', air: '2' }[o.moc], x, y - 33 + b, '#ffd840', 15, 'center'); }
  else if (o.kind === 'sklep') {
    drawSmall({ ...fighter('hero', 0, 0), variant: 2, t: o.t }, x, y, g.player.x - g.cam < x ? -1 : 1, 0.5); r(-34, -22, 26, 22, '#111'); r(-32, -20, 22, 20, '#a87444'); r(-35, -25, 28, 5, '#f2c230');
    text(ctx, 'MĘDRZEC MICHALKIEWICZ', x, y - 96, '#ffd840', 9, 'center'); text(ctx, tr(PERK_TEXT[g.castle.bought % 3][0]) + ': ' + price(g) + ' $', x, y - 82, g.plat.coins >= price(g) ? '#80e070' : '#ff8070', 8, 'center'); text(ctx, '[W] - KUP', x, y - 70, '#fff', 8, 'center');
  }
  else if (o.kind === 'sopel') { const k = o.fall && o.fall < 20 ? clock % 4 - 1 : 0; if (!o.fall || o.fall < 20) r(-12, -27, 24, 5, '#d8f4fc'); for (let i = 0; i < 6; i++) r(-6 + i + k, -24 + i * 4, 12 - i * 2, 4, i % 2 ? '#8cd0ec' : '#c8f0fc'); r(-3 + k, -22, 2, 12, '#fff'); }
  else if (o.kind === 'teza') { const b = Math.round(Math.sin(clock / 12) * 2); r(-10, -23 + b, 20, 20, '#3c2810'); r(-9, -22 + b, 18, 18, '#f4e4b0'); for (let i = 0; i < 3; i++) r(-6, -19 + b + i * 4, 12, 1, '#806030'); r(-2, -24 + b, 4, 4, '#8c8894'); }
  else if (o.kind === 'moneta') { const w = Math.max(2, Math.round(Math.abs(Math.cos(clock / 12)) * 12)); r(-w / 2 - 1, -17, w + 2, 15, '#604008'); r(-w / 2, -16, w, 13, '#f2c230'); if (w > 7) r(-1, -13, 2, 7, '#a87c10'); }
  else if (o.kind === 'sprezyna') { const h = o.squash > 0 ? (o.squash--, 20) : 12; r(-12, -h - 3, 24, 5, '#111'); r(-11, -h - 2, 22, 3, '#d02838'); for (let i = 0; i < 3; i++) r(-8, -h + 3 + i * (h / 4), 16, 2, i % 2 ? '#888' : '#ccc'); r(-11, -3, 22, 3, '#444'); }
  else if (o.kind === 'meta') { const top = -o.h - 24; r(-2, top, 4, -top, '#111'); r(-1, top, 2, -top, '#e8e8f0'); const f = Math.round(Math.sin(clock / 12) * 2); r(2, top + 2, 36, 12, '#fff'); r(2, top + 14, 36 + f, 12, '#d02838'); r(-4, top - 5, 8, 7, '#f2c230'); }
  else if (o.kind === 'fala') for (let i = 0; i < 3; i++) r(-Math.sign(o.vx) * i * 5 - 3, -16 + i * 4, 6, 16 - i * 4, i % 2 ? '#a87c10' : '#f2c230');
  else drawThing({ ...o, x, y });
  if (o.foamed && !WALKERS.includes(o.kind) && o.kind !== 'ksef') for (const [a, b, s] of [[-12, -4, 9], [-3, -9, 11], [6, -3, 8]]) { r(a, b - o.h / 2, s, s, '#c4d4e0'); r(a + 1, b - o.h / 2, s - 2, s - 2, '#fff'); }
}

// Podpowiedź w zamku: czego wymaga blokada, kto to umie i gdzie tego szukać. sage: rada mędrca.
function drawTip({ k, sage }) {
  const owner = OWNER[k], lacks = k in MOCE && !g.castle.can[k], boss = lacks && CASTLE.find(r => r.moc === k);
  const a = k === 'final' ? 'MASZ WSZYSTKIE MOCE. WRACAJ NA SCHODY I DO GÓRY!' : k === '/' ? 'TAŚMĘ TNIE SZABLA KORWINA [J]' : k === '&' ? 'ŚCIANĘ ROZBIJA GAŚNICA BRAUNA [J]' : MOCE[k];
  const b = lacks ? tr(sage ? 'MĘDRZEC RADZI. CEL: ' : 'BRAK TEJ MOCY. SZUKAJ: ') + tr(boss.name) : owner !== undefined && owner !== g.player.variant ? tr('ZMIEŃ BOHATERA [E]: ') + ['BRAUN', 'KORWIN'][owner] : '';
  ctx.fillStyle = '#08060ce0'; ctx.fillRect(60, 226, W - 120, b ? 34 : 20); ctx.fillStyle = '#ffd840'; ctx.fillRect(60, 226, W - 120, 1);
  text(ctx, a, W / 2, 230, '#fff', 9, 'center'); if (b) text(ctx, b, W / 2, 244, '#ffd840', 9, 'center');
}
// Mapa zamku: odwiedzone komnaty, a obok nich zarysy tych, do których widać przejście.
function drawCastleMap(x0, y0, cw, ch, full) {
  const { seen, can } = g.castle, next = CASTLE.find(r => r.moc === nextPower(g)), r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  for (const o of CASTLE) {
    if (!seen[o.id]) { if (o === next && clock % 40 < 26) text(ctx, '!', x0 + (o.x + o.w / 2) * cw, y0 + o.y * ch, '#ff6050', full ? 14 : 7, 'center'); continue; } // cel na mapie
    const x = x0 + o.x * cw, y = y0 + o.y * ch, w = o.w * cw, here = o.id === g.castle.room, boss = o.put.find(([, , s]) => CRITTERS[s]?.boss), won = boss && g.castle.taken[o.id + ',' + boss[0] + ',' + boss[1]];
    r(x, y, w - 1, ch - 1, '#111'); r(x + 1, y + 1, w - 3, ch - 3, here ? (clock % 40 < 26 ? '#ffd840' : '#a87c10') : boss ? (won ? '#4c6c4c' : '#8c2030') : '#4c5c7c');
    if (o.out.includes('L')) r(x - 1, y + ch / 2 - 1, 2, 2, '#fff'); if (o.out.includes('P')) r(x + w - 2, y + ch / 2 - 1, 2, 2, '#fff');
    if (!full) continue;
    for (const [px, , s] of o.put) { const at = x + (px / 20) * cw; if (['+', '-', '_', '!'].includes(s)) text(ctx, s === '+' || s === '!' ? '▲' : '▼', at, y + ch - 14, '#fff', 7, 'center'); if (s === 'S') r(at - 2, y + 4, 4, 7, '#ff5040'); if (s === 'Q') text(ctx, '$', at, y + 2, '#ffd840', 10, 'center'); if (s.includes('H') && !g.castle.taken[o.id + ',' + (px + s.indexOf('H')) + ',' + o.put.find(q => q[2] === s)[1]]) r(at - 2, y + 4, 4, 4, '#ff80a0'); }
  }
  if (full) Object.keys(MOCE).forEach((k, i) => text(ctx, can[k] ? MOCE[k] : '???', i % 2 ? 250 : 20, 214 + (i >> 1) * 14, can[k] ? '#80e070' : '#6c6878', 8));
}

// --- 3D ---
const COLS = 2, FOV = 0.66, SPAN = 140; // szerokość paska ekranu, płaszczyzna rzutu, piksele postaci na jedno pole
// barwa piętra: nakładka na ściany i kolor mroku
const FLOOR_TINT = [[null, '10,8,16'], ['#a0283840', '26,6,10'], ['#28a04848', '4,22,10'], ['#5038a048', '12,8,34'], ['#c0181850', '34,4,6'], ['#70481840', '24,14,6'], ['#48484840', '12,12,16']];
function wallTexture(kind) {
  const cv = canvas(64, 64), c = cv.getContext('2d', { willReadFrequently: true }), r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  if (kind === '#') {
    r(0, 0, 64, 64, '#4c3420'); for (const y of [3, 23, 43]) { for (let x = 2; x < 60; x += 6) { const col = ['#a83838', '#3c6ca8', '#c8a040', '#4c8850', '#8c8c94'][(x * 3 + y) % 5]; r(x, y, 5, 17, col); r(x, y, 1, 17, '#ffffff40'); r(x + 1, y + 4, 3, 4, '#f0ece0'); } r(0, y + 17, 64, 3, '#7c5838'); }
  } else {
    r(0, 0, 64, 64, '#8ca080'); r(0, 46, 64, 18, '#5c7454'); r(0, 45, 64, 2, '#3c4c38'); r(0, 0, 64, 3, '#5c7454');
    if (kind === 'W') { r(10, 8, 44, 34, '#3c2c1c'); r(13, 11, 38, 28, '#1c3428'); for (let y = 11; y < 39; y += 4) r(13, y, 38, 3, '#98a890'); r(8, 40, 48, 4, '#a87848'); }
    if (kind === 'P') { r(16, 6, 32, 36, '#f0ece0'); r(18, 8, 28, 9, '#c02838'); for (let i = 0; i < 5; i++) r(20, 21 + i * 4, 24 - (i * 7) % 9, 2, '#888'); }
    if (kind === 'X') { r(6, 2, 52, 62, '#3c2418'); r(9, 5, 22, 59, '#8c5430'); r(33, 5, 22, 59, '#8c5430'); r(12, 10, 16, 20, '#6c3c20'); r(36, 10, 16, 20, '#6c3c20'); r(27, 34, 4, 6, '#f2c230'); r(33, 34, 4, 6, '#f2c230'); r(22, 44, 20, 14, '#c01820'); r(26, 48, 12, 6, '#fff'); }
  }
  if (FLOOR_TINT[g.level][0]) r(0, 0, 64, 64, FLOOR_TINT[g.level][0]);
  return cv;
}
const wallTextures = {};
const pickArt = {
  o: r => { r(-17, -48, 34, 48, '#111'); r(-15, -46, 30, 44, '#c8141c'); r(-15, -46, 7, 44, '#ff5a50'); r(8, -46, 7, 44, '#8c0c14'); r(-16, -36, 32, 4, '#55555e'); r(-16, -12, 32, 4, '#55555e'); r(-9, -31, 18, 17, '#f2c230'); r(-2, -29, 4, 8, '#111'); r(-2, -19, 4, 3, '#111'); },
  puff: r => { for (const [x, y, s] of [[-34, -70, 40], [0, -84, 38], [-20, -44, 52], [14, -50, 30], [-46, -40, 30]]) { r(x, y, s, s, '#c4d4e0'); r(x + 3, y + 3, s - 8, s - 8, '#fff'); } }, s: o => { const r = o; r(-9, -40, 18, 8, '#111'); r(-7, -58, 14, 20, '#111'); r(-5, -56, 10, 18, '#a86838'); r(-14, -33, 28, 14, '#111'); r(-12, -31, 24, 8, '#a86838'); r(-12, -24, 24, 4, '#c01820'); },
  h: r => { r(-20, -26, 40, 16, '#111'); r(-18, -24, 36, 12, '#b04428'); r(-15, -22, 30, 3, '#e88858'); },
  g: r => { r(-20, -30, 40, 8, '#111'); r(-17, -22, 34, 9, '#111'); r(-10, -14, 20, 5, '#111'); r(-18, -28, 36, 6, '#d81c24'); r(-15, -22, 30, 7, '#d81c24'); r(-8, -15, 16, 4, '#a01018'); r(-15, -28, 30, 4, '#88a838'); for (const i of [-9, 0, 9]) r(i, -42, 3, 9, '#ffffffc0'); },
  b: r => { r(-10, -40, 20, 32, '#111'); r(-8, -38, 16, 28, '#ff3030'); r(-4, -44, 8, 6, '#ccc'); r(-2, -32, 4, 16, '#fff'); } };
const pickCache = {};
function pickSprite(kind) {
  return pickCache[kind] ??= (() => { const cv = canvas(SW, SH), c = cv.getContext('2d'); pickArt[kind]((x, y, w, h, col) => { c.fillStyle = col; c.fillRect(FX + x, FY + y, w, h); }); return cv; })();
}
const shotSprite = (() => { let cv; return () => cv ??= (() => { const s = canvas(SW, SH), c = s.getContext('2d'); for (const [rad, col] of [[13, '#50101c'], [10, '#ff4858'], [4, '#fff']]) { c.fillStyle = col; c.beginPath(); c.arc(FX, FY - 62, rad, 0, 7); c.fill(); } return s; })(); })();

function drawMaze() {
  const m = g.maze, dx = Math.cos(m.a), dy = Math.sin(m.a), mid = H / 2 + Math.round(Math.sin(m.bob) * 2), depth = [];
  for (let i = 0; i < 9; i++) { const k = i / 9; ctx.fillStyle = `rgb(${70 - k * 48},${76 - k * 52},${72 - k * 46})`; ctx.fillRect(0, mid - 140 + i * 15.5, W, 17); ctx.fillStyle = `rgb(${26 + k * 74},${20 + k * 62},${22 + k * 50})`; ctx.fillRect(0, mid + i * 15.5, W, 17); }
  for (let x = 0; x < W; x += COLS) {
    const cam = (x + COLS / 2) / W * 2 - 1, hit = castRay(m, m.x, m.y, dx - dy * FOV * cam, dy + dx * FOV * cam), h = H * 0.95 / Math.max(0.08, hit.dist), y = mid - h / 2;
    depth.push(hit.dist);
    ctx.drawImage(wallTextures[g.level + hit.ch] ??= wallTexture(hit.ch), Math.min(63, Math.floor(hit.u * 64)), 0, 1, 64, x, y, COLS, h);
    const dim = Math.min(0.8, hit.dist * 0.075 + (hit.side ? 0.14 : 0));
    ctx.fillStyle = `rgba(${FLOOR_TINT[g.level][1]},${dim})`; ctx.fillRect(x, y, COLS, h + 1);
  }
  const all = [...m.foes.filter(f => f.state !== 'ghost' && (f.hp > 0 || f.t < 40)).map(f => ({ o: f, cv: sprite(f), size: KINDS[f.kind].boss ? 1.15 : 1 })), ...[...m.picks, ...m.barrels, ...m.puffs].map(o => ({ o, cv: pickSprite(o.kind), size: o.kind === 'puff' ? 1 + o.t / 14 : 1 })), ...m.shots.map(o => ({ o, cv: shotSprite(), size: 1 }))]
    .map(s => ({ ...s, ...inView(m, s.o) })).filter(s => s.d > 0.25).sort((a, b) => b.d - a.d);
  for (const { o, cv, size, d, s } of all) {
    const unit = H * 0.95 / d, k = unit / SPAN * size, cx = W / 2 * (1 + s / (d * FOV)), floor = mid + unit / 2, left = cx - FX * k, sink = o.hp === 0 ? Math.min(1, o.t / 30) : 0;
    const top = floor - FY * k * (1 - sink), tall = SH * k * (1 - sink);
    if (tall < 1) continue;
    for (let x = Math.max(0, Math.floor(left / COLS) * COLS); x < Math.min(W, left + SW * k); x += COLS) {
      const sx = (x - left) / k;
      if (sx >= 0 && sx < SW - 1 && d < depth[x / COLS]) ctx.drawImage(cv, Math.floor(sx), 0, Math.max(1, COLS / k), SH, x, top, COLS, tall);
    }
    if (o.maxHp && o.hp > 0 && o.hp < o.maxHp && d < depth[clamp(Math.round(cx / COLS), 0, W / COLS - 1)]) { ctx.fillStyle = '#111'; ctx.fillRect(cx - 16, floor - 128 * k, 32, 4); ctx.fillStyle = '#e03030'; ctx.fillRect(cx - 15, floor - 128 * k + 1, 30 * o.hp / o.maxHp, 2); }
  }
  drawMazeHands(m);
  if (clock % 15 === 0 || !m.guide) m.guide = mazeGuide(m);
  if (m.guide) { // strzałka do celu
    const v = inView(m, m.guide); ctx.save(); ctx.translate(W / 2, 74); ctx.rotate(Math.atan2(v.s, v.d));
    for (const [k, col] of [[1.3, '#111'], [1, m.stamps === STAMPS ? '#ff5040' : '#ffd840']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -10 * k); ctx.lineTo(8 * k, 7 * k); ctx.lineTo(0, 3 * k); ctx.lineTo(-8 * k, 7 * k); ctx.fill(); }
    ctx.restore();
  }
  if (suitShown()) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(W / 2, 0, W * 0.62, 12, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#a01018'; ctx.beginPath(); ctx.ellipse(W / 2, -2, W * 0.62, 10, 0, 0, 7); ctx.fill(); } // rondo hełmu
  if (g.player.flash > 0) { ctx.fillStyle = '#ff101050'; ctx.fillRect(0, 0, W, H); }
}

function drawMazeHands(m) {
  const bx = Math.round(Math.cos(m.bob / 2) * 5), by = Math.round(Math.abs(Math.sin(m.bob / 2)) * 5);
  if (m.beam > 2) { // laser spod opaski: z lewej strony pola widzenia do celownika
    for (const [w, col] of [[14, '#ff101050'], [7, '#ff2828'], [3, '#fff4e0']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(150, H + 10); ctx.lineTo(W / 2, H / 2); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.fillRect(W / 2 - 4, H / 2 - 4, 8, 8);
  }
  if (m.foaming) for (let i = 0; i < 46; i++) {
    const k = ((i * 37 + clock * 5) % 100) / 100, x = 326 - k * 86 + Math.sin(i * 9) * (4 + k * 42), y = 196 - k * 56 + Math.cos(i * 7) * (4 + k * 26), s = 11 - k * 6;
    ctx.fillStyle = i % 3 ? '#fff' : '#c4d4e0'; ctx.fillRect(Math.round(x), Math.round(y), s, s);
  }
  const sw = m.swing > 0 ? Math.sin((24 - m.swing) / 24 * Math.PI) : 0;
  ctx.save(); ctx.translate(352 + bx - sw * 120, 236 + by - sw * 44); ctx.rotate(-0.25 - sw * 1.1);
  const r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  r(-27, -24, 54, 110, '#111'); r(-24, -21, 48, 106, '#c8141c'); r(10, -18, 7, 100, '#ff5a50'); r(-24, -21, 8, 106, '#8c0c14');
  r(-24, 14, 48, 32, '#f0ece0'); r(-16, 20, 30, 4, '#c8141c'); r(-16, 28, 24, 3, '#333'); r(-16, 35, 27, 3, '#333');
  r(-12, -38, 24, 18, '#111'); r(-9, -36, 18, 15, '#55555e'); r(-30, -47, 46, 11, '#111'); r(-28, -45, 42, 7, '#2b2b30'); r(-38, -42, 14, 8, '#111');
  r(-15, -34, 36, 19, '#111'); r(-13, -32, 32, 15, '#e08a58'); for (let i = 0; i < 3; i++) r(-5 + i * 8, -32, 1, 15, '#a86040'); r(19, -36, 40, 24, '#111'); r(21, -34, 40, 20, suitShown() ? '#c88c1c' : '#26242b'); r(19, -34, 5, 20, '#eceaf2'); if (suitShown()) r(32, -34, 6, 20, '#e8f060');
  ctx.restore();
  ctx.fillStyle = '#ffffff90'; ctx.fillRect(W / 2 - 5, H / 2, 3, 1); ctx.fillRect(W / 2 + 3, H / 2, 3, 1); ctx.fillRect(W / 2, H / 2 - 5, 1, 3); ctx.fillRect(W / 2, H / 2 + 3, 1, 3);
}

function drawMazeMap() {
  const m = g.maze, k = 3, cols = m.map[0].length, ox = W - cols * k - 8, oy = 40;
  ctx.fillStyle = '#080808c0'; ctx.fillRect(ox - 2, oy - 2, cols * k + 4, m.map.length * k + 4);
  m.map.forEach((row, y) => row.forEach((ch, x) => { if (ch !== '.') { ctx.fillStyle = ch === 'X' ? '#e03030' : '#8c8a94'; ctx.fillRect(ox + x * k, oy + y * k, k, k); } }));
  for (const o of m.picks) if (o.kind !== 's' || clock % 30 < 20) { ctx.fillStyle = { s: '#ffd840', h: '#e88858', b: '#ff5050', g: '#90e040' }[o.kind]; ctx.fillRect(ox + o.mx * k - 1, oy + o.my * k - 1, 3, 3); }
  ctx.fillStyle = '#50ff70'; ctx.fillRect(ox + m.x * k - 1, oy + m.y * k - 1, 3, 3); ctx.fillRect(ox + (m.x + Math.cos(m.a) * 1.4) * k, oy + (m.y + Math.sin(m.a) * 1.4) * k, 1, 1);
  text(ctx, levelText() + tr('PIECZĄTKI ') + m.stamps + '/' + STAMPS, W - 8, 24, m.stamps === STAMPS ? '#80e070' : '#fff', 8, 'right');
}

// --- zbijanie podatków i kolejka ---
const BRICK_COL = { p: ['#c83040', '#f07880'], c: ['#d07820', '#f8b860'], v: ['#3468b8', '#78a8f0'], z: ['#388048', '#78c888'], e: ['#686474', '#a8a4b8'], x: ['#e85818', '#ffd840'], r: ['#18181c', '#78787f'] };
function drawBricks() {
  const m = g.bricks, p = g.player, half = paddleWidth(m) / 2, x = Math.round(p.x), r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  ctx.drawImage(sceneOf(STAGES[5]), 0, 0); shade(0.55);
  for (const b of m.bricks) {
    if (b.boss) { ctx.globalAlpha = solidBrick(b) ? 1 : 0.3; drawSmall({ ...fighter(b.kind, 0, 0), variant: b.variant, flash: b.flash > 10 ? 6 : 0 }, b.x, b.y + b.h / 2, p.x < b.x ? -1 : 1, 0.5); ctx.globalAlpha = 1; continue; }
    const [base, light] = BRICK_COL[b.kind], l = b.x - b.w / 2, t = b.y - b.h / 2;
    r(l, t, b.w, b.h, '#100c14'); r(l + 1, t + 1, b.w - 2, b.h - 2, b.flash ? '#fff' : base); r(l + 1, t + 1, b.w - 2, 1, light);
    if (b.hp > 1) { r(l + 3, t + 3, 3, 7, light); r(l + b.w - 6, t + 3, 3, 7, light); }
    text(ctx, brickName(b.kind, g.level), b.x, t, '#fff', 8, 'center');
  }
  if (m.beam > 2) for (const [w, col] of [[12, '#ff101050'], [6, '#ff2828'], [2, '#fff4e0']]) r(m.beamX - w / 2, 56, w, PADDLE_Y - 56, col);
  if (!(p.flash % 4 > 1)) drawSmall({ ...p, flash: 0 }, x, H - 2, p.face, 0.5);
  r(x - half, PADDLE_Y, half * 2, 10, '#111'); r(x - half + 1, PADDLE_Y + 1, half * 2 - 14, 8, '#c8141c'); r(x - half + 1, PADDLE_Y + 2, half * 2 - 14, 2, '#ff5a50');
  r(x - 12, PADDLE_Y + 1, 22, 8, '#f0ece0'); r(x - 9, PADDLE_Y + 4, 16, 2, '#c8141c'); r(x + half - 12, PADDLE_Y + 2, 11, 6, '#55555e');
  for (const d of m.drops) {
    if (d.kind === 'grochowka') drawSoup(Math.round(d.x), Math.round(d.y) + 8);
    else if (d.kind === 'kielbasa') { r(d.x - 11, d.y - 5, 22, 10, '#111'); r(d.x - 10, d.y - 4, 20, 8, '#b04428'); r(d.x - 8, d.y - 3, 16, 2, '#e88858'); }
    else if (d.kind === 'wezwanie') { r(d.x - 8, d.y - 10, 16, 20, '#111'); r(d.x - 7, d.y - 9, 14, 18, '#f0ece0'); r(d.x - 5, d.y - 7, 10, 4, '#d02838'); r(d.x - 5, d.y, 10, 1, '#888'); r(d.x - 5, d.y + 3, 7, 1, '#888'); }
    else { r(d.x - 11, d.y - 7, 22, 14, '#111'); r(d.x - 10, d.y - 6, 20, 12, d.kind === 'szeroka' ? '#c8141c' : '#e8a820'); text(ctx, d.kind === 'szeroka' ? '<>' : '+1', d.x, d.y - 7, '#fff', 8, 'center'); }
  }
  for (const o of m.jets) { r(o.x - 3, o.y - 5, 6, 10, '#c4d4e0'); r(o.x - 2, o.y - 6, 4, 9, '#fff'); }
  const coin = (x, y) => { ctx.fillStyle = '#201408'; ctx.beginPath(); ctx.arc(x, y, BALL_R + 1, 0, 7); ctx.fill(); ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(x, y, BALL_R, 0, 7); ctx.fill(); r(x - 1, y - 3, 2, 6, '#8c6410'); r(x - 3, y - 3, 2, 2, '#fff0a0'); };
  for (const o of m.balls) if (o.fire) for (let i = 4; i > 0; i--) { const s = 3 / Math.hypot(o.vx, o.vy); ctx.fillStyle = ['#ffe080', '#ffb030', '#f06020', '#a02010'][i - 1]; ctx.beginPath(); ctx.arc(o.x - o.vx * s * i * 1.6, o.y - o.vy * s * i * 1.6, BALL_R + 2 - i, 0, 7); ctx.fill(); }
  for (const o of m.balls) coin(Math.round(o.x), Math.round(o.y));
  if (!m.balls.length) coin(x, PADDLE_Y - BALL_R - 1);
}

function drawQueue() {
  const q = g.queue, C = 20, Y = 62, r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const [wall, tileA, tileB] = [['#3c4c44', '#a8a48c', '#98947c'], ['#3c4458', '#a0a8b4', '#9098a8'], ['#54443c', '#b4a088', '#a49078'], ['#4c3040', '#a8949c', '#98848c'], ['#2c2c44', '#8884a8', '#787498'], ['#5c1c20', '#b09880', '#a08870'], ['#48101c', '#a47c74', '#946c64']][g.level];
  r(-8, -8, W + 16, H + 16, wall);
  for (let y = 0; y < QH; y++) for (let x = 0; x < QW; x++) r(x * C, Y + y * C, C, C, (x + y) % 2 ? tileA : tileB);
  r(0, Y - 4, W, 4, '#5c3c20'); r(0, Y + QH * C, W, 8, '#5c3c20');
  for (const b of q.walls) { const x = b.x * C, y = Y + b.y * C; r(x, y, C, C, '#201408'); r(x + 1, y, 18, 15, '#8c6038'); r(x + 1, y, 18, 3, '#c09058'); r(x + 1, y + 15, 18, 4, '#5c3c20'); }
  for (const b of q.gates) { const x = b.x * C + 10, y = Y + b.y * C + 10, i = q.gates.indexOf(b) >> 1, a = clock / 20; ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.fillStyle = ['#2c70c8', '#c87020'][i]; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; for (const k of [0, Math.PI / 2]) { ctx.beginPath(); ctx.moveTo(x - Math.cos(a + k) * 8, y - Math.sin(a + k) * 8); ctx.lineTo(x + Math.cos(a + k) * 8, y + Math.sin(a + k) * 8); ctx.stroke(); } }
  for (const b of q.boxes) { const x = b.x * C, y = Y + b.y * C; r(x + 1, y + 1, 18, 18, '#201408'); ['#a83838', '#3c6ca8', '#c8a040', '#4c8850'].forEach((col, i) => { r(x + 2 + i * 4, y + 2, 4, 16, col); r(x + 3 + i * 4, y + 5, 2, 3, '#f0ece0'); }); }
  if (q.desk) {
    const x = q.desk.x * C, y = Y + q.desk.y * C, soon = q.deskT < 180 && clock % 20 < 10;
    r(x - 3, y - 3, 26, 26, '#fff' + (clock % 40 < 20 ? '80' : '30')); r(x, y, 20, 20, '#102814'); r(x + 1, y + 1, 18, 18, soon ? '#c02838' : '#38984a'); r(x + 4, y + 4, 12, 7, '#f8e8b0'); r(x + 2, y + 13, 16, 3, '#a87848');
  }
  if (q.vip && (q.vip > 120 || clock % 16 < 8)) { const o = q.body[0]; ctx.strokeStyle = '#ffd840'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(o.x * C + 10, Y + o.y * C + 8, 17, 0, 7); ctx.stroke(); }
  if (q.ticket.soup) drawSoup(q.ticket.x * C + 10, Y + q.ticket.y * C + 18);
  else { const x = q.ticket.x * C, y = Y + q.ticket.y * C + (clock % 40 < 20 ? 0 : 1); r(x + 3, y + 2, 14, 16, '#111'); r(x + 4, y + 3, 12, 14, q.ticket.vip ? '#ffd840' : '#fff'); r(x + 6, y + 5, 8, 3, '#d02838'); r(x + 6, y + 11, 8, 2, '#333'); }
  for (let i = q.body.length - 1; i > 0; i--) {
    const x = q.body[i].x * C, y = Y + q.body[i].y * C - 3 - (Math.floor(clock / 8) + i) % 2;
    r(x + 3, y + 1, 14, 20, '#111'); r(x + 4, y + 12, 12, 8, ['#3c6ca8', '#8c4870', '#4c8850', '#b07030'][i % 4]); r(x + 5, y + 4, 10, 8, '#e0a078'); r(x + 4, y + 2, 12, 4, ['#3c2414', '#b0a8a0', '#c89040'][i % 3]); r(x + 7, y + 7, 2, 2, '#111'); r(x + 11, y + 7, 2, 2, '#111');
  }
  const [cloth, trim] = [['#1c2c54', '#f2c230'], ['#1c2c54', '#f2c230'], ['#2c7c78', '#fff'], ['#70281c', '#ff5048']][g.level >> 1];
  for (const o of q.guards) { // ochroniarz, kontroler, towarzysz kolejkowy
    const x = o.x * C, y = Y + o.y * C - 4 - Math.floor(clock / 10) % 2;
    r(x + 2, y, 16, 23, '#111'); r(x + 3, y + 12, 14, 10, cloth); r(x + 5, y + 5, 10, 8, '#d89870'); r(x + 2, y + 1, 16, 5, cloth); r(x + 8, y + 2, 4, 2, trim); r(x + 5 + (o.d > 0 ? 2 : 0), y + 7, 7, 2, '#111'); r(x + 12, y + 14, 3, 3, '#f2c230');
  }
  const h = q.body[0], hx = h.x * C + 10, hy = Y + h.y * C + 10;
  if (q.beam > 2) { // laser do pierwszego stosu segregatorów albo do ściany
    const ex = q.beamTo.x * C + 10, ey = Y + q.beamTo.y * C + 10;
    for (const [w, col] of [[10, '#ff101050'], [5, '#ff2828'], [2, '#fff4e0']]) r(Math.min(hx, ex) - w / 2, Math.min(hy, ey) - w / 2, Math.abs(ex - hx) + w, Math.abs(ey - hy) + w, col);
  }
  if (!(g.player.flash % 4 > 1)) { r(hx - 11, hy - 15, 22, 27, '#111'); ctx.drawImage(headImg, hx - 10, hy - 14, 20, 25); if (suitShown()) { ctx.save(); ctx.translate(hx - 10, hy - 14); ctx.scale(20 / 34, 25 / 42); drawHelmet(ctx, 0, 0); ctx.restore(); } }
}

// --- menu: kafelki z kadrem z każdej gry ---
const MENU = GAMES.filter(o => !o.hidden);
const TILES = MENU.map((_, i) => ({ x: 158 + (i % 2) * 160, y: 36 + (i >> 1) * 27, w: 156, h: 25 }));
const levelText = () => g.levels > 1 || g.level ? tr('POZIOM ') + (g.level + 1) + '/' + GAMES[gameSel].levels.length + '   ' : '';
const TRUD_BOX = { x: 6, y: 226, w: 142, h: 18 };
const STAGE_BOX = i => { const gap = Math.min(24, 214 / GAMES[gameSel].levels.length); return { x: Math.round(262 + i * gap), y: 227, w: Math.round(gap) - 3, h: 16 }; };
function drawStar(x, y, rad, on) {
  for (const [k, col] of [[rad + 2, '#111'], [rad, on ? '#ffd830' : '#4c4854']]) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, l = i % 2 ? k * 0.45 : k; ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } ctx.fill(); }
}
const clockText = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const inBox = (b, x, y) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;
let thumbs = [];
// Kadr to prawdziwa klatka gry: stan po chwili rozgrywki, wycinek zmniejszony trzykrotnie.
function makeThumbs() {
  const was = [g, mode, hintT], idle = { x: 0, y: 0 };
  const shots = [
    [0, 30, 90, 110, g => { g.player.x = 190; g.foes = [Object.assign(fighter('eurokrata', 250, 222), { face: -1 })]; }],
    [7, 1, 60, 130, g => { g.player.x = 130; }],
    [8, 1, 130, 75, g => { Object.assign(g.maze, { x: 11.5, y: 23.5, a: -Math.PI / 2 }); }],
    [9, 90, 130, 60], [10, 1, 20, 90, g => { g.queue.body = [9, 8, 7, 6, 5, 4].map(x => ({ x, y: 5 })); g.queue.ticket = { x: 11, y: 5 }; g.queue.desk = { x: 8, y: 3 }; g.queue.deskT = 500; }],
    [6, 1, 120, 120, g => { g.player.x = 230; g.foes = ['posel', 'lad'].map((k, i) => Object.assign(fighter(k, [170, 300][i], 222), { face: i ? -1 : 1 })); }],
    [1, 200, 30, 130], [4, 260, 30, 90], [22, 1, 120, 120, g => { enterRoom(g, CASTLE.find(r => r.id === 'mauzoleum'), 300); g.plat.things.find(o => o.boss).x = 400; }],
    [23, 46, 50, 120, g => { g.kontra.pick = false; g.player.x = 150; g.kontra.duo[1].x = 100; addFoe(g.kontra, 'r', 290, 216, { awake: true }); for (const h of g.kontra.duo) h.arm = 'rozprysk'; }],
    ...MENU.filter(o => MINI[STAGES[o.stage ?? 0].mode]).map(o => [o.stage, ...MINI[STAGES[o.stage].mode].thumb]),
  ];
  thumbs = shots.map(([stage, ticks, x, y, setup], i) => {
    g = newGame(stage); mode = 'play'; hintT = 0;
    setup?.(g);
    while (ticks-- > 0) update(g, idle);
    g.player.safe = g.player.flash = 0; // bez mrugania po trafieniu
    draw();
    const cv = canvas(69, 39), c = cv.getContext('2d'); c.imageSmoothingQuality = 'high';
    c.drawImage(view, x, y, 207, 117, 0, 0, 69, 39);
    return cv;
  });
  [g, mode, hintT] = was;
}
function wrapText(s, max) {
  const lines = [''];
  for (const w of s.split(' ')) { if ((lines.at(-1) + w).length > max && lines.at(-1)) lines.push(''); lines[lines.length - 1] += (lines.at(-1) ? ' ' : '') + w; }
  return lines;
}
function drawSaid() {
  const lines = wrapText('„' + tr(said) + '”', 50), h = lines.length * 12 + 14, y = hintT > 0 ? 116 : 60; // pod podpowiedzią etapu albo pod paskami
  ctx.fillStyle = '#08060cd0'; ctx.fillRect(40, y, W - 80, h); ctx.fillStyle = '#ffd840'; ctx.fillRect(40, y, W - 80, 1);
  lines.forEach((s, i) => text(ctx, s, W / 2, y + 2 + i * 12, '#fff', 9, 'center')); text(ctx, saidT > 0 ? 'JANUSZ KORWIN-MIKKE' : saidBy, W / 2, y - 11 + h, '#c8c0d0', 7, 'center');
}
function drawNote() {
  ctx.fillStyle = '#17131c'; ctx.fillRect(0, 0, W, H); ctx.drawImage(near, 500, 0, W, H, 0, 0, W, H); shade(0.86);
  text(ctx, 'ZASTRZEŻENIE', W / 2, 34, '#ffd840', 24, 'center');
  ['W TEJ GRZE NIKT NIE GINIE.', 'BRAUN NIE ZABIJA LUDZI, TYLKO GASI SZKODLIWE', 'IDEOLOGIE, ZŁE USTAWY I URZĘDOWE ABSURDY.'].forEach((s, i) => text(ctx, s, W / 2, 84 + i * 20, '#fff', i ? 10 : 14, 'center'));
  ['POSTACIE SĄ KARYKATURAMI IDEI, KTÓRE GŁOSIŁY.', 'POKONANA IDEA ZNIKA Z PLANSZY, CZŁOWIEK IDZIE DO DOMU.', 'TO SATYRA, A NIE ZACHĘTA DO PRZEMOCY.'].forEach((s, i) => text(ctx, s, W / 2, 156 + i * 16, '#c8c0d0', 8, 'center'));
  text(ctx, 'DOWOLNY KLAWISZ LUB KLIK', W / 2, 230, clock % 60 < 40 ? '#ffd840' : '#a89858', 11, 'center');
}
function drawTitle() {
  ctx.fillStyle = '#17131c'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(near, 500, 0, W, H, 0, 0, W, H); shade(0.8);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 152, H); ctx.clip(); ctx.scale(-1, 1); ctx.drawImage(portrait, -184, 0); ctx.restore();
  text(ctx, 'BRAUN', 226, 4, '#ffd840', 26, 'center'); text(ctx, 'FIGHTER', 384, 4, '#e83038', 26, 'center');
  TILES.forEach((b, i) => {
    const on = i === gameSel;
    ctx.fillStyle = on ? '#ffd840' : '#3c3844'; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.fillStyle = on ? '#8c1428' : '#1c1a22'; ctx.fillRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
    ctx.drawImage(thumbs[i], b.x + 2, b.y + 2, 37, 21);
    const lines = wrapText(tr(GAMES[i].name), 16);
    lines.forEach((l, n) => text(ctx, l, b.x + 97, b.y + 7 - (lines.length - 1) * 5 + n * 10, on ? '#ffd840' : '#e8e4f0', 8, 'center'));
  });
  const { levels, stage } = GAMES[gameSel];
  if (levels.length) {
    text(ctx, tr('POZIOM ') + '[1-' + levels.length + ']', 254, 228, '#fff', 9, 'right');
    levels.forEach((name, i) => {
      const b = STAGE_BOX(i), open = i <= unlockedOf(gameSel), on = i === levelSel[gameSel];
      ctx.fillStyle = on ? '#ffd840' : open ? '#8c8894' : '#3c3844'; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.fillStyle = on ? '#8c1428' : '#1c1a22'; ctx.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      text(ctx, String(i + 1), b.x + b.w / 2, b.y + 1, on ? '#ffd840' : open ? '#fff' : '#5c5864', levels.length > 13 ? 7 : 9, 'center');
      for (let n = 0; n < (save.stars[slot(GAMES[gameSel].path, save.diff)]?.[i] || 0); n++) { ctx.fillStyle = '#ffd830'; ctx.fillRect(b.x + b.w / 2 - 5 + n * 4, b.y + b.h - 3, 2, 2); }
    });
    const time = save.times[slot(GAMES[gameSel].path, save.diff)]?.[levelSel[gameSel]];
    text(ctx, tr(levels[levelSel[gameSel]]) + (time == null ? '' : '   ' + clockText(time)), 316, 243, '#d8d4e0', 8, 'center');
  } else text(ctx, STAGES[stage].hint, 316, 232, '#fff', 8, 'center');
  const all = MENU.reduce((n, o) => n + o.levels.length * 3, 0), got = MENU.flatMap(o => save.stars[slot(o.path, save.diff)] || []).reduce((n, s) => n + (s || 0), 0);
  drawStar(50, 258, 6, true); text(ctx, got + '/' + all, 62, 252, '#ffd840', 10);
  const t = TRUD_BOX; ctx.fillStyle = ['#60c060', '#ffd840', '#e83038'][save.diff]; ctx.fillRect(t.x, t.y, t.w, t.h); ctx.fillStyle = '#1c1a22'; ctx.fillRect(t.x + 1, t.y + 1, t.w - 2, t.h - 2);
  text(ctx, '[T] ' + tr('TRUDNOŚĆ: ') + tr(TRUD[save.diff].name), t.x + t.w / 2, t.y + 4, ['#80e070', '#ffd840', '#ff7068'][save.diff], 8, 'center');
  text(ctx, 'ENTER LUB KLIK - GRAJ   P - PAUZA   M - DŹWIĘK', 316, 256, clock % 60 < 40 ? '#ffd840' : '#a89858', 8, 'center');
}

// --- Kontra ---
const KONTRA_LOOK = [['', '#1c4430', '#5c6c3c', '#40502c'], ['skarbiec', '#24384c', '#64707c', '#48525c'], ['', '#6c3424', '#7c6c64', '#5c504c'], ['kuznica', '#3c1820', '#6c4c50', '#4c3438']];
const ARM_SIGN = { rozprysk: 'R', seria: 'S', laser: 'L', fala: 'F' };
function drawKontra() {
  const k = g.kontra, cam = Math.round(g.cam), [scene, sky, soil, dark] = KONTRA_LOOK[g.level];
  const r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const disc = (x, y, rad, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill(); };
  drawBackdrop(scene, sky, cam);
  if (!g.level) for (let i = 0; i < 9; i++) { // dżungla: pnie i korony
    const x = ((i * 83 - cam * 0.55) % 747 + 747) % 747 - 110; r(x - 6, 90, 12, 130, '#2c2014'); r(x - 4, 90, 4, 130, '#4c3820');
    for (const [dx, dy, rad] of [[-22, 84, 24], [20, 80, 26], [0, 64, 28]]) { disc(x + dx, dy, rad, '#123018'); disc(x + dx - 3, dy - 4, rad - 5, i % 2 ? '#24602c' : '#2c6c38'); } text(ctx, '§', x, 62, '#8cc870', 16, 'center');
  }
  drawTiles(k, cam, soil, dark);
  for (let cx = Math.floor(cam / TILE); cx <= (cam + W) / TILE; cx++) if (k.tiles[0][cx] === '#') { // brama na bezpiecznik
    const x = cx * TILE - cam; r(x - 2, 0, 28, 216, '#111'); r(x, 0, 24, 216, '#4c5058'); for (let y = 4; y < 210; y += 24) { r(x + 3, y, 18, 18, '#f2c230'); for (let i = 0; i < 3; i++) r(x + 4 + i * 6, y + 2 + i * 4, 5, 5, '#1c1a20'); }
  }
  for (const j of k.jets) { const x = j.x - cam, c = jetPhase(k, j); if (x < -40 || x > W + 40) continue; // gejzer
    r(x - 14, j.y - 3, 28, 6, '#111'); for (let i = -12; i < 12; i += 6) r(x + i, j.y - 2, 4, 4, c > 94 && clock % 6 < 3 ? '#ff6040' : '#8c9098');
    if (c > 94 && c < 125) { r(x - 4 + c % 5, j.y - 12 - (c - 94) / 2, 7, 7, '#e8f0d8a0'); text(ctx, '!', x, j.y - 40, '#ff6040', 14, 'center'); }
    if (c >= 125) { const h = Math.min(96, (c - 124) * 16); r(x - 13, j.y - h, 26, h, '#58b04cc0'); r(x - 8, j.y - h, 16, h, '#b0e890d0'); r(x - 3, j.y - h, 6, h, '#fff'); for (let i = 0; i < 4; i++) disc(x - 15 + i * 10, j.y - h + Math.sin(clock / 2 + i) * 4, 8, '#c8f0a8'); }
  }
  if (k.boss === 'mur' && k.arena) { const x = k.end - 84 - cam; r(x, 0, 90, 216, '#111'); r(x + 3, 0, 84, 216, '#6c7078'); for (let y = 4; y < 216; y += 18) for (let i = 0; i < 4; i++) r(x + 5 + i * 21 - (y / 18 | 0) % 2 * 8, y, 19, 15, '#8c9098'); sign(ctx, 'MUR REGULACJI', x + 46, 34, '#24489c', '#ffd830', 8); }
  if (k.boss === 'hydra' && k.arena) for (const o of k.foes) if (o.part) for (let i = 0; i < 9; i++) { const t = i / 9, x = k.end - 14 - cam + (o.x + 14 - k.end) * t, y = 200 + (o.y - 14 - 200) * t + Math.sin(t * 6 + clock / 14 + o.n) * 6; disc(x, y, 12 - i * 0.4, '#10240c'); disc(x, y, 10 - i * 0.4, i % 2 ? '#3c8c34' : '#58b04c'); }
  for (const o of k.drops) { const x = o.x - cam, y = o.y;
    if (o.kind === 'paczka' || o.kind === 'bron') {
      r(x - 13, y - 20, 26, 18, '#111'); r(x - 11, y - 18, 22, 14, o.arm ? '#8c1428' : '#5c7488'); r(x - 11, y - 18, 22, 2, '#c8d8e4');
      if (o.kind === 'paczka') { const f = clock % 8 < 4 ? 3 : 0; r(x - 24, y - 16 - f, 10, 4, '#e8e8f0'); r(x + 14, y - 16 - f, 10, 4, '#e8e8f0'); }
      text(ctx, o.arm ? ARM_SIGN[o.arm] : '?', x, y - 20, '#ffd840', 12, 'center');
    } else drawThing({ ...o, x, y });
  }
  for (const o of k.foes) { const x = Math.round(o.x - cam), y = Math.round(o.y); if (x > -80 && x < W + 80) drawKontraFoe(o, x, y, r, disc); }
  for (const h of [...k.duo].sort(a => a === g.player ? 1 : -1)) if (!h.out && !(h.safe > 0 && h.safe % 6 < 3)) {
    const x = h.x - cam, [mx, my] = muzzle(h);
    if (h.h < 30) { ctx.save(); ctx.translate(Math.round(x), Math.round(h.y) - 9); ctx.rotate(h.face * 1.4); drawSmall({ ...h, state: 'idle', bare: true }, 0, 14, h.face, 0.44); ctx.restore(); }
    else drawSmall({ ...h, bare: !h.variant }, x, h.y, h.face, 0.5);
    drawGun(h, x);
    if (h === g.player) text(ctx, '▼', x, h.y - (h.h < 30 ? 36 : 72), '#ffd840', 8, 'center');
  }
  for (const s of k.shots) { const x = s.x - cam, y = s.y;
    if (s.mark !== undefined) { const m = s.mark - cam; if (clock % 10 < 6) { r(m - 12, 213, 24, 3, '#ff4030'); r(m - 1, 204, 3, 9, '#ff4030'); } r(x - 9, y - 7, 18, 13, '#111'); r(x - 8, y - 6, 16, 11, '#f4f0e0'); r(x - 8, y - 6, 16, 2, '#c02030'); r(x - 2, y - 2, 5, 5, '#c02030'); continue; } // wezwanie z moździerza i miejsce upadku
    if (!s.own) { if (s.look) drawThing({ kind: s.look, x, y: y + 8 }); else { disc(x, y, 6, '#2c0c48'); disc(x, y, 4, '#c060ff'); disc(x - 1, y - 1, 1.5, '#fff'); } continue; }
    if (s.arm === 'laser') { for (const [w, col] of [[6, '#ff282870'], [3, '#fff4e0']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - s.vx * 2.4, y - s.vy * 2.4); ctx.lineTo(x, y); ctx.stroke(); } continue; }
    if (s.variant && s.t < 14) disc(x - s.vx * 1.6, y - s.vy * 1.6, 5 - s.t / 4, '#c8c8c8a0'); // dym prochowy
    const rad = s.arm === 'fala' ? 9 : s.arm === 'seria' ? 3 : 4; disc(x, y, rad + 1.5, '#111'); disc(x, y, rad, s.arm === 'fala' ? '#a8e0ff' : s.variant ? '#8c929c' : '#f02c30'); disc(x - 1, y - 1, rad * 0.4, '#fff');
  }
  if (k.tip) { r(W / 2 - 150, 62, 300, 15, '#000000b0'); text(ctx, k.tip.text, W / 2, 65, '#ffd840', 8, 'center'); }
  if (k.lock && clock % 40 < 26) { r(0, 84, 4, 132, '#ff4030'); r(W - 4, 84, 4, 132, '#ff4030'); }
}
// Broń w Kontrze: gaśnica Brauna albo garłacz Korwina, obrócone w stronę celowania.
function drawGun(h, x) {
  const low = h.h < 30, [ax, ay] = low ? [h.face, 0] : h.aim, a = Math.atan2(ay, ax), kick = h.wait > ARMS[h.arm].rate - 4 ? -2 : 0;
  const r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); for (const [x, y] of pts) ctx.lineTo(x, y); ctx.fill(); };
  ctx.save(); ctx.translate(Math.round(x) + (low ? h.face * 8 : 0), Math.round(h.y) - (low ? 9 : 31)); ctx.rotate(a); ctx.scale(1, ax < 0 || (!ax && h.face < 0) ? -1 : 1); ctx.translate(kick, 0);
  if (h.variant) { // garłacz: kolba, kurek ze skałką, mosiężna lufa z kielichem
    poly([[-12, 1], [-2, -4], [12, -4], [12, 3], [0, 4], [-11, 9]], '#111'); poly([[-11, 2], [-1, -3], [11, -3], [11, 2], [0, 3], [-10, 7]], '#8c4c20'); r(-1, -2, 11, 1, '#c07838');
    poly([[4, -5], [18, -5], [26, -9], [26, 6], [18, 2], [4, 2]], '#111'); poly([[5, -4], [18, -4], [25, -7], [25, 4], [18, 1], [5, 1]], '#d8a830'); r(6, -3, 13, 1, '#fff0a0'); r(23, -6, 2, 9, '#7c5410');
    r(1, -9, 3, 6, '#111'); r(0, -10, 5, 3, '#a8b0bc'); r(2, 4, 4, 3, '#d8a830');
  } else { // gaśnica: butla pod pachą, zawór, czarna dysza
    r(-10, -6, 24, 13, '#111'); r(-9, -5, 22, 11, '#c8141c'); r(-9, -4, 22, 2, '#ff6058'); r(-4, -5, 8, 11, '#f0ece0'); r(-2, -1, 4, 3, '#c8141c');
    r(13, -3, 4, 7, '#55555e'); r(10, -10, 9, 3, '#111'); r(13, -8, 2, 5, '#2b2b30'); poly([[16, -3], [25, -6], [25, 7], [16, 4]], '#111'); r(22, -4, 2, 9, '#55555e');
  }
  r(4, 2, 6, 5, '#111'); r(5, 3, 4, 3, h.variant ? '#e4ac84' : '#d89c78'); // dłoń
  ctx.restore();
}
function drawKontraFoe(o, x, y, r, disc) {
  const hot = o.flash > 2;
  if (o.kind === 'dzialko' || o.kind === 'armata') {
    const big = o.kind === 'armata' ? 1.5 : 1, a = Math.atan2(g.player.y - 25 - o.y + o.h / 2, g.player.x - o.x), cy = y - o.h / 2; if (big === 1) r(x - 13, y - 8, 26, 8, '#111');
    for (const [w, col] of [[9 * big, '#111'], [6 * big, hot ? '#fff' : '#8c9cac']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x + Math.cos(a) * 19 * big, cy + Math.sin(a) * 19 * big); ctx.stroke(); }
    disc(x, cy, 11 * big, '#111'); disc(x, cy, 9 * big, hot ? '#fff' : '#24489c'); text(ctx, '§', x, cy - 9, '#ffd830', 12, 'center');
  } else if (o.type === 'z') { // wróg z tarczą po stronie, w którą patrzy
    drawCritter(o, x, y); const sx = x + o.face * 13; r(sx - 5, y - 48, 10, 46, '#111'); r(sx - 4, y - 47, 8, 44, hot ? '#fff' : '#24489c'); r(sx + (o.face > 0 ? 1 : -4), y - 47, 3, 44, '#7ca0e0'); r(sx - 4, y - 30, 8, 8, '#ffd830');
  } else if (o.type === 'u') { // kruczek: mały haczyk z drobnego druku
    const b = Math.abs(o.vx) > 0.5 ? clock % 12 < 6 ? 1 : 0 : 0; r(x - 12, y - 11 - b, 24, 11, '#111'); r(x - 11, y - 10 - b, 22, 9, hot ? '#fff' : '#f4f0e0'); for (let i = 0; i < 3; i++) r(x - 9, y - 8 + i * 3 - b, 12, 1, '#55555e');
    ctx.strokeStyle = '#111'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + 4, y - 14 - b, 5, Math.PI, Math.PI * 2.6); ctx.stroke(); ctx.strokeStyle = '#d0d4dc'; ctx.lineWidth = 2; ctx.stroke(); if (clock % 20 < 10) r(x - 11, y - 14 - b, 4, 4, '#ff3020');
  } else if (o.type === 'v') { // moździerz wezwań
    r(x - 16, y - 8, 32, 8, '#111'); r(x - 14, y - 6, 28, 4, '#5c6470'); ctx.save(); ctx.translate(x, y - 8); ctx.rotate(-0.45); ctx.fillStyle = '#111'; ctx.fillRect(-9, -22, 18, 24); ctx.fillStyle = hot ? '#fff' : '#3c7c4c'; ctx.fillRect(-7, -20, 14, 20); ctx.fillStyle = '#f2c230'; ctx.fillRect(-7, -20, 14, 4); ctx.restore();
  } else if (o.kind === 'pieczec') {
    disc(x, y - 26, 28, '#111'); disc(x, y - 26, 25, hot ? '#fff' : o.shut ? '#5c5c64' : '#c02030'); disc(x, y - 26, 17, '#111'); disc(x, y - 26, 15, o.shut ? '#84848c' : clock % 20 < 10 ? '#ff6050' : '#e83038'); text(ctx, 'UE', x, y - 35, '#ffd830', 14, 'center');
  } else if (o.kind === 'glowa') {
    r(x - 24, y - 37, 48, 38, '#10240c'); r(x - 22, y - 35, 44, 34, hot ? '#fff' : '#58b04c'); r(x - 22, y - 35, 44, 5, '#98e080'); r(x - 30, y - (o.open ? 20 : 15), 14, o.open ? 6 : 12, '#10240c'); r(x - 28, y - (o.open ? 24 : 14), 14, 5, '#3c8c34');
    if (o.open) { r(x - 28, y - 7, 16, 6, '#3c8c34'); r(x - 24, y - 15, 10, 7, '#ff8030'); } for (const d of [-14, 0]) { r(x + d, y - 29, 9, 7, '#fff'); r(x + d + 1, y - 27, 4, 5, '#c01820'); } text(ctx, o.name, x + 6, y - 20, '#ffe8a0', 11, 'center');
  } else if (o.kind === 'helikopter') {
    const f = o.face || -1, s = (dx, dy, w, h, col) => r(x + (f < 0 ? dx : -dx - w), y + dy, w, h, col);
    s(20, -32, 42, 10, '#111'); s(20, -30, 40, 6, '#3c7c4c'); s(54, -44, 8, 20, '#111'); s(-38, -42, 66, 38, '#111'); s(-36, -40, 62, 34, hot ? '#fff' : '#48985c'); s(-36, -40, 62, 5, '#88d098'); s(-33, -33, 22, 15, '#a8e0f4'); s(-33, -33, 8, 4, '#fff'); s(-28, 0, 50, 4, '#111'); s(-20, -5, 3, 6, '#111'); s(10, -5, 3, 6, '#111');
    r(x - 7, y - 50, 4, 9, '#111'); const w = clock % 4 < 2 ? 62 : 34; r(x - 5 - w, y - 53, w * 2, 4, '#c8d0d8'); text(ctx, '2%', x + 6, y - 32, '#ffd840', 14, 'center');
  } else if (o.kind === 'serce') {
    const b = 1 + Math.sin(clock / (o.hp < o.maxHp / 2 ? 5 : 9)) * 0.06; for (let i = 0; i < 5; i++) { ctx.strokeStyle = '#701020'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y - 42); ctx.quadraticCurveTo(x + 30, y - 110 + i * 40 + Math.sin(clock / 20 + i) * 8, x + 70, y - 120 + i * 46); ctx.stroke(); }
    ctx.save(); ctx.translate(x, y - 42); ctx.scale(b, b);
    for (const [q, col] of [[3, '#2c0810'], [0, hot ? '#fff' : o.shut ? '#8c2c3c' : '#e83048']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-19, -16, 22 + q, 0, 7); ctx.arc(19, -16, 22 + q, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-40 - q, -8); ctx.lineTo(0, 42 + q); ctx.lineTo(40 + q, -8); ctx.fill(); }
    ctx.fillStyle = '#ffb0b0'; ctx.fillRect(-28, -28, 9, 6); if (o.shut) { ctx.fillStyle = '#c01828'; for (const a of [-0.5, 0.5]) { ctx.save(); ctx.rotate(a); ctx.fillRect(-46, -6, 92, 10); ctx.restore(); } ctx.fillStyle = '#f2c230'; ctx.fillRect(-7, -7, 14, 14); }
    ctx.restore();
  } else if (o.kind === 'paragraf' || o.kind === 'dron') drawThing({ ...o, x, y });
  else drawCritter(o, x, y);
}
// Wybór bohatera przed pierwszym poziomem.
function drawPick() {
  shade(0.72); text(ctx, 'KTO PROWADZI?', W / 2, 40, '#ffd840', 20, 'center');
  ['BRAUN', 'KORWIN'].forEach((name, i) => {
    const x = 130 + i * 130, on = g.player.variant === i;
    ctx.fillStyle = on ? '#ffd840' : '#3c3844'; ctx.fillRect(x - 6, 76, 102, 112); ctx.fillStyle = on ? '#8c1428' : '#1c1a22'; ctx.fillRect(x - 3, 79, 96, 106);
    ctx.drawImage(sprite({ ...fighter('hero', 0, 0), variant: i, t: on ? clock : 0 }), FX - 40, FY - 112, 80, 84, x + 5, 82, 80, 84); text(ctx, name, x + 45, 167, on ? '#ffd840' : '#a8a0b0', 12, 'center');
  });
  text(ctx, 'DRUGI BIEGNIE Z TOBĄ. GDY PADNIESZ, PRZEJMUJESZ JEGO.', W / 2, 200, '#fff', 8, 'center'); text(ctx, '< >  I  ENTER', W / 2, 218, clock % 60 < 40 ? '#ffd840' : '#a89858', 11, 'center');
}
