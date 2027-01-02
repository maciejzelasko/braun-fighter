// Bot: szuka węzła, z którego widać wóz od słabej strony, jedzie tam, obraca się i strzela; pociski omija albo zbija.
function czolgiBot(g) {
  const c = g.czolgi, p = g.player, bot = c.bot ??= { n: 0 }, kier = n => n < 0 ? {} : { x: CZOLGI_D[n][0], y: CZOLGI_D[n][1] };
  const klik = c.przerwa <= 15 && c.strzaly.filter(s => s.own).length < 2 + Math.min(1, c.moc.sikawka);
  const [pi, pj] = czolgiNaWezel(c, p), at = { x: p.x, y: p.y };
  // pocisk na kursie: na wprost zbij, z boku zjedź
  const zly = c.strzaly.filter(s => !s.own).map(s => ({ s, t: ((p.x - s.x) * s.vx + (p.y - s.y) * s.vy) / (s.vx ** 2 + s.vy ** 2) })).filter(({ s, t }) => t > 0 && t < 34 && Math.abs((p.x - s.x) * s.vy - (p.y - s.y) * s.vx) / Math.hypot(s.vx, s.vy) < 15).sort((a, b) => a.t - b.t)[0];
  if (zly) {
    const { s } = zly, n = Math.abs(s.vx) > Math.abs(s.vy) ? s.vx > 0 ? 2 : 0 : s.vy > 0 ? 3 : 1;
    if (c.dir === n && klik && Math.abs((p.x - s.x) * CZOLGI_D[n][1] + (p.y - s.y) * CZOLGI_D[n][0]) < 7) return { ...NONE, hit: true };
    const bok = [(n + 1) % 4, (n + 3) % 4].find(b => czolgiWolne(c, p.x + CZOLGI_D[b][0] * 14, p.y + CZOLGI_D[b][1] * 14));
    return { ...NONE, ...kier(bok ?? n), hit: klik };
  }
  // czoło jedzie prosto na wóz: słabe od razu rozbij, przed resztą zjedź w bok
  const taran = c.kolumny.filter(k => !k.stoi && k.wozy[0].widac && Math.hypot(k.wozy[0].x - p.x, k.wozy[0].y - p.y) < (k.tor ? 130 : 78)).find(k => { const o = k.wozy[0], [a, b] = CZOLGI_D[o.dir]; return (p.x - o.x) * a + (p.y - o.y) * b > 0 && Math.abs((p.x - o.x) * b + (p.y - o.y) * a) < 23; });
  if (taran) {
    const o = taran.wozy[0], n = (o.dir + 2) % 4, prosto = Math.abs((p.x - o.x) * CZOLGI_D[n][1] + (p.y - o.y) * CZOLGI_D[n][0]) < 11, sily = o.hp + (taran.typ === 'safe' ? o.raty : 0);
    if (prosto && sily <= 2 && !['zus', 'lok'].includes(o.typ) && Math.hypot(o.x - p.x, o.y - p.y) > sily * 18) return { ...NONE, ...kier(c.dir === n ? -1 : n), hit: klik && c.dir === n };
    const luz = b => { let s = 0; while (s < 40 && czolgiWolne(c, p.x + CZOLGI_D[b][0] * (s + 6), p.y + CZOLGI_D[b][1] * (s + 6))) s += 6; return s; };
    const bok = [(n + 1) % 4, (n + 3) % 4].sort((a, b) => luz(b) - luz(a))[0];
    return { ...NONE, ...kier(luz(bok) > 5 ? bok : o.dir) };
  }
  const moje = czolgiDroga(c, [[pi, pj]]), tory = (i, j) => c.lok && !c.lok.stoi && ((j === 3 || j === 13) && i > 3 && i < 37 || (i < 7 && i > 3 || i > 33 && i < 37) && j > 1 && j < 15 || Math.abs(i - 19) < 2 && c.zwrotnica && j > 2);
  const cele = [];
  const dodaj = (o, kara, dirs, min = 4) => { for (const n of dirs) for (let s = min; s < 12; s++) {
    const i = Math.round(o.x / 12) - CZOLGI_D[n][0] * s, j = Math.round(o.y / 12) - CZOLGI_D[n][1] * s, u = i > 0 && i < 40 && j > 0 && j < 16 ? czolgiU(moje, i, j) : -1;
    if (u < 0 || !czolgiWidzi(c, { x: i * 12, y: j * 12 }, n, o)) continue;
    cele.push({ i, j, n, w: u + kara + Math.abs(s - 5) * 0.7 + (tory(i, j) ? 25 : 0) });
  } };
  const wszystkie = [0, 1, 2, 3], b = c.twierdza;
  for (const k of c.kolumny) k.wozy.forEach((o, i) => {
    if (!o.widac || o.hp <= 0 || (o.typ === 'lok' && !k.stoi)) return;
    const ogon = i === k.wozy.length - 1;
    dodaj(o, (k.kurier ? i ? 30 : -25 : 0) + (ogon ? 0 : 6) + (k.stoi ? -6 : 0) + (k.tor ? i ? 30 : -30 : 0), wszystkie.filter(n => !(o.typ === 'zus' && (n + 2) % 4 === o.dir) && !(o.typ === 'ets' && n === o.dir && k.typ === 'ets')));
  });
  if (c.lok && !c.lok.stoi && !c.zwrotnica) { const l = c.lok.wozy[0]; if (l.y > 40 && l.x < 200 || l.y < 40 && l.x < 170) dodaj({ x: 228, y: 12 }, -20, [0, 2, 3], 2); }
  if (b && !b.raty) for (const [x, y, n] of [[204, 96, 0], [276, 96, 2], [216, 84, 1], [240, 84, 1], [264, 84, 1], [216, 108, 3], [240, 108, 3], [264, 108, 3]]) for (let s = 5; s < 11; s++) { const i = x / 12 - CZOLGI_D[n][0] * s, j = y / 12 - CZOLGI_D[n][1] * s, u = czolgiU(moje, i, j); if (u >= 0) cele.push({ i, j, n, w: u - 15 }); }
  for (const d of c.dary) { const [i, j] = czolgiNaWezel(c, d), u = czolgiU(moje, i, j); if (u >= 0) cele.push({ i, j, n: -1, w: u - 4 }); }
  const cel = cele.sort((a, b) => a.w - b.w)[0];
  // ma już coś na muszce
  const naLinii = n => c.kolumny.flatMap(k => k.wozy.map(o => [k, o])).filter(([k, o]) => o.widac && o.hp > 0 && czolgiWidzi(c, p, n, o) && !(o.typ === 'zus' && (n + 2) % 4 === o.dir) && !(o.typ === 'lok' && !k.stoi)).length;
  const strzal = naLinii(c.dir) > 0, laser = g.energy >= 60 && naLinii(c.dir) > 1;
  if (!cel) { if (tory(pi, pj) || g.t - (bot.t || 0) > 90) { bot.t = g.t; bot.n = Math.floor(Math.random() * 4); } const wolny = tory(pi, pj) ? wszystkie.find(n => !tory(pi + CZOLGI_D[n][0] * 2, pj + CZOLGI_D[n][1] * 2) && czolgiWezel(c, pi + CZOLGI_D[n][0], pj + CZOLGI_D[n][1])) : undefined; return { ...NONE, ...kier(wolny ?? (g.t % 90 < 30 ? bot.n : -1)), hit: klik && strzal }; }
  if (cel.i === pi && cel.j === pj && Math.hypot(p.x - pi * 12, p.y - pj * 12) < 7) return { ...NONE, ...kier(c.dir === cel.n ? -1 : cel.n), hit: klik && c.dir === cel.n, laser: laser && c.dir === cel.n };
  const d = czolgiDroga(c, [[cel.i, cel.j]]), u = n => { const v = czolgiU(d, pi + CZOLGI_D[n][0], pj + CZOLGI_D[n][1]); return v < 0 ? 999 : v; };
  const n = cel.i === pi && cel.j === pj ? Math.abs(p.x - pi * 12) > Math.abs(p.y - pj * 12) ? p.x < pi * 12 ? 0 : 2 : p.y < pj * 12 ? 1 : 3 : wszystkie.reduce((a, b) => u(b) < u(a) ? b : a, c.dir);
  if (at.x === bot.x && at.y === bot.y && ++bot.stoi > 40) { bot.stoi = 0; bot.ucieczka = 20; bot.n = Math.floor(Math.random() * 4); } else if (at.x !== bot.x || at.y !== bot.y) bot.stoi = 0;
  Object.assign(bot, at);
  return { ...NONE, ...kier(bot.ucieczka > 0 && bot.ucieczka-- ? bot.n : n), hit: klik && (strzal || bot.stoi > 8), laser };
}
function czolgiTesty() {
  const gra = (lv = 0) => { const g = newGame(25, [], 0, lv, lv + 1), c = g.czolgi; c.czekaj = 1e9; c.fala = 0; g.player.safe = 1e9; for (const r of c.pola) r.fill('.'); c.drogi.clear(); return [g, c]; };
  const stan = (g, sklad, x = 240, y = 96) => { const k = czolgiKolumna(g, sklad, { x, y, dir: 0 }); k.slad = []; for (let i = -150; i <= 0; i++) k.slad.push({ x: x + i, y, dir: 0 }); czolgiUstaw(k); return k; };
  for (const o of CZOLGI_POZIOMY) assert(o.mapa.length === 8 && o.mapa.every(r => r.length === 20));
  // od ogona: kolumna jedzie dalej, zwrot rośnie, a cała kolumna daje ulepszenie
  { const [g, c] = gra(), k = stan(g, ['cit', 'pit', 'pit']); czolgiTraf(g, k, k.wozy[2], 1, 0); czolgiTraf(g, k, k.wozy[1], 1, 0); assert(k.seria === 2 && c.kolumny.length === 1 && !c.dary.length); czolgiTraf(g, k, k.wozy[0], 9, 0); assert(c.dary.length === 1 && !c.kolumny.length); }
  // od czoła: reszta staje, a kto ucieknie, wraca jako zaległości
  { const [g, c] = gra(), k = stan(g, ['cit', 'pit', 'pit']); czolgiTraf(g, k, k.wozy[0], 9, 0); assert(c.kolumny.length === 2 && c.kolumny.every(n => n.stoi && n.ucieka)); run(g, 900); assert.equal(c.zalegle, 2); }
  // ZUS: z przodu nic, od tyłu podwójnie
  { const [g] = gra(), k = stan(g, ['zus']), o = k.wozy[0]; czolgiTraf(g, k, o, 1, 2); assert.equal(o.hp, 3); czolgiTraf(g, k, o, 1, 0); assert.equal(o.hp, 1); }
  // SAFE daje kolumnie tarczę tylko, dopóki jedzie na czele; laser nie rusza ETS
  { const [g, c] = gra(), k = stan(g, ['safe', 'pit']); czolgiTraf(g, k, k.wozy[1], 1, 0); assert.equal(k.wozy.length, 2); czolgiTraf(g, k, k.wozy[0], 9, 0, true); assert(c.kolumny[0].typ === 'pit'); }
  { const [g] = gra(), k = stan(g, ['ets']); czolgiTraf(g, k, k.wozy[0], 9, 0, true); assert(k.wozy[0].hp === 2); }
  { const [g, c] = gra(), k = stan(g, ['vat']); czolgiTraf(g, k, k.wozy[0], 9, 0); assert(c.kolumny.length === 2 && c.kolumny.every(n => n.typ === 'mini')); }
  // sejf twierdzy: z ratami nietykalny, bez rat traci życie
  { const [g, c] = gra(8), b = c.twierdza; czolgiTwierdzaTraf(g, 1); assert.equal(b.hp, 12); b.raty = 0; czolgiTwierdzaTraf(g, 1); assert.equal(b.hp, 11); }
  // zwrotnica kieruje pociąg na bocznicę i dopiero tam kocioł jest otwarty
  { const g = newGame(25, [], 0, 3, 4), c = g.czolgi; for (let i = 0; i < 1500 && !c.lok.stoi; i++) { g.player.safe = 99; c.zwrotnica = 99; update(g, NONE); } assert(c.lok.stoi && g.boss.hp === 15); czolgiTraf(g, c.lok, g.boss, 1, 0); assert.equal(g.boss.hp, 14); }
  // po taranie kolumna zawraca, więc przypartego wozu nie bije bez końca
  { const [g, c] = gra(), k = stan(g, ['zus'], 440, 96); Object.assign(g.player, { x: 468, y: 96, safe: 0 }); k.slad = [{ x: 432, y: 96, dir: 0 }]; k.cel = [39, 8]; k.celT = 99; let x = 480; for (let i = 0; i < 160; i++) { run(g, 1); if (g.player.hp < 100) x = Math.min(x, k.wozy[0].x); } assert(x < 436); }
  // wóz sam zjeżdża na linię przejazdu
  { const [g, c] = gra(); Object.assign(g.player, { x: 100, y: 101 }); run(g, 30, { ...NONE, x: 1 }); assert(g.player.y === 96 && g.player.x > 130 && c.dir === 0); }
}
