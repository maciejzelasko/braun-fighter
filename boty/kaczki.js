// Gra jak człowiek: widzi z opóźnieniem, przewiduje tor i się myli. KLAW=1 klawiatura, KLAW=0 mysz, bez tego na zmianę. LEN=stoi|klika|macha: bot-leń.
function kaczkiBot(g) {
  const k = g.kaczki, len = process.env.LEN, wrogowie = k.cele.filter(o => kaczkiWrog(o) && !o.wolny);
  const b = g.kaczkiBot ??= { klaw: process.env.KLAW ? process.env.KLAW === '1' : Math.random() < 0.5, x: 240, y: 130, cel: null, t: 0, bx: 0, by: 0 };
  if (len) return { ...NONE, hit: len !== 'stoi', hitHeld: len !== 'stoi', mouse: len === 'macha' ? { x: 210 + Math.sin(g.t / 23) * 190, y: 115 + Math.sin(g.t / 17) * 50 } : { x: 240, y: 115 } };
  const reka = () => kaczkiLos(-8, 8) + kaczkiLos(-8, 8); // rozrzut ręki: większość w środku, czasem pudło
  const s = k.szef, szef = () => {
    if (!s) return null;
    if (s.faza === 2) return { x: s.x, y: s.y, zakryte: s.kind === 'wielka' && kaczkiKartki(s).some(p => p.przod && Math.abs(p.x - s.x) < 18) };
    if (s.kind === 'wielka') return s.akt < 0 ? null : kaczkiPole(s, s.akt);
    const i = s.zaw.findIndex((_, i) => kaczkiZawor(s, i)); return i < 0 ? null : { x: s.x + KACZKI_ZAWORY[i][0], y: s.y + KACZKI_ZAWORY[i][1] };
  };
  const waga = o => Math.hypot(o.x - b.x, o.y - b.y) - (o.spada ? 300 : 0) - ('bw'.includes(o.typ) ? 120 : 0) - (o.t > KACZKI_CELE[o.typ].t ? 250 : 0) + (kaczkiPunkt(o) || o.typ === 'e' ? 0 : 400);
  if ((!b.cel && (wrogowie.length || ++b.t > 200)) || b.cel?.koniec || b.cel?.wolny || (b.cel && ++b.t > 200) || (b.cel?.spada && !b.spadal)) {
    b.cel = wrogowie.sort((p, q) => waga(p) - waga(q))[0] || null; b.spadal = b.cel?.spada; b.t = 0; b.bx = reka(); b.by = reka(); b.slad = [];
  }
  const o = b.cel, pkt = o ? kaczkiPunkt(o) || (o.typ === 'e' ? { x: o.x, y: o.y, dym: true } : null) : szef();
  if (!pkt) return { ...NONE, mouse: b.klaw ? null : { x: b.x, y: b.y } };
  b.slad = [...(b.slad || []), pkt].slice(-9);
  const st = b.slad[0], skok = Math.hypot(pkt.x - st.x, pkt.y - st.y) > 50, lag = +process.env.LAG || 0, przod = skok ? 0 : 0.9 + lag / 8; // spóźniony gracz celuje przed cel
  const tx = st.x + (pkt.x - st.x) * przod + b.bx, ty = st.y + (pkt.y - st.y) * przod + b.by, cx = b.klaw ? k.x + k.vx * lag * 0.6 : b.x, cy = b.klaw ? k.y + k.vy * lag * 0.6 : b.y;
  const foam = !!(pkt.dym && Math.hypot(cx - tx, cy - ty) < 30) || (!!o && 'akf'.includes(o.typ) && g.foam > 40 && Math.hypot(cx - tx, cy - ty) < 30 && o.pia < 20);
  const d = Math.hypot(cx - tx, cy - ty), hit = !pkt.dym && !pkt.zakryte && b.t > 14 && d < (b.klaw ? 11 : 4) && !k.odrzut && !kaczkiSmiglo(g, cx, cy) && !k.cele.some(q => !kaczkiWrog(q) && !q.wolny && Math.hypot(q.x - cx, q.y - cy) < 16);
  if (hit) { b.t = 0; b.slad = []; b.bx = reka(); b.by = reka(); }
  if (b.klaw) { b.x = k.x; b.y = k.y; const os = (c, v, gdzie) => { const r = gdzie - c, stop = v * v / 1.2 * Math.sign(v) * 0.2; return Math.abs(r) > 6 ? Math.sign(r - stop) : 0; }; return { ...NONE, x: os(cx, k.vx, tx), y: os(cy, k.vy, ty), hit, foam, mouse: null }; }
  b.x += (tx - b.x) * 0.16; b.y += (ty - b.y) * 0.16;
  return { ...NONE, hit, foam, mouse: { x: b.x, y: b.y } };
}
function kaczkiTesty() {
  const nowa = (level = 0, cele = [], diff = 1) => { const g = newGame(26, [], 0, level, level + 1, diff), k = g.kaczki; k.cd = 9999; k.cele = cele.map(c => ({ vx: 0, vy: 0, t: 0, pia: 0, zn: -1, ...c })); return g; };
  const strzal = (g, x, y) => { g.kaczki.odrzut = 0; update(g, { ...NONE, hit: true, mouse: { x, y } }); };
  assert.equal(GAMES.find(o => o.path === 'hunt').levels.length, KACZKI_POZIOMY.length);
  { const g = nowa(0, [{ typ: 'd', x: 200, y: 100 }]), n = g.kaczki.strzaly; strzal(g, 300, 150); assert(g.kaczki.strzaly === n - 1 && !g.kaczki.seria); strzal(g, 200, 100); assert(!g.kaczki.cele.length && g.kaczki.seria === 1); }
  { const g = nowa(1, [{ typ: 'g', x: 200, y: 100 }]); strzal(g, 200, 97); assert(g.player.hp < 100, 'gołąb niewinny'); }
  { const g = nowa(1, [{ typ: 'g', x: 200, y: 100 }]); strzal(g, 200, 121); assert(g.player.hp === 100 && g.kaczki.seria === 1); }
  { const g = nowa(2, [{ typ: 'p', x: 200, y: 100 }]); strzal(g, 200, 100); assert(g.kaczki.cele[0].spada); run(g, 200, { ...NONE, mouse: { x: 9, y: 50 } }); assert(!g.kaczki.cele.length && g.player.hp < 100, 'niedobity polecony dochodzi'); }
  { const g = nowa(4, [{ typ: 'e', x: 200, y: 100, dym: 1 }]), o = g.kaczki.cele[0]; strzal(g, 200, 100); assert(!o.koniec); run(g, 40, { ...NONE, foam: true, mouse: { x: 200, y: 100 } }); strzal(g, o.x, o.y); assert(o.koniec && g.foam < 100); }
  { const g = nowa(5, [{ typ: 'z', x: 200, y: 100 }]), o = g.kaczki.cele[0]; strzal(g, 212, 100); assert(!o.koniec); strzal(g, 189, 100); assert(o.koniec); }
  { const g = nowa(5); kaczkiWypusc(g, 'n'); const [a, b] = g.kaczki.cele; b.klucz.y = 120; run(g, 1); strzal(g, b.x, b.y); assert(!b.koniec); strzal(g, a.x, a.y); assert(a.koniec); strzal(g, b.x, b.y); assert(b.koniec); }
  { const g = nowa(0, [{ typ: 'P', x: 200, y: 225 }]); g.player.hp = 50; run(g, 30); assert.equal(g.player.hp, 65); }
  { const g = nowa(); g.kaczki.strzaly = 0; strzal(g, 200, 100); assert.equal(g.kaczki.strzaly, 0); run(g, 175); assert.equal(g.kaczki.strzaly, 1); }
}
