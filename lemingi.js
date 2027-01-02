// PODATNICY: gra logiczna o prowadzeniu tłumu z urzędu na wolność. Teren to siatka 4x4 px, więc da się go kopać, burzyć i dobudowywać. Logika bez DOM, rysowanie na końcu pliku.
// Plansza: ter to prostokąty [materiał, x, y, szer, wys] (p przepisy, c cegła, b beton), woda [x, szer, y] z formularzy, drzwi i wyj to punkty pod stopami, n liczba zadań.
const LEMINGI_POZIOMY = [
  { tlo: 2, ile: 10, czas: 150, drzwi: [48, 112], wyj: [440, 212], braun: [352, 160], n: { kop: 2 }, rada: 'BETONU ŁOPATA NIE RUSZY. SZUKAJ MIEJSCA, GDZIE PODŁOGA JEST Z PRZEPISÓW.',
    ter: [['b', 0, 112, 480, 16], ['p', 216, 112, 88, 16], ['b', 0, 160, 480, 16], ['p', 72, 160, 88, 16], ['b', 0, 212, 480, 20]] },
  { tlo: 4, ile: 10, czas: 150, drzwi: [40, 208], wyj: [440, 208], braun: [224, 168], n: { taran: 2, laser: 1 }, rada: 'CEGŁĘ ROZBIJE TARAN Z GAŚNICĄ. NA BETON JEST TYLKO OKO BRAUNA.',
    ter: [['b', 0, 208, 480, 24], ['p', 120, 100, 300, 12], ['c', 160, 112, 24, 96], ['b', 264, 112, 20, 96], ['c', 360, 112, 24, 96]] },
  { tlo: 1, ile: 12, czas: 150, drzwi: [40, 180], wyj: [440, 180], braun: [330, 124], n: { schody: 1, strajk: 1, protest: 1 }, rada: 'JEDEN BUDUJE, DRUGI STRAJKIEM TRZYMA TŁUM. PROTEST KOŃCZY STRAJK.',
    ter: [['b', 0, 180, 200, 52], ['b', 280, 180, 200, 52]], woda: [[200, 80, 220]] },
  { tlo: 13, ile: 14, czas: 150, drzwi: [72, 108], wyj: [440, 212], braun: [350, 156], n: { strajk: 1, protest: 1, piana: 1 }, rada: 'PIANA SZYBKO OPADA. NAJPIERW ZBIERZ WSZYSTKICH, POTEM PUŚĆ ICH RAZEM.',
    ter: [['b', 40, 108, 200, 12], ['b', 40, 64, 8, 44], ['b', 0, 212, 480, 20]] },
  { tlo: 5, ile: 14, czas: 150, drzwi: [40, 120], wyj: [460, 176], braun: [340, 112], n: { kop: 1, taran: 1 }, rada: 'OKIENKO ZUS ZATRZYMUJE CO DRUGIEGO. NIE KAŻDA DROGA MUSI BIEC PRZEZ OKIENKO.',
    ter: [['p', 0, 120, 480, 16], ['', 400, 120, 36, 16], ['b', 136, 176, 344, 56], ['c', 300, 136, 24, 40]], woda: [[0, 136, 216]], maszyny: [{ k: 'zus', x: 250, y: 120, co: 2 }] },
  { tlo: 11, ile: 14, czas: 180, drzwi: [150, 176], wyj: [440, 176], braun: [40, 160], n: { strajk: 1, taran: 1 }, rada: 'BRAMA KSEF ODSYŁA LUDZI PROSTO DO WODY. POSTAW KOGOŚ ZA ICH PLECAMI.',
    ter: [['b', 80, 176, 400, 56], ['p', 180, 96, 300, 10], ['c', 330, 106, 24, 70]], woda: [[0, 80, 216]], maszyny: [{ k: 'brama', x: 262, y: 176, h: 70 }] },
  { tlo: 9, ile: 14, czas: 180, drzwi: [300, 112], wyj: [462, 116], braun: [56, 180], n: { laser: 1, strajk: 1 }, rada: 'Z TAŚMĄ NIE WYGRASZ MARSZEM. PRZETNIJ JĄ LASEREM, A PRZED WINDĄ PILNUJ TYŁÓW.',
    ter: [['b', 100, 112, 220, 12], ['b', 160, 164, 280, 12], ['b', 440, 116, 40, 116]], woda: [[0, 440, 218]], maszyny: [{ k: 'tasma', x: 100, w: 220, y: 112, v: -0.8 }, { k: 'winda', x: 420, w: 40, y1: 164, y2: 116, wyj: 1 }] },
  { tlo: 15, ile: 14, czas: 180, drzwi: [40, 208], wyj: [440, 208], braun: [130, 150], n: { wspin: 1, strajk: 1, taran: 1 }, rada: 'KONTROLER ZAPOMINA O RESZCIE, GDY MA STRAJK NAD GŁOWĄ.',
    ter: [['b', 0, 208, 480, 24], ['c', 200, 160, 40, 48], ['b', 240, 160, 72, 10]], maszyny: [{ k: 'kontroler', x: 300, y: 208, x1: 256, x2: 326 }] },
  { tlo: 3, ile: 16, czas: 180, drzwi: [40, 112], wyj: [450, 212], braun: [346, 166], n: { piana: 2, taran: 1 }, rada: 'POD CHMURĄ ETS WSZYSCY ZASYPIAJĄ. NIECH SIĘ NAJPIERW ZBIORĄ, POTEM ICH OBUDŹ.',
    ter: [['b', 0, 112, 300, 12], ['b', 0, 212, 480, 20], ['c', 384, 132, 24, 80]], maszyny: [{ k: 'chmura', x: 140, y: 82, w: 110, h: 32 }] },
  { tlo: 13, w: 800, ile: 20, czas: 260, drzwi: [36, 108], wyj: [780, 164], braun: [390, 112], n: { kop: 1, laser: 1, schody: 1, strajk: 2, protest: 1, piana: 1 }, rada: 'OMIŃ ZUS, PRZETNIJ BETON, ZBUDUJ MOST. ZA KSEF CZEKA JESZCZE CHMURA.',
    ter: [['p', 0, 108, 260, 16], ['b', 0, 164, 420, 68], ['b', 484, 164, 316, 68], ['b', 300, 84, 20, 80]], woda: [[420, 64, 212]], maszyny: [{ k: 'zus', x: 180, y: 108, co: 2 }, { k: 'brama', x: 620, y: 164, h: 70 }, { k: 'chmura', x: 660, y: 134, w: 90, h: 32 }] },
];
// Kolejność to cyfry 1-8; laser i piana to pomoc Brauna w klikniętym miejscu, reszta to zadania dla podatnika.
const LEMINGI_ZADANIA = [
  { id: 'kop', n: 'KOPACZ', o: 'KOPIE W DÓŁ PRZEZ PRZEPISY' }, { id: 'taran', n: 'TARAN', o: 'PRZEBIJE NAJBLIŻSZĄ CEGŁĘ LUB PRZEPISY' },
  { id: 'schody', n: 'BUDOWNICZY', o: 'UKŁADA SCHODKI Z SEGREGATORÓW' }, { id: 'strajk', n: 'STRAJK', o: 'STOI I ZAWRACA INNYCH' },
  { id: 'protest', n: 'PROTEST', o: 'KOŃCZY STRAJK, PIANA DZIURAWI PRZEPISY' }, { id: 'wspin', n: 'WSPINACZKA', o: 'WEJDZIE NA NAJBLIŻSZĄ ŚCIANĘ' },
  { id: 'laser', n: 'LASER BRAUNA', o: 'TNIE WSZYSTKO, TAKŻE BETON [K]' }, { id: 'piana', n: 'PIANA BRAUNA', o: 'MIĘKKIE LĄDOWANIE, ROZWIEWA CHMURĘ [I]' },
];
const LEMINGI_C = 4, LEMINGI_UPADEK = 60, LEMINGI_PIANA = 720, LEMINGI_STOPNI = 12, LEMINGI_STOPIEN = 24; // kafel, bezpieczny upadek, trwanie piany, liczba schodków i czas jednego
const LEMINGI_PROG = [0.6, 0.75, 0.9]; // jaka część podatników ma wyjść na danej trudności
const LEMINGI_PRACA = ['kop', 'taran', 'schody'], LEMINGI_KONIEC = ['wolny', 'kolejka'];
const LEMINGI_PASEK = 244, lemingiPrzycisk = i => ({ x: 4 + i * 47, y: 246, w: 45, h: 23 }); // 8: od nowa albo dalej, 9: przyspieszenie

