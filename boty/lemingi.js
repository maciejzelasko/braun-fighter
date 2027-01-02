// Rozwiązania poziomów: kolejne przydziały [zadanie, warunek na podatnika] albo [zadanie, [x, y], warunek na planszę]; te same na każdej trudności.
const lemingiWszyscy = m => m.wyszlo === m.d.ile, lemingiStrajk = p => p.st === 'strajk';
const LEMINGI_ROZWIAZANIA = [
  [['kop', p => p.x >= 240 && p.x < 290], ['kop', p => p.y === 160 && p.x > 90 && p.x < 140]],
  [['taran', p => p.x >= 60], ['laser', [274, 200], m => m.ludzie.some(p => p.x > 200)], ['taran', p => p.x >= 300]],
  [['schody', p => p.x >= 191], ['strajk', p => p.x >= 140 && p.x < 170 && p.st === 'idzie'], ['protest', (p, m) => lemingiStrajk(p) && m.ludzie.some(o => o.x > 290)]],
  [['strajk', p => p.x >= 190], ['piana', [246, 204], lemingiWszyscy], ['protest', lemingiStrajk]],
  [['kop', p => p.x >= 185 && p.x < 230], ['taran', p => p.y === 176]],
  [['strajk', p => p.d < 0 && p.x <= 118], ['taran', p => p.x > 275]],
  [['laser', [220, 118], m => m.ludzie.length > 0], ['strajk', p => p.y === 164 && p.d < 0 && p.x <= 192]],
  [['wspin', p => p.x >= 80], ['strajk', p => p.y === 160 && p.x >= 276], ['taran', p => p.x >= 80 && p.y === 208]],
  [['piana', [195, 98], m => lemingiWszyscy(m) && m.ludzie.every(p => p.spi)], ['piana', [306, 206], m => m.ludzie.some(p => p.x > 250)], ['taran', p => p.y === 212]],
  [['kop', p => p.x >= 90], ['laser', [310, 156], m => m.ludzie.some(p => p.y === 164)], ['schody', p => p.x >= 411], ['strajk', p => p.x >= 360 && p.x < 400 && p.st === 'idzie'],
    ['protest', (p, m) => lemingiStrajk(p) && m.ludzie.some(o => o.x > 505)], ['strajk', p => p.y === 164 && p.d < 0 && p.x > 486 && p.x <= 503],
    ['piana', [705, 150], m => lemingiWszyscy(m) && m.ludzie.every(p => p.spi || lemingiStrajk(p) || p.st === 'kolejka')]],
];
function lemingiBot(g) {
  const m = g.lemingi, b = m.bot ??= { i: 0, czekaj: 0 }, krok = LEMINGI_ROZWIAZANIA[g.level][b.i];
  if (!krok || b.czekaj-- > 0) return NONE;
  const [id, kto, gdy] = krok, nr = LEMINGI_ZADANIA.findIndex(z => z.id === id) + 1;
  if (b.n === undefined) b.n = m.n[id];
  if (m.n[id] < b.n) { b.i++; b.n = undefined; return NONE; }
  if (m.wyb !== nr - 1) { b.czekaj = 15; return { ...NONE, num: nr }; }
  const p = gdy ? gdy(m) && { x: kto[0], y: kto[1] + 7 } : m.ludzie.find(p => lemingiMoze(p, id) && kto(p, m));
  if (!p) return NONE;
  if (p.x - g.cam > W - 40 || p.x - g.cam < 40 && g.cam > 0) return { ...NONE, mouse: { x: p.x - g.cam < 40 ? 10 : W - 10, y: 150 } }; // przewija planszę jak gracz
  b.czekaj = 15;
  return { ...NONE, hit: true, mouse: { x: p.x - g.cam, y: p.y - 7 } };
}
function lemingiTesty() {
  const graj = (level, diff, bot) => { const g = newGame(28, [], 0, level, level + 1, diff); while (g.state === 'play') { update(g, bot(g)); g.events.length = 0; } return g; };
  for (const level of LEMINGI_POZIOMY.keys()) for (const diff of [0, 1, 2]) {
    const g = graj(level, diff, lemingiBot), m = g.lemingi;
    assert.equal(g.state, 'win', `podatnicy ${level}/${diff}: wolni ${m.wolni}/${m.potrzeba}, krok ${m.bot.i}, czas ${m.czas}`);
    assert.equal(graj(level, diff, () => NONE).state, 'over', `podatnicy ${level}/${diff}: wygrywa się samo`);
  }
  assert.equal(GAMES.find(o => o.path === 'taxpayers').levels.length, LEMINGI_POZIOMY.length);
  // Strajk bez protestu jest neutralny, od nowa wymaga potwierdzenia, a wybrane zadanie bez celu się nie zużywa.
  const g = newGame(28, [], 0, 3, 4), m = g.lemingi;
  run(g, 1, { ...NONE, hit: true, mouse: { x: 300, y: 150 } }); assert.equal(m.n.strajk, 2);
  const od = { ...NONE, hit: true, mouse: { x: lemingiPrzycisk(8).x + 5, y: 255 } };
  run(g, 1, od); assert.equal(g.lemingi, m); run(g, 1, od); assert.notEqual(g.lemingi, m);
  // Laser przy ścianie nie dziurawi podłogi, a piana ratuje z wysokości tylko tam, gdzie leży.
  { const g = newGame(28, [], 0, 1, 2, 2), m = g.lemingi; m.wyb = 6; run(g, 1, { ...NONE, hit: true, mouse: { x: 274, y: 205 } }); assert(!lemingiMat(m, 68, 51) && lemingiMat(m, 68, 52)); }
  for (const [x, st] of [[246, 'idzie'], [400, 'kolejka']]) { const g = newGame(28, [], 0, 3, 4, 2), m = g.lemingi; m.piany.push({ x, y: 212, t: 500 }); const p = { id: 0, typ: 0, x: 246, y: 108, d: 1, st: 'spada', od: 108, t: 0 }; m.ludzie.push(p); run(g, 54); assert.equal(p.st, st); }
}
