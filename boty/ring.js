// Widzi to, co gracz, ale z opóźnieniem 15 klatek: pozę, błysk i odsłonięcie.
function ringBot(g) {
  const m = g.ring, r = m.r, ja = m.ja, a = r.atak, rytm = n => g.t % n === 0;
  const widok = { stan: r.stan, id: a?.id, odp: a?.odp, piana: a?.piana, otw: a && /[GLP]/i.test(a.poza) ? 'k' : 'g', zwod: a?.zwod, pom: a?.pom != null, blysk: r.stan === 'zapowiedz' && !a.zwod && r.zap - r.t <= ringBlysk(g), co: r.co, duch: r.duch, pomnik: r.pomnik, zakaz: r.dekret?.co, helm: r.helm, sam: r.pom?.some(n => n > 0), nr: r.nr + '/' + r.plan.length };
  (m.oczy ??= []).push(widok);
  const v = m.oczy.length > 15 ? m.oczy.shift() : m.oczy[0];
  if (m.faza === 'karta' || m.faza === 'przerwa') return { ...NONE, hit: m.t > 60 && rytm(30) };
  if (m.faza === 'leze') return { ...NONE, hit: rytm(11) }; // około 5 wciśnięć na sekundę
  if (m.faza !== 'walka' || ja.stan === 'trafiony') return NONE;
  if (v.blysk) {
    const klucz = v.nr + v.id + v.stan, kontra = (ja.los?.k === klucz ? ja.los : (ja.los = { k: klucz, n: Math.random() })).n < 0.25;
    if (v.odp === 'X') return v.piana && g.foam >= RING_PIANA ? { ...NONE, foam: true } : { ...NONE, y: 1 };
    if (kontra && ja.bicie > RING_SPOKOJ && !v.pomnik && !v.pom && v.zakaz !== v.otw && !(v.helm && v.otw === 'g')) return { ...NONE, hit: ja.stan === 'stoi', y: v.otw === 'g' ? -1 : 0 };
    if (v.odp === 'B') return { ...NONE, y: 1 };
    return { ...NONE, x: ja.stan === 'unik' ? 0 : v.odp === 'L' ? -1 : 1 };
  }
  if (v.stan === 'zapowiedz' && v.odp === 'X' && g.foam >= RING_PIANA) return { ...NONE, foam: ja.stan === 'stoi' };
  if (v.pomnik && g.foam >= RING_PIANA && v.stan === 'otwarty') return { ...NONE, foam: ja.stan === 'stoi' };
  if ((v.stan === 'otwarty' || v.stan === 'zamroczony') && r.stan !== 'zapowiedz' && !v.pomnik && !v.duch && ja.stan === 'stoi') {
    if (m.puenty && !v.sam && v.stan === 'zamroczony') return { ...NONE, laser: true };
    const gdzie = v.co !== 'o' ? v.co : v.helm || v.zakaz === 'g' || v.sam ? 'k' : 'g';
    if (v.zakaz === gdzie) return NONE;
    return { ...NONE, hit: true, y: gdzie === 'g' ? -1 : 0 };
  }
  return NONE;
}

function ringTesty() {
  const walka = (lvl, diff = 1) => { const g = newGame(27, [], 0, lvl, lvl + 1, diff); g.ring.faza = 'walka'; return g; };
  const atak = (g, id) => { const r = g.ring.r; r.plan = ringSeria(g.ring, id); ringStan(r, 'spokoj'); r.przerwa = 1; while (r.stan !== 'zapowiedz') update(g, NONE); };
  const doCiosu = (g, zostalo) => { const r = g.ring.r; while (r.zap - r.t > zostalo) update(g, NONE); };
  assert.equal(RING_RYWALE.length, GAMES.find(o => o.path === 'ring').levels.length);
  // Każdy atak ma odpowiedź, którą człowiek zdąży dać 15 klatek po błysku, a bierność boli.
  RING_RYWALE.forEach((def, l) => { for (const [id, a] of Object.entries(def.ataki)) for (const d of [0, 1, 2]) for (const gra of [true, false]) {
    if (!a.dmg || a.odp === 'X') continue;
    const g = walka(l, d); atak(g, id); doCiosu(g, ringBlysk(g) - 15);
    for (let i = 0; i < ringBlysk(g) - 13; i++) update(g, !gra ? NONE : a.odp === 'B' ? { ...NONE, y: 1 } : { ...NONE, x: a.odp === 'L' ? -1 : 1 });
    assert.equal(g.player.hp === 100, gra, def.kind + ' ' + id + ' ' + d);
  } });
  // Kontra w błysku daje puentę, na oślep nie, a zła strona uniku nie ratuje.
  { const g = walka(0); g.ring.ja.bicie = 99; atak(g, 'lewa'); doCiosu(g, 14); update(g, { ...NONE, hit: true }); run(g, 7); assert(g.ring.puenty === 1 && g.ring.r.stan === 'zamroczony'); }
  { const g = walka(0); atak(g, 'lewa'); for (let i = 0; i < 90; i++) update(g, { ...NONE, hit: i % 12 === 0 }); assert(g.ring.puenty === 0 && g.player.hp < 100 && g.ring.r.hp === g.ring.r.maxHp); }
  { const g = walka(0); atak(g, 'lewa'); doCiosu(g, 10); run(g, 12, { ...NONE, x: -1 }); assert(g.player.hp < 100); }
  // Widma i pomnika pięść nie rusza, piana kruszy pomnik.
  { const g = walka(5), r = g.ring.r; ringOtworz(g.ring, 'otwarty', 'o', 99); update(g, { ...NONE, hit: true }); run(g, 8); assert.equal(r.hp, r.maxHp); for (let i = 0; i < 4; i++) { g.foam = 100; g.ring.ja.stan = 'stoi'; g.ring.pianaByla = false; update(g, { ...NONE, foam: true }); run(g, 10); } assert.equal(r.pomnik, 0); }
  // Dekret: złamany boli, dotrzymany otwiera.
  { const g = walka(3), r = g.ring.r; r.dekret = { co: 'uniki', t: 99, hp: 100 }; update(g, { ...NONE, x: 1 }); assert(g.player.hp < 100 && !r.dekret); r.dekret = { co: 'blok', t: 2, hp: 0 }; run(g, 3); assert.equal(r.stan, 'zamroczony'); }
  // Trocki wstaje dwa razy, za trzecim koniec; gracz bez wciskania nie wstaje.
  { const g = walka(6), m = g.ring; for (let i = 0; i < 3; i++) { ringOtworz(m, 'zamroczony', 'o', 99); ringTraf(g, m, 'k', 999); run(g, 401); } assert(g.cleared || g.state === 'win'); }
  { const g = walka(0); ringOberwij(g, g.ring, 999); assert.equal(g.ring.faza, 'leze'); run(g, 401); assert.equal(g.state, 'over'); }
  // Leń walący J i leń trzymający blok przegrywają z każdym.
  for (const len of [i => ({ ...NONE, hit: i % 8 === 0 }), i => ({ ...NONE, hit: i % 8 === 0, y: -1 }), () => ({ ...NONE, y: 1 }), () => NONE])
    for (let l = 0; l < RING_RYWALE.length; l++) { const g = newGame(27, [], 0, l, l + 1, 0); for (let i = 0; i < 20000 && g.state === 'play'; i++) update(g, len(i)); assert.equal(g.state, 'over', 'leń wygrał z ' + RING_RYWALE[l].kind); }
}