function lemingiStart(g) {
  const d = LEMINGI_POZIOMY[g.level], w = d.w || W, cw = w / LEMINGI_C, ch = Math.ceil(H / LEMINGI_C), mapa = new Uint8Array(cw * ch);
  for (const [mat, x, y, tw, th] of d.ter) for (let cy = y / 4; cy < (y + th) / 4; cy++) mapa.fill(' pcb'.indexOf(mat || ' '), Math.floor(cy) * cw + x / 4, Math.floor(cy) * cw + (x + tw) / 4);
  const n = {}; for (const z of LEMINGI_ZADANIA) n[z.id] = d.n[z.id] ? d.n[z.id] + (g.diff === 0 || (g.diff === 1 && z.id !== 'laser' && z.id !== 'piana') ? 1 : 0) : 0;
  g.lemingi = { d, w, cw, ch, mapa, n, t: 0, czas: d.czas * 60, co: Math.round(56 / TRUD[g.diff].rate), potrzeba: Math.ceil(d.ile * LEMINGI_PROG[g.diff]), wyszlo: 0, wolni: 0, straceni: 0,
    ludzie: [], piany: [], maszyny: (d.maszyny || []).map(o => ({ ...o, licz: 0, off: 0, d: 1 })), wyb: LEMINGI_ZADANIA.findIndex(z => n[z.id]), kur: { x: d.drzwi[0] + 50, y: d.drzwi[1] - 8 }, zmiany: [], pewny: 0, promien: null };
  g.cam = 0; g.player.hp = g.player.maxHp;
}
const lemingiMat = (m, cx, cy) => cx < 0 || cx >= m.cw ? 3 : cy < 0 || cy >= m.ch ? 0 : m.mapa[cy * m.cw + cx];
function lemingiUstaw(m, cx, cy, mat) { if (cx < 0 || cx >= m.cw || cy < 0 || cy >= m.ch) return; m.mapa[cy * m.cw + cx] = mat; m.zmiany.push([cx, cy]); }
const lemingiKol = x => Math.floor(x / LEMINGI_C);
// Winda: postój na dole, jazda, postój na górze, powrót; zwraca wysokość i fazę.
function lemingiWinda(o, t) {
  const jazda = o.y1 - o.y2, f = t % (400 + 2 * jazda);
  return f < 240 ? { y: o.y1, faza: 'dol' } : f < 240 + jazda ? { y: o.y1 - (f - 240), faza: 'jazda' } : f < 400 + jazda ? { y: o.y2, faza: 'gora' } : { y: o.y2 + (f - 400 - jazda), faza: 'powrot' };
}
const lemingiOtwarta = m => m.t % 500 >= 250;
const lemingiGrunt = (m, x, y) => lemingiMat(m, lemingiKol(x), y / 4) > 0 || m.maszyny.some(o => o.k === 'winda' && Math.abs(x - o.x) <= o.w / 2 && lemingiWinda(o, m.t).y === y);
const lemingiWolne = (m, cx, r) => !lemingiMat(m, cx, r) && !lemingiMat(m, cx, r - 1) && !lemingiMat(m, cx, r - 2); // mieści się tu człowiek stojący na wierszu r + 1

function lemingiOdpada(g, m, p, text) {
  p.st = 'kolejka'; p.t = 0; m.straceni++;
  g.events.push({ type: 'clank', text, x: p.x, y: p.y + 110 });
}
const lemingiMoze = (p, id) => !p.spi && p.ma !== id && (p.st === 'idzie' || LEMINGI_PRACA.includes(p.st) && p.st !== id || id === 'protest' && p.st === 'strajk');
// Podatnik pod celownikiem, który może przyjąć zadanie; protest najpierw szuka strajkujących.
function lemingiCel(m, id) {
  let cel = null, best = 18;
  for (const p of m.ludzie) {
    const r = Math.hypot(p.x - m.kur.x, p.y - 7 - m.kur.y), waga = r - (id === 'protest' && p.st === 'strajk' ? 12 : 0);
    if (r < 18 && waga < best && lemingiMoze(p, id)) { best = waga; cel = p; }
  }
  return cel;
}
// Otwór lasera: 32x24 px; przy ścianie dosuwa się do podłogi, żeby nie robić dziury pod nogami.
function lemingiOtwor(m, x, y) {
  const c = lemingiKol(x) - 4, cy = lemingiKol(y); let r = cy - 3;
  const bok = [c - 1, c + 8].filter(k => !lemingiMat(m, k, cy));
  for (const d of [0, 1, -1, 2, -2, 3, -3]) if (bok.some(k => !lemingiMat(m, k, r + d + 5) && lemingiMat(m, k, r + d + 6))) { r += d; break; }
  return { c, r, w: 8, h: 6 };
}
function lemingiBraun(g, m, id) {
  const { x, y } = m.kur, chmura = m.maszyny.find(o => o.k === 'chmura' && !o.off && x > o.x - 6 && x < o.x + o.w + 6 && y > o.y - 12 && y < o.y + o.h);
  let ok = false;
  if (m.n[id] > 0 && id === 'laser') {
    const o = lemingiOtwor(m, x, y);
    for (let i = 0; i < o.w; i++) for (let j = 0; j < o.h; j++) if (o.c + i >= 0 && o.c + i < m.cw && lemingiMat(m, o.c + i, o.r + j)) { lemingiUstaw(m, o.c + i, o.r + j, 0); ok = true; }
    if (ok) g.events.push({ type: 'laser' }, { type: 'pop', x, y });
  } else if (m.n[id] > 0 && chmura) { chmura.off = LEMINGI_PIANA; ok = true; g.events.push({ type: 'doused', text: 'POBUDKA!', x: chmura.x + chmura.w / 2, y: chmura.y + 60 }); }
  else if (m.n[id] > 0) {
    let r = lemingiKol(y); const c = lemingiKol(x);
    while (r > 0 && lemingiMat(m, c, r)) r--;
    while (r < m.ch && !lemingiMat(m, c, r)) r++;
    if (r < m.ch) { m.piany.push({ x, y: r * 4, t: LEMINGI_PIANA }); ok = true; g.events.push({ type: 'swing', foam: true, x, y: r * 4, dir: 1 }); }
  }
  if (!ok) { g.events.push({ type: 'empty' }); return; }
  m.n[id]--; m.promien = { id, x, y, t: 20 };
}
function lemingiUzyj(g, m) {
  const z = LEMINGI_ZADANIA[m.wyb]; if (!z) return;
  if (z.id === 'laser' || z.id === 'piana') return lemingiBraun(g, m, z.id);
  const p = m.n[z.id] > 0 && lemingiCel(m, z.id);
  if (!p) { g.events.push({ type: 'empty' }); return; }
  m.n[z.id]--; g.events.push({ type: 'tick' });
  if (z.id === 'taran' || z.id === 'wspin') p.ma = z.id; // czeka na pierwszą ścianę
  else { p.st = z.id; p.t = 0; p.ile = 0; }
}
// Koniec: kto nie wyszedł na czas, ten wraca do kolejki.
function lemingiZamknij(g, m) {
  for (const p of m.ludzie) if (!LEMINGI_KONIEC.includes(p.st) && p.st !== 'strajk') m.straceni++;
  m.straceni += m.d.ile - m.wyszlo; m.wyszlo = m.d.ile;
  lemingiCierpliwosc(g, m);
  if (m.wolni >= m.potrzeba) { g.player.hp = Math.max(1, g.player.hp); g.score += m.wolni * 100; clearLevel(g); }
  else lemingiPrzegrana(g);
}
function lemingiPrzegrana(g) { g.player.hp = 0; g.state = 'over'; g.events.push({ type: 'over' }); }
// Życie to cierpliwość: znika do zera dokładnie wtedy, gdy nie da się już uratować wymaganej liczby.
function lemingiCierpliwosc(g, m) { g.player.hp = Math.max(0, g.player.maxHp * (1 - m.straceni / (m.d.ile - m.potrzeba + 1))); }

function lemingiKlik(g, m, i) {
  if (i < 8) { if (m.n[LEMINGI_ZADANIA[i].id]) { m.wyb = i; g.events.push({ type: 'tick' }); } else g.events.push({ type: 'empty' }); }
  else if (i === 8) {
    if (m.wolni >= m.potrzeba) lemingiZamknij(g, m);
    else if (m.pewny) { lemingiStart(g); g.levelT = g.t; g.events.push({ type: 'whoosh' }); }
    else { m.pewny = 150; g.events.push({ type: 'tick' }); }
  }
}
function lemingiSteruj(g, m, inp) {
  m.pewny = Math.max(0, m.pewny - 1);
  if (inp.num && inp.num < 9) lemingiKlik(g, m, inp.num - 1);
  if (inp.swap) { // kolejne dostępne zadanie, na końcu „od nowa”
    do m.wyb = (m.wyb + 1) % 9; while (m.wyb < 8 && !m.n[LEMINGI_ZADANIA[m.wyb].id]);
    g.events.push({ type: 'tick' });
  }
  const k = m.kur, max = m.w - W;
  if (inp.mouse) {
    if (inp.mouse.y < LEMINGI_PASEK - 12) g.cam = clamp(g.cam + (inp.mouse.x < 24 ? -4 : inp.mouse.x > W - 24 ? 4 : 0), 0, max);
    k.x = inp.mouse.x + g.cam; k.y = inp.mouse.y;
  } else {
    m.rozped = inp.x || inp.y ? Math.min(5, (m.rozped || 1) + 0.15) : 1;
    k.x = clamp(k.x + inp.x * m.rozped, 2, m.w - 2); k.y = clamp(k.y + inp.y * m.rozped, 40, H - 4);
    g.cam = clamp(clamp(g.cam, k.x - W + 70, k.x - 70), 0, max);
    const p = !inp.x && !inp.y && m.wyb < 6 && lemingiCel(m, LEMINGI_ZADANIA[m.wyb].id);
    if (p) { k.x += clamp(p.x - k.x, -3, 3); k.y += clamp(p.y - 7 - k.y, -3, 3); }
  }
  m.nad = k.y >= LEMINGI_PASEK ? [...Array(10).keys()].find(i => { const b = lemingiPrzycisk(i); return k.x - g.cam >= b.x && k.x - g.cam < b.x + b.w; }) ?? -1 : -1;
  if (inp.hit) { if (k.y >= LEMINGI_PASEK) lemingiKlik(g, m, m.nad); else if (m.wyb === 8) lemingiKlik(g, m, 8); else lemingiUzyj(g, m); }
  else if (k.y < LEMINGI_PASEK && inp.laser) lemingiBraun(g, m, 'laser');
  else if (k.y < LEMINGI_PASEK && inp.foam && !m.pieni) lemingiBraun(g, m, 'piana');
  m.pieni = !!inp.foam;
}

function lemingiMaszyny(g, m) {
  m.piany = m.piany.filter(o => --o.t > 0);
  for (const o of m.maszyny) {
    if (o.off && --o.off === 0) g.events.push({ type: 'whoosh' });
    if (o.k === 'brama' && m.t % 500 === 250) g.events.push({ type: 'tick' });
    if (o.k !== 'kontroler') continue;
    o.zajety = m.ludzie.some(p => p.st === 'strajk' && Math.abs(p.x - o.x) < 64 && Math.abs(p.y - o.y) <= 56);
    if (o.zajety) continue;
    o.x += o.d * 0.3; if (o.x > o.x2 || o.x < o.x1) o.d = o.x > o.x2 ? -1 : 1;
  }
}
// Zwraca, czy ktoś albo coś zawraca idącego z x na nx.
function lemingiZawraca(g, m, p, nx) {
  const przed = o => (o.x - p.x) * p.d > 0 && (o.x - p.x) * p.d < 8 && Math.abs(o.y - p.y) <= 12;
  if (m.ludzie.some(o => o.st === 'strajk' && o !== p && przed(o))) return true;
  return m.maszyny.some(o => {
    if (o.k === 'brama') return !lemingiOtwarta(m) && p.y <= o.y && p.y > o.y - o.h && Math.abs(nx - o.x) < 5 && Math.abs(p.x - o.x) >= 5;
    if (o.k !== 'kontroler' || o.zajety || !przed(o)) return false;
    if (!(o.licz > m.t)) { o.licz = m.t + 120; g.events.push({ type: 'clank', text: 'KONTROLA!', x: o.x, y: o.y + 90 }); }
    return true;
  });
}
function lemingiIdzie(g, m, p) {
  const tasma = m.maszyny.find(o => o.k === 'tasma' && p.y === o.y && p.x >= o.x && p.x < o.x + o.w), v = p.d * 0.5 + (tasma ? tasma.v : 0), nx = p.x + v, r = p.y / 4 - 1, cx = lemingiKol(nx), pcha = v * p.d > 0;
  if (pcha && lemingiZawraca(g, m, p, nx)) { p.d = -p.d; return; }
  let h = 0; while (h < 3 && !lemingiWolne(m, cx, r - h)) h++;
  if (h > 2) { // ściana
    if (!pcha) return;
    const sam = p.ma; p.ma = null;
    if (sam === 'wspin') { p.st = 'wspin'; p.t = 0; }
    else if (sam === 'taran' && [0, 1, 2, 3].every(k => lemingiMat(m, cx, r - k) !== 3)) { p.st = 'taran'; p.t = 0; }
    else { p.ma = sam; p.d = -p.d; }
    return;
  }
  for (const o of m.maszyny) if (o.k === 'zus' && Math.abs(p.y - o.y) < 9 && (p.x < o.x) !== (nx < o.x)) {
    if (++o.licz % o.co === 0) { o.lapie = m.t + 40; return lemingiOdpada(g, m, p, 'SKŁADKA!'); }
  }
  p.x = nx; p.y -= h * 4;
  if (!h) for (let k = 0; k < 2 && !lemingiGrunt(m, p.x, p.y) && (lemingiGrunt(m, p.x, p.y + 4) || lemingiGrunt(m, p.x, p.y + 8)); k++) p.y += 4; // zejście po schodkach
  const winda = m.maszyny.find(o => o.k === 'winda' && p.y === o.y1 && Math.abs(p.x - o.x) < o.w / 2 && lemingiWinda(o, m.t).faza === 'dol');
  if (winda) { p.st = 'winda'; p.w = winda; p.cel = winda.x - 14 + p.id * 11 % 29; }
}
function lemingiPracuje(g, m, p) {
  const c = lemingiKol(p.x), r = p.y / 4;
  if (p.st === 'kop' && p.t % 8 === 0) {
    const mat = lemingiMat(m, c, r);
    if (mat !== 1 && mat !== 4) { p.st = 'idzie'; g.events.push({ type: 'clank', text: 'ZA TWARDE!', x: p.x, y: p.y + 100 }); return; }
    for (const k of [-1, 0, 1]) if ([1, 4].includes(lemingiMat(m, c + k, r)) && c + k >= 0) lemingiUstaw(m, c + k, r, 0);
    p.y += 4; g.events.push({ type: 'pew' });
  } else if (p.st === 'taran' && p.t % 6 === 0) {
    const kolumna = k => [1, 2, 3, 4].map(j => lemingiMat(m, c + p.d * k, r - j));
    if (kolumna(1).includes(3)) { p.st = 'idzie'; p.d = -p.d; g.events.push({ type: 'clank', text: 'ZA TWARDE!', x: p.x, y: p.y + 100 }); return; }
    if (![1, 2].some(k => kolumna(k).some(Boolean))) { p.st = 'idzie'; return; }
    for (const j of [1, 2, 3, 4]) if (lemingiMat(m, c + p.d, r - j)) lemingiUstaw(m, c + p.d, r - j, 0);
    p.x += 4 * p.d; g.events.push({ type: 'spritz' });
  } else if (p.st === 'schody' && p.t % LEMINGI_STOPIEN === 0) {
    const a = c + p.d, b = c + 2 * p.d;
    if (p.ile >= LEMINGI_STOPNI || !lemingiWolne(m, a, r - 1) || !lemingiWolne(m, b, r - 1) || !lemingiWolne(m, b, r - 2)) { p.st = 'idzie'; return; }
    lemingiUstaw(m, a, r - 1, 4); lemingiUstaw(m, b, r - 1, 4);
    p.ile++; p.x = b * 4 + 2; p.y -= 4; g.events.push({ type: 'tick' });
  } else if (p.st === 'protest' && p.t === 50) {
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (i * i + j * j < 15 && ![0, 3].includes(lemingiMat(m, c + i, r + j))) lemingiUstaw(m, c + i, r + j, 0);
    p.st = 'idzie'; g.events.push({ type: 'doused', text: 'PROTEST!', x: p.x, y: p.y + 40 }, { type: 'swing', foam: true, x: p.x, y: p.y + 30, dir: p.d });
  }
}
function lemingiCzlowiek(g, m, p) {
  p.t++; p.chod = (p.chod || 0) + 1;
  if (LEMINGI_KONIEC.includes(p.st)) return;
  const woda = m.d.woda?.some(([x, w, y]) => p.x >= x && p.x < x + w && p.y >= y);
  if (woda || p.y >= H - 8) return lemingiOdpada(g, m, p, 'UTONĄŁ W FORMULARZACH!');
  if (p.st === 'winda') {
    const o = lemingiWinda(p.w, m.t); p.y = o.y; p.x += clamp(p.cel - p.x, -0.5, 0.5);
    if (o.faza === 'gora') { p.st = 'idzie'; p.d = p.w.wyj; }
    return;
  }
  if (p.st === 'spada') {
    if (p.y % 4 || !lemingiGrunt(m, p.x, p.y)) { p.y += 2; return; }
    const miekko = m.piany.some(o => Math.abs(o.x - p.x) < 30 && Math.abs(o.y - p.y) < 13);
    if (p.y - p.od > LEMINGI_UPADEK && !miekko) return lemingiOdpada(g, m, p, 'WRACA DO KOLEJKI!');
    p.st = 'idzie'; return;
  }
  if (p.st === 'wspin') {
    p.y -= p.t % 2; if (p.y % 4) return;
    const r = p.y / 4 - 1, c = lemingiKol(p.x + p.d * 0.5);
    if (lemingiWolne(m, c, r)) { p.x += p.d * 0.5; p.st = 'idzie'; } else if (lemingiMat(m, lemingiKol(p.x), r - 3)) { p.st = 'spada'; p.od = p.y; p.d = -p.d; }
    return;
  }
  if (!lemingiGrunt(m, p.x, p.y)) { p.st = 'spada'; p.od = p.y; return; }
  // każdy zasypia trochę głębiej w chmurze, żeby tłum się nie zlał w jedną postać
  p.spi = m.maszyny.some(o => o.k === 'chmura' && !o.off && p.y > o.y && p.y <= o.y + o.h && p.x > o.x && p.x < o.x + o.w && (p.d > 0 ? p.x - o.x : o.x + o.w - p.x) > p.id * 6 % (o.w - 16));
  if (p.spi) return;
  if (p.st === 'idzie') lemingiIdzie(g, m, p); else lemingiPracuje(g, m, p);
  const [wx, wy] = m.d.wyj;
  if (p.st === 'idzie' && Math.abs(p.x - wx) < 5 && Math.abs(p.y - wy) < 9) { p.st = 'wolny'; p.t = 0; m.wolni++; g.score += 10; g.events.push({ type: 'coin' }); }
}
function lemingiKrok(g, m) {
  m.t++; m.czas--;
  if (m.wyszlo < m.d.ile && m.t >= 150 && (m.t - 150) % m.co === 0) { const [x, y, d = 1] = m.d.drzwi; m.ludzie.push({ id: m.wyszlo, typ: m.wyszlo++ % 4, x, y, d, st: 'idzie', t: 0, ma: null }); }
  lemingiMaszyny(g, m);
  for (const p of m.ludzie) lemingiCzlowiek(g, m, p);
  m.ludzie = m.ludzie.filter(p => !LEMINGI_KONIEC.includes(p.st) || p.t < (p.st === 'wolny' ? 30 : 90));
  lemingiCierpliwosc(g, m);
  if (m.straceni > m.d.ile - m.potrzeba) return lemingiPrzegrana(g);
  const zywi = m.ludzie.filter(p => !LEMINGI_KONIEC.includes(p.st));
  if (m.czas <= 0 || m.wyszlo === m.d.ile && zywi.every(p => p.st === 'strajk') && (m.wolni >= m.potrzeba || !zywi.length || !m.n.protest)) lemingiZamknij(g, m); // sami strajkujący: nie ma na co czekać
}

MINI.lemingi = {
  init: lemingiStart,
  step(g, inp) {
    lemingiSteruj(g, g.lemingi, inp);
    const m = g.lemingi; // restart podmienia stan
    if (m.promien && --m.promien.t <= 0) m.promien = null;
    m.szybko = (inp.jumpHeld && !(inp.y < 0)) || (inp.hitHeld && m.nad === 9);
    for (let i = m.szybko ? 4 : 1; i > 0 && g.state === 'play' && !g.cleared; i--) lemingiKrok(g, m);
  },
  draw: () => lemingiRysuj(), hud: () => lemingiHud(), cursor: 'none',
  thumb: [1, 150, 100, g => {
    g.level = 2; lemingiStart(g); const m = g.lemingi, inp = { x: 0, y: 0 };
    for (let i = 0; i < 900; i++) {
      for (const [id, x] of [['schody', 192], ['strajk', 150]]) { const p = m.n[id] > 1 && (id === 'schody' || m.n.schody < 2) && m.ludzie.find(p => p.st === 'idzie' && p.x >= x); if (p) { p.st = id; p.t = p.ile = 0; m.n[id]--; } }
      if (m.ludzie.some(p => p.ile > 9)) break;
      MINI.lemingi.step(g, inp);
    }
  }],
};

// --- rysowanie ---
let lemingiObraz = null; // teren na osobnym płótnie; po zmianie odświeżają się tylko ruszone kafle
function lemingiKafel(c, m, cx, cy) {
  const x = cx * 4, y = cy * 4, mat = lemingiMat(m, cx, cy), r = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(x + dx, y + dy, w, h); };
  c.clearRect(x, y, 4, 4); if (!mat) return;
  const gora = !lemingiMat(m, cx, cy - 1), dol = cy + 1 < m.ch && !lemingiMat(m, cx, cy + 1), lewo = !lemingiMat(m, cx - 1, cy), prawo = !lemingiMat(m, cx + 1, cy);
  if (mat === 1) { // ryza przepisów: kartki, wersy i paragrafy
    r(0, 0, 4, 4, cy % 2 ? '#e4d8b0' : '#d4c498'); r(0, 3, 4, 1, '#a89468');
    if ((cx * 5 + cy * 3) % 7 < 4) r(0, 1, 3, 1, '#9c8c68'); if ((cx * 7 + cy * 11) % 23 === 0) r(1, 0, 2, 3, '#c03038');
    if (gora) r(0, 0, 4, 1, '#fffbe8');
  } else if (mat === 2) { // cegła
    r(0, 0, 4, 4, (cx + (cy % 4 > 1 ? 2 : 0)) % 8 < 4 ? '#b45438' : '#a04830'); if (cy % 2) r(0, 3, 4, 1, '#54241c'); if ((cx + (cy % 4 > 1 ? 2 : 0)) % 4 === 0) r(0, 0, 1, 4, '#54241c');
    if (gora) r(0, 0, 4, 1, '#e88c68');
  } else if (mat === 3) { // beton z nitami
    r(0, 0, 4, 4, '#5c6470'); if ((cx * 13 + cy * 7) % 11 === 0) r(1, 1, 2, 1, '#48505c'); if (cx % 12 === 0) r(0, 0, 1, 4, '#3c444e'); if (cy % 8 === 4 && cx % 12 === 2) r(1, 1, 2, 2, '#8c98a4');
    if (gora) { r(0, 0, 4, 2, '#a8b4c0'); r(0, 2, 4, 1, '#3c444e'); }
  } else { const col = ['#d03840', '#3868b8', '#e0a020'][(cy + 99) % 3]; r(0, 0, 4, 4, col); r(0, 0, 4, 1, '#ffffff90'); if (cx % 2) r(1, 1, 2, 2, '#fff'); } // segregator
  for (const [jest, a] of [[gora && mat === 4, [0, -0, 4, 1]], [dol, [0, 3, 4, 1]], [lewo, [0, 0, 1, 4]], [prawo, [3, 0, 1, 4]]]) if (jest) r(...a, '#14121a');
}
function lemingiTeren(m) {
  if (lemingiObraz?.m !== m) { const cv = canvas(m.w, H); lemingiObraz = { m, cv, c: cv.getContext('2d') }; for (let cy = 0; cy < m.ch; cy++) for (let cx = 0; cx < m.cw; cx++) lemingiKafel(lemingiObraz.c, m, cx, cy); }
  for (const [x, y] of m.zmiany) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + dx >= 0 && x + dx < m.cw) lemingiKafel(lemingiObraz.c, m, x + dx, y + dy);
  m.zmiany.length = 0;
  return lemingiObraz.cv;
}
const lemingiLudki = new Map();
const LEMINGI_STROJE = [ // teczka, moherowy beret, kask, garnitur
  { k: '#3c6cb4', s: '#28344c', cz: '#6c4020' }, { k: '#4c8c5c', s: '#5c4438', cz: '#b85ca8' }, { k: '#f08028', s: '#34508c', cz: '#f8d030' }, { k: '#8c8c9c', s: '#4c4c5c', cz: '#2c2420' },
];
// Ludzik 9x14 rysowany raz na pozę i klatkę; punkt między stopami to (12, 22).
function lemingiLudek(typ, poza, k) {
  const key = typ + poza + k; if (lemingiLudki.has(key)) return lemingiLudki.get(key);
  const cv = canvas(24, 24), c = cv.getContext('2d', { willReadFrequently: true }), L = LEMINGI_STROJE[typ], r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(12 + x, 22 + y, w, h); };
  const siad = poza === 'kolejka' || poza === 'spi', y = siad ? 3 : 0, krok = [[-2, 1], [-1, 0], [1, -2], [0, -1]][k % 4];
  if (siad) { r(-2, -2, 6, 2, L.s); r(3, -2, 2, 2, '#14121a'); }
  else if (poza === 'spada') { r(-3, -3, 2, 3, L.s); r(2, -4, 2, 3, L.s); }
  else if (poza === 'idzie' || poza === 'wspin') { r(krok[0], -4, 2, 4, L.s); r(krok[1], -4, 2, 4, L.s); }
  else { r(-3, -4, 2, 4, L.s); r(1, -4, 2, 4, L.s); }
  r(-3, -9 + y, 6, 5, L.k); r(0, -9 + y, 1, 4, typ === 2 ? '#fff' : typ === 3 ? '#d02838' : '#ffffff50'); // tułów
  r(-2, -14 + y, 5, 5, '#f0b890'); r(1, -12 + y, 1, 1, '#14121a'); r(3, -12 + y, 1, 1, '#e09870'); // głowa i nos
  if (typ === 1) { r(-4, -16 + y, 8, 3, L.cz); r(-1, -17 + y, 2, 1, '#e08cd0'); } else if (typ === 2) { r(-3, -16 + y, 6, 3, L.cz); r(2, -14 + y, 3, 1, L.cz); } else r(-2, -15 + y, 5, 2, L.cz);
  if (typ === 3) r(0, -12 + y, 3, 1, '#14121a');
  const reka = '#f0b890';
  if (poza === 'strajk') { r(-6, -11, 2, 3, L.k); r(-6, -12, 2, 2, reka); r(4, -11, 2, 3, L.k); r(4, -12, 2, 2, reka); }
  else if (poza === 'protest') { r(3, -13 - k % 2 * 2, 2, 5, L.k); r(3, -15 - k % 2 * 2, 3, 3, '#fff'); r(-5, -9, 2, 3, L.k); }
  else if (poza === 'kop') { r(3, -8 + k % 2 * 2, 2, 7, '#8c5c30'); r(2, -2 + k % 2 * 2, 4, 3, '#c0c8d0'); }
  else if (poza === 'taran') { r(2, -9, 6 + k % 2, 4, '#d82830'); r(8 + k % 2, -8, 2, 2, '#fff'); }
  else if (poza === 'schody') { r(3, -8, 5, 2, L.k); r(5, -8 + k % 2, 4, 4, '#d03840'); }
  else if (poza === 'wspin') { r(3, -12 + k % 2 * 3, 3, 2, reka); r(3, -7 - k % 2 * 3, 3, 2, reka); }
  else if (poza === 'spada') { r(-5, -13, 2, 4, L.k); r(3, -13, 2, 4, L.k); }
  else r(-1 + krok[0] / 2, -8 + y, 2, 3, '#00000050');
  if ((typ === 0 || poza === 'kolejka') && !LEMINGI_PRACA.includes(poza)) { r(-7, -5, 5, 4, '#8c5428'); r(-6, -6, 2, 1, '#c89050'); }
  lemingiLudki.set(key, harden(cv)); return cv;
}
// Ikony zadań na pasku i nad głową czekającego; 14x12, środek w (x, y).
function lemingiIkona(id, x, y) {
  const r = (dx, dy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x) + dx, Math.round(y) + dy, w, h); };
  if (id === 'kop') { r(-1, -6, 2, 8, '#b07840'); r(-3, -6, 6, 2, '#b07840'); r(-3, 1, 6, 4, '#d0d8e0'); r(-1, 5, 2, 1, '#d0d8e0'); }
  if (id === 'taran') { r(-6, -3, 9, 6, '#d82830'); r(-5, -2, 7, 1, '#ff8878'); r(3, -1, 3, 2, '#fff'); r(6, -3, 1, 6, '#b45438'); }
  if (id === 'schody') for (let i = 0; i < 4; i++) { r(-7 + i * 3, 3 - i * 3, 5, 3, ['#d03840', '#3868b8', '#e0a020', '#48a058'][i]); r(-6 + i * 3, 4 - i * 3, 2, 1, '#fff'); }
  if (id === 'strajk') { r(-1, 0, 2, 6, '#b07840'); r(-7, -6, 14, 7, '#f4f0e0'); r(-5, -4, 10, 1, '#d02838'); r(-5, -2, 7, 1, '#d02838'); }
  if (id === 'protest') { for (const [a, b, s] of [[-7, 0, 5], [-3, -3, 7], [3, 1, 5], [-2, 2, 5]]) r(a, b, s, s, '#fff'); r(-1, -6, 3, 4, '#f0b890'); r(4, -5, 2, 2, '#c4d4e0'); }
  if (id === 'wspin') { r(3, -6, 4, 12, '#a04830'); r(-2, 2, 2, 4, '#3c6cb4'); r(-2, -2, 4, 4, '#3c6cb4'); r(0, -6, 3, 3, '#f0b890'); r(2, -3, 2, 1, '#f0b890'); }
  if (id === 'laser') { r(-7, -3, 5, 5, '#14121a'); r(-5, -1, 2, 2, '#ff5040'); r(-3, -1, 10, 3, '#ff2828'); r(-3, 0, 10, 1, '#fff4e0'); }
  if (id === 'piana') { r(-7, 2, 14, 4, '#c4d4e0'); for (const [a, b, s] of [[-6, -1, 5], [-2, -3, 6], [3, 0, 4]]) r(a, b, s, s, '#fff'); }
  if (id === 'nowa') { r(-5, -5, 9, 2, '#fff'); r(-5, -5, 2, 9, '#fff'); r(-5, 3, 9, 2, '#fff'); r(3, 0, 2, 5, '#fff'); r(1, -7, 2, 6, '#fff'); r(3, -5, 3, 2, '#fff'); }
  if (id === 'dalej' || id === 'szybko') for (const d of id === 'dalej' ? [-2] : [-6, 1]) for (let i = 0; i < 5; i++) r(d + i, -5 + i, 1, 10 - i * 2, id === 'dalej' ? '#80e070' : '#fff');
}
function lemingiRysujMaszyne(o, m, cam, r) {
  const x = Math.round(o.x) - cam, y = o.y;
  if (o.k === 'zus') { // budka nad przejściem i ręka po składkę
    r(x - 20, y - 50, 40, 32, '#14181c'); r(x - 18, y - 48, 36, 28, '#2c7048'); r(x - 18, y - 48, 36, 3, '#58a878'); r(x - 12, y - 32, 24, 11, '#101418'); r(x - 10, y - 30, 20, 7, '#ffe8a0');
    text(ctx, 'ZUS', x, y - 47, '#fff', 9, 'center'); for (const d of [-20, 17]) r(x + d, y - 18, 3, 18, '#1c3c2c');
    const h = o.lapie > m.t ? 14 : 3; r(x - 2, y - 20, 4, h, '#58a878'); r(x - 4, y - 20 + h, 8, 4, '#f0b890');
    text(ctx, o.licz % o.co === o.co - 1 ? '!' : '·', x + 26, y - 34, '#ff8070', 11, 'center');
  } else if (o.k === 'brama') {
    const ot = lemingiOtwarta(m), h = ot ? 12 : o.h, zostalo = ot ? 500 - m.t % 500 : 250 - m.t % 500;
    r(x - 7, y - o.h, 3, o.h, '#242c38'); r(x + 4, y - o.h, 3, o.h, '#242c38'); r(x - 4, y - o.h, 8, h, '#14181c'); for (let i = 2; i < h - 2; i += 6) { r(x - 3, y - o.h + i, 6, 4, i % 12 < 6 ? '#3c6cb8' : '#284880'); }
    r(x - 20, y - o.h - 2, 40, 16, '#14181c'); r(x - 18, y - o.h, 36, 12, ot ? '#206838' : '#8c2028'); text(ctx, 'KSeF', x, y - o.h - 2, '#fff', 8, 'center');
    r(x - 18, y - o.h + 14, Math.round(36 * zostalo / 250), 2, ot ? '#80e070' : '#ff8070');
  } else if (o.k === 'tasma') {
    for (let i = 0; i < o.w; i += 4) if (lemingiMat(m, (o.x + i) / 4, y / 4)) { r(x + i, y, 4, 8, '#18181c'); r(x + i, y + 1, 4, 5, '#484850'); if ((i + 400 - (calm ? 0 : Math.floor(m.t * 0.8))) % 16 < 4) r(x + i, y + 2, 3, 3, '#f2c230'); }
  } else if (o.k === 'winda') {
    const w = lemingiWinda(o, m.t); for (const d of [-o.w / 2, o.w / 2 - 2]) r(x + d, o.y2 - 30, 2, o.y1 - o.y2 + 30, '#3c444e80'); r(x - 1, o.y2 - 30, 1, w.y - o.y2 + 30, '#14121a');
    r(x - o.w / 2, w.y, o.w, 5, '#14121a'); r(x - o.w / 2 + 1, w.y + 1, o.w - 2, 2, '#f2c230');
    text(ctx, w.faza === 'powrot' ? '▼' : '▲', x, o.y2 - 34, w.faza === 'dol' ? '#80e070' : '#f2c230', 9, 'center');
  } else if (o.k === 'kontroler') {
    drawSmall({ ...fighter('kontroler', 0, 0), state: o.zajety ? 'idle' : 'walk', walk: m.t, t: m.t }, x, y, o.zajety ? -1 : o.d, 0.26);
    text(ctx, o.zajety ? '?' : '!', x, y - 54, o.zajety ? '#80e070' : '#ff8070', 12, 'center');
  } else if (o.k === 'chmura') {
    ctx.globalAlpha = o.off ? 0.15 : 0.8; const f = calm ? 0 : Math.round(Math.sin(clock / 30) * 2);
    for (const [col, k] of [['#3c4838', 0], ['#788868', 3]]) for (let i = 0; i < 6; i++) { const s = 20 + i % 3 * 5; r(x + i * (o.w - 26) / 5 + k, y + (i % 2) * 5 + f + k - 13, s - k * 2, s - 4 - k * 2, col); }
    ctx.globalAlpha = 1; text(ctx, 'ETS', x + o.w / 2, y - 11 + f, o.off ? '#90a080' : '#e0f0a0', 13, 'center');
    if (o.off) r(x, y - 16, Math.round(o.w * o.off / LEMINGI_PIANA), 2, '#fff');
  }
}
function lemingiRysuj() {
  const m = g.lemingi, cam = Math.round(g.cam), i0 = m.d.tlo, r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  drawBackdrop(PLAT_SCENE[i0], PLAT_SKY[i0][0], cam); r(-8, -8, W + 16, H + 16, '#0c0a1478');
  // drzwi urzędu i wyjście
  { const [x, y] = [m.d.drzwi[0] - cam, m.d.drzwi[1]], ot = m.t > 130 && m.wyszlo < m.d.ile; r(x - 16, y - 36, 32, 36, '#14121a'); r(x - 14, y - 34, 28, 34, '#8c8478'); r(x - 10, y - 25, 20, 25, ot ? '#140c14' : '#6c4828'); if (ot) r(x - 10, y - 25, 4, 25, '#8c5c34'); else r(x + 5, y - 13, 2, 3, '#f2c230'); text(ctx, 'URZĄD', x, y - 37, '#fff', 7, 'center'); }
  { const [x, y] = [m.d.wyj[0] - cam, m.d.wyj[1]], b = Math.sin(clock / 20) * 2; r(x - 15, y - 33, 30, 33, '#14121a'); r(x - 13, y - 31, 26, 31, '#58b0e8'); r(x - 13, y - 9, 26, 9, '#58b848'); r(x + 2, y - 27, 7, 7, '#ffe060'); r(x - 10, y - 22 + b / 2, 9, 3, '#fff'); r(x - 2, y - 9, 4, 9, '#e8d8a0'); }
  ctx.drawImage(lemingiTeren(m), -cam, 0);
  for (const [x, w, y] of m.d.woda || []) for (let i = 0; i < w; i += 8) { const f = calm ? 0 : Math.round(Math.sin(clock / 14 + i) * 1.5); r(x + i - cam, y + f, 8, H - y, '#4878a8'); r(x + i - cam, y + f, 8, 2, '#a8d0f0'); r(x + i - cam + (i % 16 ? 1 : 2), y + 5 + f, 5, 4, '#f4f0e0'); r(x + i - cam + 3, y + 6 + f, 3, 1, '#9c8c68'); }
  for (const o of m.maszyny) if (o.k !== 'chmura') lemingiRysujMaszyne(o, m, cam, r);
  text(ctx, 'WOLNOŚĆ', Math.min(m.d.wyj[0], m.w - 29) - cam, m.d.wyj[1] - 46 + Math.sin(clock / 20) * 2, '#ffd840', 8, 'center'); // nad terenem
  // Braun na balkonie
  const bx = m.d.braun[0] - cam, by = m.d.braun[1], ps = m.promien, strona = (ps ? ps.x : m.kur.x) < m.d.braun[0] ? -1 : 1;
  r(bx - 20, by, 40, 5, '#14121a'); r(bx - 19, by + 1, 38, 2, '#c8a050'); drawSmall({ ...g.player, state: ps ? (ps.id === 'laser' ? 'laser' : 'foam') : 'idle', t: ps ? LASER_ON + 2 : clock, flash: 0 }, bx, by, strona, 0.32);
  for (let i = -18; i < 20; i += 6) r(bx + i, by - 10, 1, 10, '#c8a050'); r(bx - 19, by - 11, 38, 2, '#f0d080');
  for (const o of m.piany) { const k = Math.min(1, o.t / 200), x = o.x - cam; for (let i = -4; i < 5; i++) { const s = Math.round((9 - Math.abs(i)) * (0.5 + 0.5 * k)); r(x + i * 6 - 3, o.y - s, 8, s, '#c4d4e0'); r(x + i * 6 - 2, o.y - s, 6, s - 2, '#fff'); } r(x - 20, o.y + 3, Math.round(40 * o.t / LEMINGI_PIANA), 2, '#80e8ff'); }
  const zad = LEMINGI_ZADANIA[m.wyb], cel = zad && m.wyb < 6 && m.n[zad.id] > 0 && m.nad < 0 && lemingiCel(m, zad.id);
  for (const p of m.ludzie) {
    const x = Math.round(p.x) - cam, y = Math.round(p.y); if (x < -20 || x > W + 20) continue;
    const poza = p.spi ? 'spi' : p.st === 'winda' ? 'stoi' : p.st === 'wolny' ? 'strajk' : p.st, k = ['idzie', 'wspin', 'kop', 'taran', 'schody', 'protest'].includes(poza) ? (p.chod >> 3) % 4 : 0;
    ctx.save(); ctx.translate(x, y - (p.st === 'wolny' ? p.t >> 1 : 0)); if (p.d < 0) ctx.scale(-1, 1); if (LEMINGI_KONIEC.includes(p.st)) ctx.globalAlpha = Math.max(0, 1 - p.t / (p.st === 'wolny' ? 30 : 90)); ctx.drawImage(lemingiLudek(p.typ, poza, k), -12, -22); ctx.restore();
    if (p.st === 'strajk') { r(x - 11, y - 29, 22, 10, '#14121a'); r(x - 10, y - 28, 20, 8, '#f4f0e0'); text(ctx, 'NIE!', x, y - 31, '#ff5048', 7, 'center'); }
    if (p.ma) lemingiIkona(p.ma, x, y - 24); if (p.spi && (clock + p.id * 17) % 90 < 50) text(ctx, 'z', x + 5, y - 24 - (clock + p.id * 17) % 90 / 8, '#c8d8ff', 7, 'center');
    if (p === cel) for (const [a, b] of [[-9, -20], [5, -20], [-9, 0], [5, 0]]) { r(x + a, y + b, 4, 1, '#ffd840'); r(x + (a < 0 ? a : a + 3), y + (b ? b : b - 3), 1, 4, '#ffd840'); }
  }
  for (const o of m.maszyny) if (o.k === 'chmura') lemingiRysujMaszyne(o, m, cam, r);
  if (ps) { // promień z opaski albo strumień z gaśnicy
    const ex = bx + strona * 2, ey = by - 33, laser = ps.id === 'laser';
    for (const [w, col] of laser ? [[9, '#ff101050'], [5, '#ff2828'], [2, '#fff4e0']] : [[7, '#c4d4e0a0'], [4, '#fff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ex, laser ? ey : ey + 9); ctx.lineTo(ps.x - cam, ps.y); ctx.stroke(); }
  }
  // celownik; laser pokazuje od razu, co wytnie
  const kx = Math.round(m.kur.x) - cam, ky = Math.round(m.kur.y);
  if (m.nad < 0 && zad?.id === 'laser' && m.n.laser) { const o = lemingiOtwor(m, m.kur.x, m.kur.y); ctx.strokeStyle = '#ff4038'; ctx.lineWidth = 1; ctx.strokeRect(o.c * 4 - cam + 0.5, o.r * 4 + 0.5, 31, 23); }
  for (const [s, col] of [[1, '#14121a'], [0, cel || m.wyb > 5 ? '#ffd840' : '#fff']]) for (const [a, b, w, h] of [[-8, 0, 5, 1], [4, 0, 5, 1], [0, -8, 1, 5], [0, 4, 1, 5]]) r(kx + a - s, ky + b - s, w + s * 2, h + s * 2, col);
}
function lemingiHud() {
  const m = g.lemingi, r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  text(ctx, tr('WOLNI ') + m.wolni + '/' + m.potrzeba, 48, 22, m.wolni >= m.potrzeba ? '#80e070' : '#fff', 9); text(ctx, tr('ZOSTAŁO ') + (m.d.ile - m.wolni - m.straceni), 120, 22, '#c8c0d0', 8);
  text(ctx, tr('CZAS ') + clockText(Math.ceil(m.czas / 60)), 48, 35, m.czas < 1200 && clock % 30 < 15 ? '#ff6050' : '#fff', 9);
  // mędrzec z radą
  r(214, 37, 262, 27, '#c8a050'); r(209, 48, 6, 4, '#c8a050'); r(215, 38, 260, 25, '#1c1826');
  wrapText(tr(m.d.rada), 44).forEach((s, i) => text(ctx, s, 219, 37 + i * 12, '#fff', 8));
  ctx.save(); ctx.beginPath(); ctx.rect(184, 18, 30, 46); ctx.clip(); drawSmall({ ...fighter('hero', 0, 0), variant: 2, t: clock }, 198, 64, 1, 0.33); ctx.restore();
  // pasek zadań
  const nad = m.nad >= 0 ? m.nad : m.wyb, z = LEMINGI_ZADANIA[nad], dalej = m.wolni >= m.potrzeba;
  r(0, 232, W, 38, '#14121ae8'); r(0, 232, W, 1, '#f2c230');
  text(ctx, z ? z.n : nad === 9 ? 'SZYBCIEJ' : dalej ? 'DALEJ' : 'OD NOWA', 6, 231, '#ffd840', 9); text(ctx, z ? z.o : nad === 9 ? 'PRZYTRZYMAJ [L]' : dalej ? 'WYSTARCZY, KOŃCZYMY POZIOM' : m.pewny ? 'NA PEWNO? JESZCZE RAZ' : 'ZACZNIJ POZIOM OD POCZĄTKU', 474, 232, '#e8e0f0', 8, 'right');
  for (let i = 0; i < 10; i++) {
    const b = lemingiPrzycisk(i), t = LEMINGI_ZADANIA[i], n = t ? m.n[t.id] : 1, on = i === m.wyb || i === 9 && m.szybko;
    r(b.x, b.y, b.w, b.h, on ? '#ffd840' : i === m.nad ? '#c8c0d0' : '#484454'); r(b.x + 1, b.y + 1, b.w - 2, b.h - 2, i === 8 && m.pewny ? '#a02030' : on ? '#6c2438' : '#26222e');
    if (!n) ctx.globalAlpha = 0.25;
    lemingiIkona(t ? t.id : i === 9 ? 'szybko' : dalej ? 'dalej' : 'nowa', b.x + 20, b.y + 12);
    if (t) { text(ctx, String(i + 1), b.x + 1, b.y - 1, '#b0a8c0', 7); text(ctx, String(n), b.x + b.w - 1, b.y + 5, '#fff', 10, 'right'); }
    ctx.globalAlpha = 1;
  }
  if (m.w > W) { r(184, 227, 112, 4, '#14121a'); r(185 + Math.round(110 * g.cam / m.w), 228, Math.round(110 * W / m.w), 2, '#ffd840'); }
}
