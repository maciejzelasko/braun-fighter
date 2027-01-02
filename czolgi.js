// Wóz bojowy: widok z góry, kolumny danin jadą po planszy. Nie ma czego bronić, liczy się rozbicie kolumn.
// Siatka 40x16 pól po 12 px, pojazd zajmuje 2x2 pola i jeździ po liniach siatki („węzłach”). Logika bez DOM.
const CZOLGI_P = 12, CZOLGI_SZ = 40, CZOLGI_WY = 16, CZOLGI_Y = 51; // pole, wymiary, góra planszy na ekranie
const CZOLGI_D = [[1, 0], [0, 1], [-1, 0], [0, -1]], CZOLGI_ODSTEP = 26;
// hp, v: tempo, cd: odstęp strzałów, seria: pocisków na raz, dmg
const CZOLGI_WOZY = {
  pit: { napis: 'PIT', hp: 1, v: 0.75, cd: 75, dmg: 9, pkt: 100 },
  cit: { napis: 'CIT', hp: 2, v: 0.65, cd: 70, dmg: 10, pkt: 150 },
  zus: { napis: 'ZUS', hp: 3, v: 0.42, cd: 150, seria: 5, dmg: 6, pkt: 250 }, // pancerz z przodu, od tyłu podwójnie
  ksef: { napis: 'KSEF', hp: 2, v: 0.7, cd: 65, dmg: 10, pkt: 250 }, // cała kolumna przeskakuje między terminalami
  ets: { napis: 'ETS', hp: 2, v: 0.6, cd: 75, dmg: 10, pkt: 250 }, // chmury za ogonem łykają pianę i spowalniają; laser je dolicza
  vat: { napis: 'VAT', hp: 2, v: 0.7, cd: 70, dmg: 10, pkt: 200 }, // rozpada się na dwa małe
  lad: { napis: 'ŁAD', hp: 2, v: 0.55, cd: 75, dmg: 10, pkt: 250 }, // sieje zarośla i w nich zdrowieje
  safe: { napis: 'SAFE', hp: 2, v: 0.6, cd: 70, dmg: 11, pkt: 350 }, // póki jedzie na czele, cała kolumna ma tarczę na raty
  mini: { napis: '', hp: 1, v: 1.05, cd: 90, dmg: 7, pkt: 50 },
  lok: { napis: 'ZUS', hp: 15, v: 1.05, cd: 130, seria: 4, dmg: 8, pkt: 3000 },
  wagon: { napis: 'ZUS', hp: 3, v: 1, cd: 260, dmg: 6, pkt: 200 },
};
// Znak = 2x2 pola: c akta, n u l p połówki akt (góra, dół, lewa, prawa), # beton, X budynek, ~ woda, i lód, t krzaki,
// o beczka z proszkiem, k terminal KSeF, S start, cyfry: wjazdy na brzegu. fale: [wjazd, czoło, wagony...]
const CZOLGI_POZIOMY = [
  { tlo: 0, rada: 'ROZBIJ OGON, POTEM CZOŁO: CAŁA KOLUMNA DAJE ULEPSZENIE', mapa: [
    `X..................2`,
    `..cc.cc.cccc.cc.cc..`,
    `..cc.l........p.cc..`,
    `1....l..cXXc..p.....`,
    `........cXXc.......3`,
    `..cc.l........p.cc..`,
    `..cc.cc.c..c.cc.cc..`,
    `.........S..........`],
    fale: [[2, 'cit', 'pit', 'pit'], [1, 'cit', 'pit', 'pit', 'pit'], [3, 'cit', 'cit', 'pit', 'pit'], [1, 'cit', 'pit', 'pit', 'pit', 'pit']] },
  { tlo: 1, rada: 'ZUS MA PANCERZ Z PRZODU, ZAJEDŹ GO Z BOKU ALBO OD TYŁU', mapa: [
    `X.....~..cc.~......2`,
    `..cc..~.cc..~..cc...`,
    `..c...~.....~...c...`,
    `1.......ucu.........`,
    `..c...~.....~...c..3`,
    `...c..~.cnc.~..c....`,
    `.cc.........c...cc..`,
    `...S..~..c..~......4`],
    fale: [[2, 'zus', 'pit', 'pit'], [1, 'cit', 'pit', 'pit', 'pit'], [3, 'zus', 'cit', 'pit'], [4, 'zus', 'zus', 'pit']] },
  { tlo: 2, rada: 'KSEF ZNIKA: CZEKAJ PRZY TERMINALU, KTÓRY MIGA. LASER TNIE BETON', mapa: [
    `X....#....#....k....`,
    `.##..#.cc.#..#....c.`,
    `.#k....##....#.cc.#.`,
    `.#..#..k...#.......2`,
    `1......####...##.k..`,
    `.cc.#.......#..#..#.`,
    `.#..#.#cc#..#.....c.`,
    `...S..#..#....cc....`],
    fale: [[2, 'ksef', 'pit', 'pit', 'pit'], [1, 'zus', 'zus', 'cit'], [2, 'ksef', 'ksef', 'ksef', 'ksef'], [1, 'ksef', 'zus', 'zus', 'ksef']] },
  { tlo: 1, pociag: true, rada: 'STRZEL W ZWROTNICĘ, POCIĄG STANIE NA BOCZNICY I OTWORZY KOCIOŁ', mapa: [
    `X..................1`,
    `....................`,
    `.c.cc.c.c.c.c.cc..c.`,
    `.c.c............c.c.`,
    `.c....~.#.#.~.c...c.`,
    `.c.cc.c.c.c.c.cc..c.`,
    `....................`,
    `2..S................`],
    fale: [] },
  { tlo: 3, korwin: true, rada: 'ZA ETS CIĄGNĄ SIĘ CHMURY, BIJ Z BOKU. LASER GO DOŁADOWUJE. BECZKI WYBUCHAJĄ', mapa: [
    `X...o....cc....o...2`,
    `.cc..cc......cc..cc.`,
    `.c...#..o..o..#...c.`,
    `1..o.#..####..#.o...`,
    `.....c........c....3`,
    `.cc....o.cc.o....cc.`,
    `.c..cc........cc..c.`,
    `....S....cc.........`],
    fale: [[2, 'ets', 'pit', 'pit', 'pit'], [1, 'ets', 'ets', 'ets', 'ets'], [3, 'zus', 'zus', 'ets'], [2, 'ets', 'ets', 'cit', 'cit', 'ets']] },
  { tlo: 4, rada: 'NA LODZIE ŚLISKO, A VAT ROZPADA SIĘ NA DWA MAŁE', mapa: [
    `X....iiiiii........2`,
    `.cc..iiiiii..cc.cc..`,
    `.c..iii##iii..c..c..`,
    `1...ii.cc.ii........`,
    `...iii.cc.iii......3`,
    `.c..iii##iii..c..c..`,
    `.cc..iiiiii..cc.cc..`,
    `..S..iiiiii.........`],
    fale: [[2, 'vat', 'vat', 'pit'], [3, 'cit', 'vat', 'vat', 'pit'], [1, 'vat', 'vat', 'vat', 'vat'], [3, 'vat', 'vat', 'vat', 'vat']] },
  { tlo: 0, korwin: true, rada: 'ŁAD ZDROWIEJE W ZAROŚLACH, PIANA JE KŁADZIE. TY TEŻ SIĘ W NICH SCHOWASZ', mapa: [
    `X..tt...c..c..tt...2`,
    `.cttc..tttt..ccttc..`,
    `.ct...ctttt...c.tt..`,
    `1..tt...##...tt....3`,
    `..ttt.c....c.ttt....`,
    `.c..c.tttttt..c..cc.`,
    `.cc...cttttc...tt...`,
    `...S.....~~....tt..4`],
    fale: [[2, 'lad', 'pit', 'pit', 'pit'], [1, 'lad', 'lad', 'lad'], [4, 'vat', 'vat', 'vat'], [3, 'lad', 'lad', 'zus', 'lad', 'lad'], [1, 'zus', 'lad', 'vat', 'vat', 'lad']] },
  { tlo: 2, korwin: true, rada: 'SAFE NA CZELE ZBROI CAŁĄ KOLUMNĘ: NAJPIERW CZOŁO ALBO LASER', mapa: [
    `X....c...k...c.....2`,
    `.##.cc.#...#.cc.##..`,
    `.#...............#..`,
    `1..#..o.~~~.o..#....`,
    `...#....~~~....#...3`,
    `.#....c.....c....#..`,
    `.##.cc.#...#.cc.##..`,
    `....k....S....k.....`],
    fale: [[2, 'safe', 'pit', 'cit', 'pit'], [1, 'safe', 'zus', 'zus'], [3, 'ksef', 'vat', 'vat', 'ksef'], [2, 'safe', 'ets', 'vat', 'cit', 'zus'], [1, 'safe', 'safe', 'safe', 'safe']] },
  { tlo: 3, twierdza: true, korwin: true, rada: 'ZATRZYMAJ KURIERÓW Z RATAMI, A SEJF SIĘ OTWORZY', mapa: [
    `X...c...t..t...c...2`,
    `.cc...c......c..cc..`,
    `.c..#..........#.c..`,
    `1...#...XXXX...#....`,
    `..c.....XXXX.....c.3`,
    `.cc.#..........#.cc.`,
    `......c......c......`,
    `4...c...tS.t...c....`],
    fale: [] },
];

const czolgiPole = (c, x, y) => c.pola[y]?.[x] ?? 'X';
// Pudełko pojazdu (22 px) na planszy: żadne z pól pod spodem nie może być przeszkodą.
function czolgiWolne(c, x, y) {
  for (let j = Math.floor((y - 11) / 12); j <= Math.floor((y + 10.99) / 12); j++) for (let i = Math.floor((x - 11) / 12); i <= Math.floor((x + 10.99) / 12); i++) if ('c#X~o'.includes(czolgiPole(c, i, j))) return false;
  return true;
}
const czolgiWezel = (c, i, j) => i > 0 && j > 0 && i < CZOLGI_SZ && j < CZOLGI_WY && czolgiWolne(c, i * 12, j * 12);
// Odległości od celów (węzły [i, j]) po przejezdnych węzłach; pamiętane, dopóki plansza się nie zmieni.
function czolgiDroga(c, cele, linia = '') { // linia: węzły „i,j” pod lufą gracza, które czoło woli ominąć
  const klucz = cele.join(';') + linia;
  if (c.drogi.size > 150) c.drogi.clear();
  if (c.drogi.has(klucz)) return c.drogi.get(klucz);
  const d = new Int16Array(CZOLGI_SZ * (CZOLGI_WY + 1)).fill(-1), lista = [];
  for (const [i, j] of cele) { const k = i + j * CZOLGI_SZ; if (d[k] < 0) { d[k] = 0; lista.push(k); } }
  for (const k of lista) { const i = k % CZOLGI_SZ, j = (k - i) / CZOLGI_SZ; for (const [a, b] of CZOLGI_D) { const n = k + a + b * CZOLGI_SZ; if (d[n] === -1 && !(linia && linia.includes(';' + (i + a) + ',' + (j + b) + ';')) && czolgiWezel(c, i + a, j + b)) { d[n] = d[k] + 1; lista.push(n); } } }
  c.drogi.set(klucz, d);
  return d;
}
const czolgiU = (d, i, j) => d[i + j * CZOLGI_SZ] ?? -1;
const czolgiNaWezel = (c, o) => { // najbliższy przejezdny węzeł
  let best = null, bd = 1e9;
  for (let j = Math.floor(o.y / 12) - 1; j < o.y / 12 + 2; j++) for (let i = Math.floor(o.x / 12) - 1; i < o.x / 12 + 2; i++) { const d = Math.hypot(i * 12 - o.x, j * 12 - o.y); if (d < bd && czolgiWezel(c, i, j)) { bd = d; best = [i, j]; } }
  return best || [Math.round(o.x / 12), Math.round(o.y / 12)];
};
function czolgiZmien(c, i, j, ch) { c.pola[j][i] = ch; c.wersja++; c.drogi.clear(); }
const czolgiNapis = (g, text, x, y, col = '#ffd840', n = '') => g.events.push({ type: 'napis', text, n, x, y: Math.max(CZOLGI_Y + 12, y + CZOLGI_Y - 24), col });
const czolgiDmg = g => (g.hot ? 2 : 1) / TRUD[g.diff].hp;

function czolgiInit(g) {
  const o = CZOLGI_POZIOMY[g.level], p = g.player, moc = g.czolgi?.moc || { sikawka: 0, beton: 0, tarcza: 0 };
  const c = g.czolgi = { moc, pola: Array.from({ length: CZOLGI_WY }, () => Array(CZOLGI_SZ).fill('.')), wersja: 1, drogi: new Map(), wjazdy: {}, portale: [], kolumny: [], strzaly: [], chmury: [], dary: [], fala: 0, czekaj: 200, zalegle: 0, nagroda: 0, dir: 3, przerwa: 0, promien: null, slizg: 0, bezruch: 0, korwin: null, zwrotnica: 0, lok: null, twierdza: null, jedzie: false };
  o.mapa.forEach((rzad, y) => [...rzad].forEach((ch, x) => {
    const i = x * 2, j = y * 2, at = { x: i * 12 + 12, y: j * 12 + 12 }, half = { n: [0, 1], u: [2, 3], l: [0, 2], p: [1, 3] }[ch];
    if (ch === 'S') Object.assign(p, at);
    else if (/\d/.test(ch)) c.wjazdy[ch] = { ...at, dir: !x ? 0 : x === 19 ? 2 : y ? 3 : 1 };
    else for (let k = 0; k < 4; k++) c.pola[j + (k >> 1)][i + k % 2] = half ? half.includes(k) ? 'c' : '.' : ch;
    if (ch === 'k') c.portale.push(at);
  }));
  p.safe = 60;
  if (o.korwin) c.korwin = { x: p.x, y: p.y, dir: 3, cd: 120, out: 0, cel: null };
  if (o.pociag) {
    c.lok = czolgiKolumna(g, ['lok', 'wagon', 'wagon', 'wagon', 'wagon'], { x: 5 * 12, y: 13 * 12, dir: 3 });
    c.lok.tor = true; c.lok.ladunek = 0;
    g.boss = Object.assign(c.lok.wozy[0], { kind: 'pociag' });
  }
  if (o.twierdza) g.boss = c.twierdza = { kind: 'twierdza', x: 240, y: 96, hp: 12, maxHp: 12, raty: 2, t: 0, cd: 120, flash: 0, prog: 8 };
  if (g.boss) { g.events.push({ type: 'boss', kind: g.boss.kind }); c.dary.push({ typ: 'grochowka', x: p.x + 48, y: p.y, t: 1e9 }); }
}
function czolgiKolumna(g, sklad, w) {
  const c = g.czolgi, d = CZOLGI_D[w.dir];
  const k = { typ: sklad[0], dir: w.dir, acc: 0, stoi: 0, slad: [{ x: w.x - (sklad[0] === 'lok' ? 0 : d[0] * 24), y: w.y - (sklad[0] === 'lok' ? 0 : d[1] * 24), dir: w.dir }], cel: null, celT: 0, seria: 0, czysto: sklad.length > 1, dlugosc: sklad.length, skok: 300, t: 0 };
  k.wozy = sklad.map(typ => { const hp = CZOLGI_WOZY[typ].hp; return { typ, hp, maxHp: hp, flash: 0, raty: 2, ratyT: 0, cd: 60 + Math.random() * 60, lufa: 0, reszta: 0, x: -99, y: -99, dir: w.dir, widac: false }; });
  c.kolumny.push(k); czolgiUstaw(k);
  return k;
}
function czolgiUstaw(k) { // wagony jadą po śladzie czoła; czego ślad jeszcze nie sięga, to dopiero wjeżdża
  k.wozy.forEach((o, i) => { const s = k.slad[k.slad.length - 1 - i * CZOLGI_ODSTEP]; o.widac = !!s; if (s) Object.assign(o, { x: s.x, y: s.y, dir: s.dir }); });
  if (k.slad.length > 1200) k.slad.splice(0, 800);
}
function czolgiBoli(g, dmg) {
  const c = g.czolgi, p = g.player;
  if (p.safe > 0 || g.state !== 'play') return;
  p.safe = 40;
  if (c.moc.tarcza) { c.moc.tarcza--; g.events.push({ type: 'clank', text: 'TARCZA!', x: p.x, y: p.y + CZOLGI_Y + 120 }); return; }
  hurtArcade(g, dmg);
}

// --- trafienia ---
function czolgiTraf(g, k, o, dmg, dir, laser) {
  const c = g.czolgi, i = k.wozy.indexOf(o), typ = o.typ;
  const brzdek = text => { o.flash = 3; g.events.push({ type: 'tick' }); if (c.brzdek !== text || g.t > c.brzdekT) { czolgiNapis(g, text, o.x, o.y, '#c8d0b8'); c.brzdek = text; c.brzdekT = g.t + 50; } };
  if (typ === 'lok') {
    if (!k.stoi) return brzdek('KOCIOŁ ZAMKNIĘTY!');
  } else if (typ === 'zus' && !laser) {
    if ((dir + 2) % 4 === o.dir) return brzdek('PANCERZ Z PRZODU!');
    if (dir === o.dir) { dmg *= 2; if (o.hp > dmg) czolgiNapis(g, 'OD TYŁU!', o.x, o.y); }
  } else if (typ === 'ets' && laser) {
    o.hp = Math.min(o.maxHp, o.hp + 1); czolgiChmura(c, o.x, o.y); czolgiNapis(g, 'OPŁATA ZA EMISJĘ!', o.x, o.y); return;
  }
  if (k.typ === 'safe' && o.raty > 0) {
    o.raty = laser ? 0 : o.raty - 1; o.ratyT = 0; o.flash = 3; g.events.push({ type: 'tick' });
    if (!laser) return;
  }
  o.hp -= dmg; o.flash = 6;
  if (o.hp > 0.01) { g.events.push({ type: 'bosshit', x: o.x, y: o.y + CZOLGI_Y }); if (typ === 'lok') czolgiKociol(g, k, dmg); return; }
  o.hp = 0; g.events.push({ type: 'pop', x: o.x, y: o.y + CZOLGI_Y });
  g.score += CZOLGI_WOZY[typ].pkt;
  if (typ === 'lok') { g.events.push({ type: 'boom', x: o.x, y: o.y + CZOLGI_Y + 30 }); clearLevel(g); return; }
  if (k.tor) return; // rozbity wagon zostaje w składzie jako wrak
  const koniec = i === k.wozy.length - 1, dalej = k.wozy.splice(i).slice(1);
  if (koniec && i > 0) { // zbieranie od ogona: zwrot rośnie, kolumna jedzie dalej w szyku
    k.seria++; g.score += 100 * k.seria; g.energy = Math.min(100, g.energy + 8);
    czolgiNapis(g, 'ZWROT PODATKU X', o.x, o.y, '#80e070', k.seria);
  } else if (koniec && k.czysto) { c.dary.push({ typ: czolgiNagroda(c), x: o.x, y: o.y, t: 1200 }); czolgiNapis(g, 'CAŁA KOLUMNA!', o.x, o.y, '#80e070'); }
  else if (Math.random() < 0.12) c.dary.push({ typ: 'kielbasa', x: o.x, y: o.y, t: 900 });
  if (!koniec) { // reszta traci dowódcę: chwilę stoi, potem ucieka do wjazdu i wraca jako zaległości
    k.czysto = false;
    czolgiNapis(g, i ? 'ODCZEPIONE!' : 'KOLUMNA W ROZSYPCE!', o.x, o.y, '#80e8ff');
    for (const w of dalej) {
      if (!w.widac) { if (!k.ostatnia) c.zalegle++; continue; }
      const n = czolgiKolumna(g, [w.typ], w);
      Object.assign(n.wozy[0], w, { lufa: 0, reszta: 0, flash: 0 });
      Object.assign(n, { stoi: 150, ucieka: true, czysto: false, ostatnia: k.ostatnia, slad: [{ x: w.x, y: w.y, dir: w.dir }] });
    }
  }
  if (!k.wozy.length) c.kolumny = c.kolumny.filter(n => n !== k);
  if (typ === 'vat') for (const s of [0, 2]) { // dwa małe rozjeżdżają się w przód i w tył: w bok mogłyby ruszyć spoza węzła
    const n = czolgiKolumna(g, ['mini'], { x: o.x, y: o.y, dir: (o.dir + s) % 4 });
    n.slad = [{ x: o.x, y: o.y, dir: n.dir }]; n.czysto = false; n.stoi = 20; czolgiUstaw(n);
  }
}
function czolgiNagroda(c) {
  const { moc } = c;
  for (;;) {
    const typ = ['sikawka', 'tarcza', 'beton', 'grochowka', 'kielbasa'][c.nagroda++ % 5];
    if (!(typ === 'sikawka' && moc.sikawka > 1 || typ === 'beton' && moc.beton || typ === 'tarcza' && moc.tarcza > 1)) return typ;
  }
}
function czolgiKociol(g, k, dmg) { // po pięciu trafieniach kocioł się domyka i trzeba wykoleić skład jeszcze raz
  k.ladunek += dmg;
  if (k.ladunek < 5) return;
  const o = k.wozy[0];
  k.ladunek = 0; k.stoi = 0; k.faza = (k.faza || 0) + 1;
  czolgiNapis(g, 'DOLEWKA SKŁADEK!', o.x, o.y, '#ff8070');
  czolgiKolumna(g, k.faza > 1 ? ['zus', 'zus', 'pit'] : ['cit', 'pit', 'pit'], g.czolgi.wjazdy[1 + k.faza % 2]);
}
function czolgiChmura(c, x, y) { c.chmury.push({ x, y, t: 620, hp: 1 }); if (c.chmury.length > 26) c.chmury.shift(); }
function czolgiBuch(g, i, j) { // beczka: gasi wszystko w okolicy, także beton i chmury
  const c = g.czolgi, x = (i & ~1) * 12 + 12, y = (j & ~1) * 12 + 12;
  for (let k = 0; k < 4; k++) czolgiZmien(c, (i & ~1) + k % 2, (j & ~1) + (k >> 1), '.');
  g.events.push({ type: 'boom', x, y: y + CZOLGI_Y + 30 });
  c.chmury = c.chmury.filter(o => Math.hypot(o.x - x, o.y - y) > 64);
  for (let b = -3; b < 5; b++) for (let a = -3; a < 5; a++) {
    const ch = czolgiPole(c, (i & ~1) + a, (j & ~1) + b), d = Math.hypot(a - 0.5, b - 0.5);
    if (d < 3.2 && 'c#'.includes(ch)) czolgiZmien(c, (i & ~1) + a, (j & ~1) + b, '.');
    if (d < 4.5 && ch === 'o') czolgiBuch(g, (i & ~1) + a, (j & ~1) + b);
  }
  for (const k of [...c.kolumny]) for (const o of [...k.wozy]) if (o.widac && Math.hypot(o.x - x, o.y - y) < 46) for (let n = 0; n < 2 && o.hp > 0; n++) czolgiTraf(g, k, o, 2, (o.dir + 1) % 4);
  if (Math.hypot(g.player.x - x, g.player.y - y) < 34) czolgiBoli(g, 14);
}
// Pocisk w pole planszy: true, gdy się zatrzymał.
function czolgiMur(g, s) {
  const c = g.czolgi, pion = Math.abs(s.vy) > Math.abs(s.vx); let stop = false;
  for (const e of [-3, 3]) {
    const i = Math.floor((s.x + (pion ? e : 0)) / 12), j = Math.floor((s.y + (pion ? 0 : e)) / 12), ch = czolgiPole(c, i, j);
    if (ch === 't' && s.own) czolgiZmien(c, i, j, '.'); // piana kładzie zarośla
    if (!'c#Xo'.includes(ch)) continue;
    stop = true;
    if (ch === 'c' || (ch === '#' && s.own && (c.moc.beton || g.hot))) czolgiZmien(c, i, j, '.');
    if (ch === 'o') czolgiBuch(g, i, j);
  }
  return stop;
}
function czolgiLaser(g) {
  const c = g.czolgi, p = g.player, d = CZOLGI_D[c.dir];
  g.energy -= laserCost(g); g.events.push({ type: 'laser' });
  let x = p.x, y = p.y;
  for (;;) {
    x += d[0] * 6; y += d[1] * 6;
    const pola = [-3, 3].map(e => [Math.floor((x + (d[1] ? e : 0)) / 12), Math.floor((y + (d[0] ? e : 0)) / 12)]);
    if (pola.every(([i, j]) => czolgiPole(c, i, j) === 'X')) break;
    for (const [i, j] of pola) { const ch = czolgiPole(c, i, j); if (ch === 'o') czolgiBuch(g, i, j); else if ('c#t'.includes(ch)) czolgiZmien(c, i, j, '.'); }
  }
  c.promien = { t: 16, x: p.x, y: p.y, x2: x, y2: y };
  const naLinii = o => (o.x - p.x) * d[0] + (o.y - p.y) * d[1] > 0 && Math.abs((o.x - p.x) * d[1] + (o.y - p.y) * d[0]) < 14 && Math.abs(o.x - p.x) + Math.abs(o.y - p.y) < Math.abs(x - p.x) + Math.abs(y - p.y) + 12;
  // od najdalszego, żeby strzał wzdłuż kolumny zbierał ją od ogona
  for (const [k, o] of c.kolumny.flatMap(k => k.wozy.map(o => [k, o])).filter(([, o]) => o.widac && o.hp > 0 && naLinii(o)).sort(([, a], [, b]) => Math.hypot(b.x - p.x, b.y - p.y) - Math.hypot(a.x - p.x, a.y - p.y))) czolgiTraf(g, k, o, 3 * czolgiDmg(g), c.dir, true);
  c.strzaly = c.strzaly.filter(s => s.own || !naLinii(s));
  if (c.twierdza && (d[0] ? Math.abs(p.y - 96) < 24 : Math.abs(p.x - 240) < 48) && (240 - p.x) * d[0] + (96 - p.y) * d[1] > 0) czolgiTwierdzaTraf(g, 3);
}

// --- kolumny ---
const czolgiKrzak = (c, o) => czolgiPole(c, Math.floor(o.x / 12), Math.floor(o.y / 12)) === 't';
// Czy z (x, y) w kierunku dir widać cel: ta sama linia i nic po drodze.
function czolgiWidzi(c, o, dir, cel, tol = 11) {
  const [a, b] = CZOLGI_D[dir], wzdluz = (cel.x - o.x) * a + (cel.y - o.y) * b;
  if (wzdluz <= 0 || Math.abs((cel.x - o.x) * b + (cel.y - o.y) * a) > tol) return false;
  for (let s = 12; s < wzdluz - 6; s += 6) for (const e of [-3, 3]) if ('c#Xo'.includes(czolgiPole(c, Math.floor((o.x + a * s + b * e) / 12), Math.floor((o.y + b * s + a * e) / 12)))) return false;
  return true;
}
function czolgiStrzel(g, o, dir, v = 2.5) {
  const [a, b] = CZOLGI_D[dir], w = CZOLGI_WOZY[o.typ];
  g.czolgi.strzaly.push({ x: o.x + a * 12, y: o.y + b * 12, vx: a * v, vy: b * v, dmg: w.dmg, typ: o.typ });
}
function czolgiLufa(g, k, o, i) {
  const c = g.czolgi, p = g.player, w = CZOLGI_WOZY[o.typ];
  o.cd--;
  if (!o.widac || o.hp <= 0 || (k.stoi && !o.reszta)) return;
  if (o.reszta) { if (--o.lufa <= 0) { czolgiStrzel(g, o, o.cel); o.lufa = 9; o.reszta--; } return; }
  if (o.lufa) { if (--o.lufa === 0) { czolgiStrzel(g, o, o.cel); g.events.push({ type: 'pew' }); o.reszta = (w.seria || 1) - 1; o.lufa = o.reszta ? 9 : 0; o.cd = w.cd / TRUD[g.diff].rate * (0.8 + Math.random() * 0.5); } return; }
  if (o.cd > 0) return;
  const ukryty = czolgiKrzak(c, p) && Math.hypot(o.x - p.x, o.y - p.y) > 48;
  // czoło strzela do przodu, strażnik ogona do tyłu (od drugiego poziomu), wagony pociągu na boki
  const lufy = k.tor ? i ? [(o.dir + 1) % 4, (o.dir + 3) % 4] : [o.dir] : !i ? [o.dir] : i === k.wozy.length - 1 && g.level ? [(o.dir + 2) % 4] : [];
  for (const dir of lufy) if (!ukryty && czolgiWidzi(c, o, dir, p)) { o.cel = dir; o.lufa = 22; return; }
  if (!i && !k.tor && c.pola[Math.floor((o.y + CZOLGI_D[o.dir][1] * 16) / 12)]?.[Math.floor((o.x + CZOLGI_D[o.dir][0] * 16) / 12)] === 'c') { o.cel = o.dir; o.lufa = 22; } // przeciera szlak przez akta
}
function czolgiSkrec(g, k, x, y) { // decyzja czoła na węźle
  const c = g.czolgi, i = x / 12, j = y / 12;
  if (k.tor) {
    const zakret = { '5,3': 0, '35,3': 1, '35,13': 2, '5,13': 3, '19,13': k.dir === 1 ? 2 : k.dir }[i + ',' + j];
    if (i === 19 && j === 3 && c.zwrotnica) return 1;
    if (i !== 19 || j !== 9) k.koziol = false;
    else if (!k.koziol) { k.koziol = true; // kozioł oporowy na bocznicy
      k.stoi = 260; k.ladunek = 0; g.events.push({ type: 'boom', x, y: y + CZOLGI_Y + 30 }); czolgiNapis(g, 'KOCIOŁ OTWARTY!', x, y - 20, '#80e070');
    }
    return zakret ?? k.dir;
  }
  let cele;
  if (k.ucieka) cele = Object.values(c.wjazdy).map(w => [w.x / 12, w.y / 12]);
  else if (k.kurier) cele = c.brama ??= czolgiBrama(c);
  else {
    if (--k.celT <= 0 || (k.cel && k.cel[0] === i && k.cel[1] === j)) { // raz poluje, raz patroluje
      k.celT = 22 + Math.random() * 16; k.cel = null;
      if (Math.random() > (k.typ === 'mini' ? 0.9 : 0.65)) for (let n = 0; n < 9 && !k.cel; n++) { const a = 1 + Math.floor(Math.random() * 39), b = 1 + Math.floor(Math.random() * 15); if (czolgiWezel(c, a, b)) k.cel = [a, b]; }
    }
    cele = [k.cel || czolgiNaWezel(c, g.player)];
  }
  let d = czolgiDroga(c, cele);
  if (c.bezruch > 150 && !k.ucieka && !k.kurier && !k.cel) { // kto stoi i strzela w jedną stronę, tego kolumna zachodzi z boku
    const [[a, b]] = cele, [vx, vy] = CZOLGI_D[c.dir]; let linia = ';';
    for (let n = 1; n < 40; n++) for (const e of [-1, 0, 1]) linia += (a + vx * n + vy * e) + ',' + (b + vy * n + vx * e) + ';';
    const o = czolgiDroga(c, cele, linia); if (czolgiU(o, i, j) >= 0) d = o;
  }
  const wolne = [0, 1, 2, 3].filter(n => czolgiWezel(c, i + CZOLGI_D[n][0], j + CZOLGI_D[n][1]));
  const przod = wolne.filter(n => n !== (k.dir + 2) % 4), z = przod.length ? przod : wolne;
  const ile = n => { const u = czolgiU(d, i + CZOLGI_D[n][0], j + CZOLGI_D[n][1]); return (u < 0 ? 999 : u) + (n === k.dir ? 0 : 0.5); };
  return z.length ? z.reduce((a, b) => ile(b) < ile(a) ? b : a) : k.dir;
}
function czolgiBrama(c) { // węzły przy murze twierdzy
  const out = [];
  for (let j = 1; j < CZOLGI_WY; j++) for (let i = 1; i < CZOLGI_SZ; i++) if (Math.abs(i * 12 - 240) <= 60 && Math.abs(j * 12 - 96) <= 36 && czolgiWezel(c, i, j)) out.push([i, j]);
  return out;
}
function czolgiJedz(g, k) {
  const c = g.czolgi, p = g.player, lider = k.wozy[0], w = CZOLGI_WOZY[lider.typ];
  k.t++;
  if (k.zderzenie) { k.zderzenie--; return; }
  if (k.stoi) { k.stoi--; if (k.tor && !k.stoi) { k.ladunek = 0; czolgiNapis(g, 'ODJAZD!', lider.x, lider.y, '#ff8070'); } return; }
  if (k.typ === 'ksef' && !k.ucieka && c.portale.length > 1 && --k.skok <= 0) { // cała kolumna znika i wyjeżdża z innego terminala
    k.dokad ??= c.portale.filter(o => Math.hypot(o.x - lider.x, o.y - lider.y) > 90)[Math.floor(Math.random() * 2)] || c.portale[0];
    if (k.skok < -70) {
      const o = k.dokad; g.events.push({ type: 'warp', x: lider.x, y: lider.y + CZOLGI_Y + 90 });
      k.slad = [{ x: o.x, y: o.y, dir: k.dir }]; k.skok = 420; k.dokad = null; k.cel = null; k.celT = 0; czolgiUstaw(k); return;
    }
  }
  k.acc += w.v * (k.ucieka ? 1.5 : 1) * (k.tor ? 1 + (k.faza || 0) * 0.2 : 1);
  for (; k.acc >= 1; k.acc--) {
    const s = k.slad.at(-1);
    if (k.zawroc) { // odjazd do losowego celu, najpierw dokładnie tyłem do gracza
      k.zawroc = false; k.dir = (k.dir + 2) % 4; k.cel = null; k.celT = 14;
      for (let n = 0; n < 30 && !k.cel; n++) { const a = 1 + Math.floor(Math.random() * 39), b = 1 + Math.floor(Math.random() * 15); if (czolgiWezel(c, a, b) && Math.hypot(a * 12 - p.x, b * 12 - p.y) > 120) k.cel = [a, b]; }
    }
    if (s.x < 12) k.dir = 0; else if (s.x > 468) k.dir = 2; else if (s.y < 12) k.dir = 1; else if (s.y > 180) k.dir = 3; // zza krawędzi zawsze do środka
    else if (s.x % 12 === 0 && s.y % 12 === 0) {
      k.dir = czolgiSkrec(g, k, s.x, s.y); if (k.stoi) { k.acc = 0; return; }
      const wj = k.ucieka && Object.values(c.wjazdy).find(o => o.x === s.x && o.y === s.y);
      if (wj) { k.wozy = []; if (!k.ostatnia) c.zalegle++; c.kolumny = c.kolumny.filter(n => n !== k); return; }
      if (k.kurier && c.brama?.some(([i, j]) => i * 12 === s.x && j * 12 === s.y)) {
        c.twierdza.raty = Math.min(4, c.twierdza.raty + 2); c.twierdza.t = 0; czolgiNapis(g, 'RATA WPŁYNĘŁA!', s.x, s.y, '#ff8070'); g.events.push({ type: 'coin' });
        c.kolumny = c.kolumny.filter(n => n !== k); return;
      }
      if (!czolgiWezel(c, s.x / 12 + CZOLGI_D[k.dir][0], s.y / 12 + CZOLGI_D[k.dir][1]) && !k.tor) { k.acc = 0; return; }
    }
    const x = s.x + CZOLGI_D[k.dir][0], y = s.y + CZOLGI_D[k.dir][1];
    if (Math.abs(p.x - x) < 22 && Math.abs(p.y - y) < 22 && (p.x - s.x) * CZOLGI_D[k.dir][0] + (p.y - s.y) * CZOLGI_D[k.dir][1] > 0) { // taranowanie
      const bok = Math.abs((p.x - x) * CZOLGI_D[k.dir][1]) + Math.abs((p.y - y) * CZOLGI_D[k.dir][0]);
      const otarcie = !k.tor && (k.ucieka || k.kurier || bok > 15);
      if (otarcie) { // tylko odsuwa wóz na bok i jedzie dalej, inaczej oba staną na zawsze
        const a = p.x + Math.abs(CZOLGI_D[k.dir][1]) * (p.x < x ? -1 : 1), b = p.y + Math.abs(CZOLGI_D[k.dir][0]) * (p.y < y ? -1 : 1);
        if (czolgiWolne(c, a, b)) { p.x = a; p.y = b; }
      } else czolgiBoli(g, k.tor ? 15 : 12);
      if (!k.tor && !otarcie) { // zderzenie odrzuca wóz, a kolumna staje i zawraca: inaczej przypierałaby go do ściany bez końca
        for (let n = 0; n < 12; n++) { const a = p.x + CZOLGI_D[k.dir][0], b = p.y + CZOLGI_D[k.dir][1]; if (czolgiWolne(c, a, b)) { p.x = a; p.y = b; } }
        k.acc = 0; k.zderzenie = 50; k.zawroc = true; break;
      }
      if (k.tor) [p.x, p.y] = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => [p.x + a * 30, p.y + b * 30]).find(([a, b]) => czolgiWolne(c, a, b) && Math.abs((a - x) * CZOLGI_D[k.dir][1]) + Math.abs((b - y) * CZOLGI_D[k.dir][0]) > 21) || [p.x, p.y]; // pociąg się nie zatrzymuje, spycha wóz z torów
    }
    k.slad.push({ x, y, dir: k.dir });
  }
  czolgiUstaw(k);
  const ogon = k.wozy.at(-1);
  if (!ogon.widac) return;
  if (k.typ === 'ets' && k.t % 46 === 0) { const [a, b] = CZOLGI_D[ogon.dir]; czolgiChmura(c, ogon.x - a * 18, ogon.y - b * 18); }
  if (k.typ === 'lad' && k.t % 30 === 0) { // za ogonem wyrasta dyrektywa
    const [a, b] = CZOLGI_D[ogon.dir], i = Math.floor((ogon.x - a * 18) / 12), j = Math.floor((ogon.y - b * 18) / 12);
    for (const e of [0, 1]) if (czolgiPole(c, i - e, j) === '.') czolgiZmien(c, i - e, j, 't');
  }
}
function czolgiWoz(g, k, o) { // odnowa raty i kuracja w zaroślach
  o.flash = Math.max(0, o.flash - 1);
  if (k.typ === 'safe' && o.raty < 2 && ++o.ratyT > 170 / TRUD[g.diff].rate) { o.raty++; o.ratyT = 0; }
  if (o.typ === 'lad' && o.hp < o.maxHp && g.t % 120 === 0 && czolgiKrzak(g.czolgi, o)) o.hp = Math.min(o.maxHp, o.hp + 0.5);
}

// --- szef: twierdza na kredyt ---
function czolgiTwierdzaTraf(g, dmg) {
  const c = g.czolgi, b = c.twierdza;
  if (b.raty > 0) { b.flash = 3; g.events.push({ type: 'tick' }); if (g.t > (b.brzdek || 0)) { czolgiNapis(g, 'TARCZA NA KREDYT!', b.x, b.y, '#c8d0b8'); b.brzdek = g.t + 70; } return; }
  b.hp = Math.max(0, b.hp - dmg * czolgiDmg(g)); b.flash = 6; g.events.push({ type: 'bosshit', x: b.x, y: b.y + CZOLGI_Y });
  if (b.hp === 0) { g.score += 5000; for (const d of [-26, 26]) g.events.push({ type: 'boom', x: b.x + d, y: b.y + CZOLGI_Y + 30 }); clearLevel(g); return; }
  if (b.hp <= b.prog) { // co trzecią część sejfu nowy kredyt i eskorta
    b.prog -= 4; b.raty = 2; b.t = 0; czolgiNapis(g, 'NOWY KREDYT!', b.x, b.y, '#ff8070');
    czolgiKolumna(g, b.prog ? ['zus', 'pit', 'cit'] : ['vat', 'vat', 'zus'], c.wjazdy[b.prog ? 1 : 3]);
  }
}
function czolgiTwierdza(g) {
  const c = g.czolgi, b = c.twierdza, p = g.player, { rate } = TRUD[g.diff];
  b.flash = Math.max(0, b.flash - 1); b.cd--;
  if (b.raty && ++b.t > 300) { b.raty--; b.t = 0; if (!b.raty) { czolgiNapis(g, 'KREDYT SPŁACONY, SEJF OTWARTY!', b.x, b.y, '#80e070'); g.events.push({ type: 'lock', open: true, text: ' ', x: b.x, y: b.y }); } }
  if (g.t % Math.round(560 / rate) === 60 && c.kolumny.filter(k => k.kurier).length < 2) { const k = czolgiKolumna(g, ['safe', 'pit'], c.wjazdy[1 + Math.floor(Math.random() * 4)]); k.kurier = true; k.wozy.forEach(o => { o.raty = 1; }); }
  if (b.cd > 0) return;
  b.cd = (b.raty ? 240 : 150) / rate; g.events.push({ type: 'pew' });
  const a = Math.atan2(p.y - b.y, p.x - b.x), katy = b.raty ? [0] : [-0.4, 0, 0.4];
  for (const e of katy) { const vx = Math.cos(a + e), vy = Math.sin(a + e), s = Math.min(54 / Math.abs(vx), 30 / Math.abs(vy)); c.strzaly.push({ x: b.x + vx * s, y: b.y + vy * s, vx: vx * 1.6, vy: vy * 1.6, dmg: 7, typ: 'safe' }); }
}

// --- gracz ---
const czolgiKolizja = (c, x, y, x0, y0) => c.kolumny.some(k => k.wozy.some(o => o.widac && o.hp > 0 && Math.abs(o.x - x) < 21 && Math.abs(o.y - y) < 21 && Math.hypot(o.x - x, o.y - y) < Math.hypot(o.x - x0, o.y - y0)));
// Jazda z dosuwaniem do linii siatki: pod ścianą wóz sam zjeżdża do najbliższego przejazdu.
function czolgiRuch(c, p, dir, v) {
  const [a, b] = CZOLGI_D[dir], os = a ? 'y' : 'x', q = p[os], linia = Math.round(q / 12) * 12, bok = q < linia ? -12 : 12;
  const at = (krok, t) => a ? [p.x + a * krok, t] : [t, p.y + b * krok];
  const t = [linia, linia + bok, linia - bok].find(t => czolgiWolne(c, ...at(v, t)) && czolgiWolne(c, ...at(0, t))) ?? linia;
  const nq = q + clamp(t - q, -v, v), [x1, y1] = at(0, nq), [x2, y2] = at(v, nq);
  if (czolgiWolne(c, x1, y1) && !czolgiKolizja(c, x1, y1, p.x, p.y)) { p.x = x1; p.y = y1; }
  if (Math.abs(nq - p[os]) < 0.01 && czolgiWolne(c, x2, y2) && !czolgiKolizja(c, x2, y2, p.x, p.y)) { p.x = x2; p.y = y2; return true; }
  return false;
}
function czolgiGracz(g, inp) {
  const c = g.czolgi, p = g.player;
  p.safe = Math.max(0, p.safe - 1); p.flash = Math.max(0, p.flash - 1); c.przerwa--;
  g.energy = Math.min(100, g.energy + 0.09);
  // nowo wciśnięta oś wygrywa, więc można skręcać bez puszczania poprzedniej strzałki
  if (inp.x && inp.y) { if (!c.px) c.os = 'x'; else if (!c.py) c.os = 'y'; } else c.os = inp.x ? 'x' : 'y';
  c.px = inp.x; c.py = inp.y;
  const dir = inp.x && c.os === 'x' ? inp.x > 0 ? 0 : 2 : inp.y ? inp.y > 0 ? 1 : 3 : -1;
  const lod = czolgiPole(c, Math.floor(p.x / 12), Math.floor(p.y / 12)) === 'i', dym = c.chmury.some(o => Math.hypot(o.x - p.x, o.y - p.y) < 20);
  if (dir >= 0) c.dir = dir;
  let jazda = dir;
  if (lod && c.ped !== undefined) { if (dir !== c.ped && c.slizg > 0) { c.slizg--; jazda = c.ped; } else c.slizg = dir < 0 ? 0 : 14; } else c.slizg = 0;
  if (jazda >= 0) c.ped = jazda;
  c.jedzie = jazda >= 0 && czolgiRuch(c, p, jazda, (g.hot ? 1.8 : 1.5) * (dym ? 0.5 : 1));
  if (c.jedzie) p.walk++;
  c.bezruch = c.jedzie ? 0 : c.bezruch + 1;

  const limit = 2 + Math.min(1, c.moc.sikawka), pauza = inp.hit ? 9 : 24; // rytmiczne klikanie strzela szybciej niż trzymanie
  if ((inp.hit || inp.hitHeld) && c.przerwa <= 24 - pauza && c.strzaly.filter(s => s.own).length < limit) {
    const [a, b] = CZOLGI_D[c.dir], v = c.moc.sikawka > 1 ? 6.5 : 5;
    c.przerwa = 24; c.strzaly.push({ x: p.x + a * 8, y: p.y + b * 8, vx: a * v, vy: b * v, own: true }); g.events.push({ type: 'pew' });
  }
  if ((inp.laser || inp.jump) && !c.promien) { if (g.energy < laserCost(g)) g.events.push({ type: 'empty' }); else czolgiLaser(g); }
  c.dary = c.dary.filter(d => {
    if (Math.hypot(d.x - p.x, d.y - p.y) > 20) return --d.t > 0;
    g.score += 200;
    if (d.typ === 'grochowka') { suitUp(g); g.events.at(-1).y += CZOLGI_Y; return false; }
    g.events.push({ type: 'coin' });
    if (d.typ === 'kielbasa') p.hp = Math.min(p.maxHp, p.hp + 30); else c.moc[d.typ]++;
    czolgiNapis(g, { kielbasa: '+30 ŻYCIA', sikawka: 'SZYBSZA SIKAWKA!', beton: 'PIANA KRUSZY BETON!', tarcza: 'TARCZA NA WÓZ!' }[d.typ], p.x, p.y, '#80e070');
    return false;
  });
}
// Korwin: jego muszka tylko zatrzymuje kolumnę na chwilę, rozbić musi ją gracz. Nie ma kolizji, więc nigdy nie zawadza.
function czolgiKorwin(g) {
  const c = g.czolgi, k = c.korwin, p = g.player;
  if (!k) return;
  k.cd--;
  if (k.out) { if (--k.out === 0) { [k.x, k.y] = czolgiNaWezel(c, p).map(v => v * 12); czolgiNapis(g, 'WRACAM, PROSZĘ PAŃSTWA!', k.x, k.y, '#ffe8a0'); } return; }
  const cele = c.kolumny.filter(n => !n.stoi && n.wozy[0].widac).map(n => n.wozy[0]), blisko = cele.sort((a, b) => Math.hypot(a.x - k.x, a.y - k.y) - Math.hypot(b.x - k.x, b.y - k.y))[0];
  if (k.x % 12 === 0 && k.y % 12 === 0) {
    const d = czolgiDroga(c, [czolgiNaWezel(c, blisko || p)]), i = k.x / 12, j = k.y / 12, u = n => { const v = czolgiU(d, i + CZOLGI_D[n][0], j + CZOLGI_D[n][1]); return v < 0 ? 999 : v; };
    k.dir = [0, 1, 2, 3].reduce((a, b) => u(b) < u(a) ? b : a, k.dir); k.jedzie = u(k.dir) < 999 && czolgiU(d, i, j) > 5;
  }
  if (k.jedzie) { k.x += CZOLGI_D[k.dir][0]; k.y += CZOLGI_D[k.dir][1]; }
  const dir = blisko && k.cd <= 0 ? [0, 1, 2, 3].find(n => czolgiWidzi(c, k, n, blisko)) : undefined;
  if (dir !== undefined) { const [a, b] = CZOLGI_D[dir]; k.cd = 260; c.strzaly.push({ x: k.x, y: k.y, vx: a * 3.5, vy: b * 3.5, own: true, muszka: true }); g.events.push({ type: 'mucha' }); }
}
function czolgiStrzaly(g) {
  const c = g.czolgi, p = g.player, k0 = c.korwin;
  c.strzaly = c.strzaly.filter(s => {
    for (let n = 0; n < 2; n++) {
      s.x += s.vx / 2; s.y += s.vy / 2;
      if (s.x < 0 || s.y < 0 || s.x >= 480 || s.y >= 192) return false;
      const b = c.twierdza;
      if (s.own && !s.muszka && b && Math.abs(s.x - b.x) < 49 && Math.abs(s.y - b.y) < 25) { czolgiTwierdzaTraf(g, 1); return false; }
      if (czolgiMur(g, s)) { if (s.own) g.events.push({ type: 'tick' }); return false; }
      if (!s.own) {
        if (Math.abs(s.x - p.x) < 11 && Math.abs(s.y - p.y) < 11) { czolgiBoli(g, s.dmg); return false; }
        if (k0 && !k0.out && Math.abs(s.x - k0.x) < 10 && Math.abs(s.y - k0.y) < 10) { k0.out = 420; czolgiNapis(g, 'MUCHA SIĘ PRZEKRZYWIŁA!', k0.x, k0.y, '#ffe8a0'); return false; }
        continue;
      }
      if (c.lok && !s.muszka && Math.abs(s.x - 228) < 12 && Math.abs(s.y - 12) < 12) { c.zwrotnica = 420; g.events.push({ type: 'lock', open: true, text: ' ', x: 228, y: 12 }); czolgiNapis(g, 'NA BOCZNICĘ!', 228, 40, '#80e070'); return false; }
      const ch = c.chmury.find(o => Math.hypot(o.x - s.x, o.y - s.y) < 13);
      if (ch && !s.muszka) { c.chmury = c.chmury.filter(o => o !== ch); g.events.push({ type: 'whoosh' }); return false; } // chmura łyka pianę
      for (const k of c.kolumny) for (const o of k.wozy) {
        const r = o.typ === 'mini' ? 9 : 12;
        if (!o.widac || o.hp <= 0 || Math.abs(o.x - s.x) >= r || Math.abs(o.y - s.y) >= r) continue;
        if (s.muszka) { if (!k.tor) { k.stoi = Math.max(k.stoi, 110); czolgiNapis(g, 'WOLNY RYNEK!', o.x, o.y, '#ffe8a0'); } }
        else czolgiTraf(g, k, o, czolgiDmg(g), CZOLGI_D.findIndex(([a, b]) => a === Math.sign(s.vx) && b === Math.sign(s.vy)));
        return false;
      }
    }
    return true;
  });
  // piana zbija wrogi pocisk w locie
  for (const s of c.strzaly) if (s.own && !s.muszka) { const w = c.strzaly.find(o => !o.own && !o.zbity && Math.abs(o.x - s.x) < 7 && Math.abs(o.y - s.y) < 7); if (w) { w.zbity = s.zbity = true; g.events.push({ type: 'graze', x: s.x, y: s.y + CZOLGI_Y }); } }
  c.strzaly = c.strzaly.filter(s => !s.zbity);
}
function czolgiFale(g) {
  const c = g.czolgi, fale = CZOLGI_POZIOMY[g.level].fale, { rate } = TRUD[g.diff], wrogow = c.kolumny.reduce((n, k) => n + k.wozy.length, 0);
  if (g.boss) { if (g.t - g.levelT > 600 && c.kolumny.filter(k => !k.tor && !k.kurier).length < 1 && g.t % Math.round(1500 / rate) === 0) czolgiKolumna(g, ['cit', 'pit'], c.wjazdy[1 + Math.floor(Math.random() * 2)]); return; } // u szefa nie da się przeczekać
  c.czekaj -= wrogow < 2 && c.fala ? 3 : 1;
  if (c.fala < fale.length) {
    if (c.czekaj > 0 || wrogow > 8) return;
    const [w, ...sklad] = fale[c.fala++];
    czolgiKolumna(g, sklad, c.wjazdy[w]); c.czekaj = 1500 / rate;
  } else if (!wrogow && c.zalegle) { // kto uciekł, wraca z odsetkami
    const k = czolgiKolumna(g, ['cit', ...Array(Math.min(6, c.zalegle)).fill('pit')], c.wjazdy[1 + g.level % 2]);
    k.ostatnia = true; c.zalegle = 0; czolgiNapis(g, 'ZALEGŁOŚCI WRACAJĄ Z ODSETKAMI!', 240, 96, '#ff8070');
  } else if (!wrogow) clearLevel(g);
}
function czolgiKrok(g, inp) {
  const c = g.czolgi;
  c.zwrotnica = Math.max(0, c.zwrotnica - 1);
  if (c.promien && --c.promien.t <= 0) c.promien = null;
  czolgiGracz(g, inp); if (g.cleared) return;
  czolgiKorwin(g);
  for (const k of [...c.kolumny]) { if (!k.wozy.length) continue; czolgiJedz(g, k); k.wozy.forEach((o, i) => { czolgiWoz(g, k, o); czolgiLufa(g, k, o, i); }); }
  czolgiStrzaly(g); if (g.cleared || g.state !== 'play') return;
  c.chmury = c.chmury.filter(o => --o.t > 0);
  if (c.twierdza) czolgiTwierdza(g);
  czolgiFale(g);
}

// --- rysowanie ---
const czolgiR = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
const CZOLGI_TLO = [['#4c4a50', '#565460', '#625c48'], ['#4a5448', '#566054', '#6c6448'], ['#3c4454', '#465064', '#5c6478'], ['#50443c', '#5c4e44', '#6c4434'], ['#4c5468', '#586078', '#6c7488']]; // jezdnia, płyty, akcent
let czolgiTeren = null, czolgiTerenKlucz = '', czolgiKorona = null;
// Teren przerysowuje się tylko po zmianie planszy; krzaki osobno, bo leżą nad wozami.
function czolgiRysujTeren(c) {
  const klucz = g.level + ':' + c.wersja;
  if (czolgiTeren && czolgiTeren.gra === c && czolgiTerenKlucz === klucz) return;
  czolgiTeren ??= canvas(480, 192); czolgiKorona ??= canvas(480, 192); czolgiTeren.gra = c; czolgiTerenKlucz = klucz;
  const t = czolgiTeren.getContext('2d'), k = czolgiKorona.getContext('2d'), [a, b, akc] = CZOLGI_TLO[CZOLGI_POZIOMY[g.level].tlo], r = (...v) => czolgiR(t, ...v);
  r(0, 0, 480, 192, a); k.clearRect(0, 0, 480, 192);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 20; x++) { if ((x + y) % 2) r(x * 24, y * 24, 24, 24, b); if ((x * 7 + y * 5) % 11 === 0) { r(x * 24 + 5, y * 24 + 9, 7, 1, akc); r(x * 24 + 11, y * 24 + 10, 4, 1, akc); } }
  for (const w of Object.values(c.wjazdy)) { const poz = w.dir % 2 === 0; for (let i = -12; i < 12; i += 6) r(poz ? (w.dir ? 474 : 0) : w.x + i, poz ? w.y + i : (w.dir === 1 ? 0 : 186), 6, 6, (i / 6 + 20) % 2 ? '#111' : '#f2c230'); }
  for (const o of c.portale) { r(o.x - 12, o.y - 12, 24, 24, '#0c2028'); r(o.x - 10, o.y - 10, 20, 20, '#1c5060'); r(o.x - 7, o.y - 7, 14, 14, '#0c2028'); for (let i = -4; i < 6; i += 4) r(o.x - 5, o.y + i - 1, 10, 1, '#58f088'); }
  if (c.lok) { // tory z bocznicą
    const tor = (x, y, w, h) => { if (w > h) { for (let i = 0; i < w; i += 8) r(x + i, y - 8, 4, 16, '#5c3c20'); r(x, y - 6, w, 2, '#b8b8c4'); r(x, y + 4, w, 2, '#b8b8c4'); } else { for (let i = 0; i < h; i += 8) r(x - 8, y + i, 16, 4, '#5c3c20'); r(x - 6, y, 2, h, '#b8b8c4'); r(x + 4, y, 2, h, '#b8b8c4'); } };
    tor(60, 36, 360, 1); tor(60, 156, 360, 1); tor(60, 36, 1, 120); tor(420, 36, 1, 120); tor(228, 36, 1, 120);
    r(216, 112, 24, 5, '#111'); r(217, 113, 22, 3, '#e03030'); for (let i = 219; i < 238; i += 8) r(i, 113, 4, 3, '#fff');
  }
  c.pola.forEach((rzad, j) => rzad.forEach((ch, i) => {
    const x = i * 12, y = j * 12, n = (i * 7 + j * 13) % 4, pod = (a, b) => czolgiPole(c, i + a, j + b) !== ch;
    if (ch === 'c') { // regał z segregatorami
      r(x, y, 12, 12, '#2c1c14'); for (let q = 0; q < 3; q++) { const [a, b] = [['#a83848', '#d06070'], ['#3c6ca8', '#6c98d0'], ['#c8983c', '#e8c468'], ['#4c8850', '#78b478'], ['#7c5090', '#a478b8']][(i * 5 + j * 3 + q * 2) % 5], h = (i + j + q) % 3 === 0 ? 1 : 0; r(x + q * 4, y + h, 4, 10 - h, '#1c1210'); r(x + q * 4, y + h, 3, 10 - h, a); r(x + q * 4, y + h, 1, 10 - h, b); r(x + q * 4 + 1, y + 3, 2, 3, '#f0ece0'); }
      r(x, y + 10, 12, 2, '#8c6038');
    }
    if (ch === '#') { r(x, y, 12, 12, '#70727c'); r(x, y, 12, 1, '#b4b6c0'); r(x, y, 1, 12, '#a0a2ac'); r(x + 11, y, 1, 12, '#44464e'); r(x, y + 11, 12, 1, '#44464e'); r(x + 4, y + 4, 4, 4, n ? '#84868f' : '#5c5e68'); }
    if (ch === 'X' && !c.twierdza || ch === 'X' && j < 4) { r(x, y, 12, 12, '#2c2430'); r(x + 2, y + 2, 8, 8, n % 2 ? '#40344c' : '#3a2f44'); r(x + 4, y + 4, 4, 3, n === 1 ? '#f2c230' : '#181420'); }
    if (ch === '~') { r(x, y, 12, 12, '#24588c'); r(x + n * 2, y + 3, 5, 1, '#68a8d8'); r(x + 5 - n, y + 8, 4, 1, '#3c78b0'); if (pod(0, -1)) r(x, y, 12, 2, '#183c60'); }
    if (ch === 'i') { r(x, y, 12, 12, '#a8cce0'); r(x + n, y + 9 - n * 2, 6, 1, '#e8f8ff'); r(x + n + 3, y + 8 - n * 2, 4, 1, '#e8f8ff'); }
    if (ch === 'o' && i % 2 === 0 && j % 2 === 0) { r(x + 4, y + 2, 16, 20, '#111'); r(x + 2, y + 4, 20, 16, '#111'); r(x + 4, y + 4, 16, 16, '#c8141c'); r(x + 6, y + 6, 12, 12, '#e84838'); r(x + 7, y + 10, 10, 4, '#fff'); r(x + 9, y + 11, 6, 2, '#c8141c'); }
    if (ch === 't') { const q = (...v) => czolgiR(k, ...v); q(x, y, 12, 12, '#1c5c2c'); q(x + n, y + 1, 5, 4, '#348c3c'); q(x + 6 - n, y + 6, 5, 4, '#2c7834'); q(x + 2 + n * 2, y + 2, 2, 1, '#68c058'); q(x + 7 - n, y + 7, 2, 1, '#68c058'); if (pod(0, 1)) q(x, y + 10, 12, 2, '#103c1c'); }
  }));
}
const CZOLGI_KOL = { pit: ['#a83850', '#d86078'], cit: ['#b06820', '#e09840'], zus: ['#38704c', '#60a070'], ksef: ['#28788c', '#58b8cc'], ets: ['#44444c', '#74747c'], vat: ['#3458a8', '#6088d8'], lad: ['#4c8c30', '#88c858'], safe: ['#20307c', '#4058b0'], mini: ['#3458a8', '#88a8f0'], lok: ['#28543c', '#4c8c64'], wagon: ['#386048', '#5c8c6c'] };
// Podwozie narysowane w prawo i obrócone o wielokrotność kąta prostego; napis na dachu zawsze poziomo.
function czolgiObrot(x, y, dir, rysuj) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(dir * Math.PI / 2); rysuj((...v) => czolgiR(ctx, ...v)); ctx.restore(); }
function czolgiRysujWoz(k, o) {
  const x = Math.round(o.x), y = Math.round(o.y) + CZOLGI_Y, wrak = o.hp <= 0, bialy = o.flash > 3, [a, b] = wrak ? ['#2c2a2c', '#3c3a3c'] : bialy ? ['#fff', '#fff'] : CZOLGI_KOL[o.typ], kola = k.stoi ? 0 : clock >> 2 & 1;
  czolgiObrot(x, y, o.dir, r => {
    if (o.typ === 'mini') { r(-7, -6, 14, 12, '#111'); r(-6, -4, 12, 8, a); r(1, -3, 3, 6, '#b8e0f0'); r(-4, -3, 3, 6, b); return; }
    r(-11, -9, 22, 18, '#111'); for (const q of [-11, 7]) for (const i of [-9, 3]) { r(i, q, 7, 4, '#111'); r(i + 1 + kola * 3, q + 1, 2, 2, '#8c8c98'); }
    r(-10, -8, 20, 16, a); r(-10, -8, 20, 2, b);
    if (o.typ === 'zus' || o.typ === 'lok') { r(7, -10, 5, 20, '#111'); r(8, -9, 3, 18, bialy || wrak ? a : '#c8d0c8'); r(-10, -3, 2, 6, '#e03030'); } // gruba tarcza z przodu, czerwony tył
    else { r(5, -6, 3, 12, '#b8e0f0'); r(8, -7, 2, 3, '#fff0a0'); r(8, 4, 2, 3, '#fff0a0'); }
    if (o.typ === 'ets') { r(-9, -6, 6, 5, '#111'); r(-8, -5, 4, 3, '#e07020'); r(-9, 1, 6, 5, '#111'); r(-8, 2, 4, 3, '#e07020'); }
    if (o.typ === 'vat') { r(-1, -8, 2, 16, '#111'); r(-10, -1, 18, 1, '#a8c0f0'); }
    if (o.typ === 'ksef') for (let i = -8; i < 4; i += 3) r(i, -6, 2, 2, (clock >> 3) + i & 1 ? '#58f088' : '#104030');
    if (o.typ === 'lad') { r(-9, -7, 5, 4, '#2c6020'); r(-3, 3, 5, 4, '#2c6020'); r(-8, 3, 3, 3, '#b0e070'); }
    if (o.typ === 'safe') for (const s of [-6, 4]) for (const i of [-8, -3, 2]) r(i, s, 2, 2, '#ffd840');
    if (o.typ === 'lok') { r(-8, -5, 10, 10, '#111'); r(-7, -4, 8, 8, k.stoi && clock % 10 < 5 ? '#ffb030' : '#502018'); }
  });
  const gun = i => czolgiObrot(x, y, i, r => { r(6, -2, 9, 4, '#111'); r(6, -1, 8, 2, o.lufa && clock % 6 < 3 ? '#ffd840' : '#9898a4'); if (o.lufa && !calm) r(14, -2, 3, 4, '#ff8030'); });
  if (!wrak && o.typ !== 'mini') { if (k.tor && o.typ === 'wagon') { gun((o.dir + 1) % 4); gun((o.dir + 3) % 4); } else if (o === k.wozy[0]) gun(o.dir); else if (g.level && o === k.wozy.at(-1)) gun((o.dir + 2) % 4); }
  const napis = CZOLGI_WOZY[o.typ].napis;
  if (napis && !wrak) { const r8 = napis.length < 4 ? 8 : 7; czolgiR(ctx, x - 12, y - 5, 25, 10, '#101014e0'); text(ctx, napis, x + 1, y - r8 + 1, o === k.wozy[0] ? '#ffe070' : '#f0f0f0', r8, 'center'); }
  if (!wrak && o === k.wozy[0] && k.wozy.length > 1 && !k.tor) { czolgiR(ctx, x - 3, y - 17, 7, 5, '#111'); czolgiR(ctx, x - 2, y - 16, 5, 3, '#ffd840'); } // proporzec czoła
  if (o.hp > 0 && o.hp < o.maxHp && o.typ !== 'lok') { czolgiR(ctx, x - 9, y + 11, 18, 3, '#111'); czolgiR(ctx, x - 8, y + 12, Math.round(16 * o.hp / o.maxHp), 1, '#80e070'); }
  if (k.typ === 'safe' && o.raty > 0) { ctx.strokeStyle = o.flash ? '#fff' : '#ffd840'; ctx.lineWidth = o.raty; ctx.strokeRect(x - 13.5, y - 13.5, 27, 27); }
  if (k.stoi && !k.tor) text(ctx, '?', x, y - 24 - (calm ? 0 : clock >> 4 & 1), '#80e8ff', 11, 'center');
}
function czolgiRysujGlowe(korwin, x, y) {
  if (korwin) ctx.drawImage(sprite({ ...fighter('hero', 0, 0), variant: 1 }), FX - 15, FY - 124, 34, 42, x - 7, y - 10, 14, 17);
  else { ctx.drawImage(headImg, x - 7, y - 10, 14, 17); if (suitShown()) { ctx.save(); ctx.translate(x - 7, y - 10); ctx.scale(0.41, 0.41); drawHelmet(ctx, 0, 0); ctx.restore(); } }
}
function czolgiRysujStraz(o, dir, korwin) {
  const x = Math.round(o.x), y = Math.round(o.y) + CZOLGI_Y, kola = Math.floor((korwin ? clock : g.player.walk) / 3) % 2;
  czolgiObrot(x, y, dir, r => {
    r(-12, -9, 24, 18, '#111'); for (const q of [-11, 7]) for (const i of [-10, 3]) { r(i, q, 7, 4, '#111'); r(i + 1 + kola * 3, q + 1, 2, 2, '#a8a8b4'); }
    r(-11, -8, 22, 16, korwin ? '#4c5c8c' : g.hot ? '#e0a820' : '#c8141c'); r(-11, -8, 22, 2, korwin ? '#8098c8' : '#ff6050'); r(-11, 5, 22, 2, '#f0ece0');
    r(6, -6, 3, 12, '#b8e0f0'); r(9, -7, 2, 3, '#fff0a0'); r(9, 4, 2, 3, '#fff0a0');
    for (const s of [-4, 3]) r(-10, s, 9, 1, '#d8d8e0');
    if (!korwin) { r(4, -7, 2, 3, clock % 16 < 8 || calm ? '#4088ff' : '#fff'); r(4, 4, 2, 3, clock % 16 < 8 || calm ? '#fff' : '#4088ff'); }
    r(8, -3, 10, 6, '#111'); r(8, -2, 9, 4, korwin ? '#e8e0d0' : g.czolgi.moc.beton ? '#80e8ff' : '#d0d0d8'); r(15, -3, 3, 6, korwin ? '#c81c28' : '#f2c230');
  });
  czolgiRysujGlowe(korwin, x, y);
}
function czolgiDar(d) {
  const x = Math.round(d.x), y = Math.round(d.y) + CZOLGI_Y, r = (a, b, w, h, col) => czolgiR(ctx, x + a, y + b, w, h, col);
  if (d.t < 200 && d.t % 12 < 5) return;
  if (d.typ === 'grochowka') return drawSoup(x, y + 9, false);
  r(-10, -10, 20, 20, clock % 30 < 15 ? '#ffd840' : '#fff'); r(-9, -9, 18, 18, '#202838');
  if (d.typ === 'kielbasa') { r(-7, -3, 14, 6, '#b04428'); r(-5, -2, 10, 1, '#e88858'); }
  if (d.typ === 'sikawka') { r(-7, -2, 8, 4, '#d0d0d8'); r(1, -4, 2, 8, '#f2c230'); r(4, -1, 2, 2, '#fff'); r(7, -3, 1, 6, '#fff'); }
  if (d.typ === 'beton') { r(-6, -6, 12, 12, '#84868f'); r(-1, -6, 2, 5, '#202838'); r(-3, -1, 2, 7, '#202838'); r(1, -2, 2, 5, '#202838'); }
  if (d.typ === 'tarcza') { r(-6, -7, 12, 8, '#58a0d0'); r(-4, 1, 8, 4, '#58a0d0'); r(-2, 5, 4, 2, '#58a0d0'); r(-1, -5, 2, 9, '#fff'); r(-4, -3, 8, 2, '#fff'); }
}
function czolgiRysujTwierdze(b) {
  const x = b.x, y = b.y + CZOLGI_Y, r = (a, q, w, h, col) => czolgiR(ctx, x + a, y + q, w, h, col), mur = b.flash > 3 ? '#fff' : '#28387c';
  r(-48, -24, 96, 48, '#111'); r(-46, -22, 92, 44, mur); r(-46, -22, 92, 3, '#6078c8');
  for (const [a, q] of [[-46, -22], [30, -22], [-46, 6], [30, 6]]) { r(a, q, 16, 16, '#111'); r(a + 1, q + 1, 14, 14, '#4058a8'); r(a + 5, q + 5, 6, 6, '#111'); r(a + 6, q + 6, 4, 4, '#ffd840'); }
  r(-22, -18, 44, 36, '#111'); r(-20, -16, 40, 32, b.raty ? '#70727c' : '#ffb030'); // drzwi sejfu, otwarte pokazują pustkę
  if (b.raty) { ctx.strokeStyle = '#d8dae4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y + 6, 7, 0, 7); ctx.stroke(); r(-9, 5, 18, 2, '#d8dae4'); r(-1, -2, 2, 16, '#d8dae4'); } else { r(-15, -4, 30, 17, '#180c10'); r(-7, 8, 3, 2, '#806020'); }
  text(ctx, 'SAFE', x, y - 18, '#ffe070', 9, 'center');
  for (let i = 0; i < 4; i++) { r(-22 + i * 12, 26, 8, 5, '#111'); r(-21 + i * 12, 27, 6, 3, i < b.raty ? '#ffd840' : '#4c4854'); }
  if (b.raty) { ctx.strokeStyle = b.flash ? '#fff' : '#ffd840b0'; ctx.lineWidth = 1 + b.raty; ctx.strokeRect(x - 51.5, y - 27.5, 103, 61); }
}
function czolgiRysuj() {
  const c = g.czolgi, p = g.player, r = (...v) => czolgiR(ctx, ...v);
  r(-8, -8, W + 16, H + 16, '#17131c'); czolgiRysujTeren(c); ctx.drawImage(czolgiTeren, 0, CZOLGI_Y);
  ctx.save(); ctx.beginPath(); ctx.rect(0, CZOLGI_Y, 480, 192); ctx.clip();
  const nast = CZOLGI_POZIOMY[g.level].fale[c.fala];
  if (nast && c.czekaj < 130 && clock % 20 < 13) { const w = c.wjazdy[nast[0]], [a, b] = CZOLGI_D[w.dir]; czolgiObrot(w.x + a * 4, w.y + b * 4 + CZOLGI_Y, w.dir, q => { for (let i = 0; i < 8; i++) q(i - 4, -8 + i, 3, 16 - i * 2, '#ff5040'); }); } // skąd nadjedzie
  for (const k of c.kolumny) if (k.dokad && k.skok < 0) { ctx.strokeStyle = clock % 8 < 4 ? '#58f088' : '#fff'; ctx.lineWidth = 2; const s = 14 + (k.skok + 70) / 7; ctx.strokeRect(k.dokad.x - s, k.dokad.y + CZOLGI_Y - s, s * 2, s * 2); }
  if (c.lok) { const on = c.zwrotnica > 0; r(218, CZOLGI_Y + 2, 20, 20, '#111'); r(219, CZOLGI_Y + 3, 18, 18, on ? (c.zwrotnica < 90 && clock % 10 < 5 ? '#fff' : '#38984a') : '#a82830'); czolgiObrot(228, CZOLGI_Y + 12, on ? 1 : 0, q => { q(-6, -1, 9, 3, '#fff'); for (let i = 0; i < 4; i++) q(2 + i, -4 + i, 1, 9 - i * 2, '#fff'); }); }
  for (const d of c.dary) czolgiDar(d);
  for (const k of c.kolumny) {
    for (let i = 1; i < k.wozy.length; i++) { const a = k.wozy[i - 1], b = k.wozy[i]; if (a.widac && b.widac) { ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a.x, a.y + CZOLGI_Y); ctx.lineTo(b.x, b.y + CZOLGI_Y); ctx.stroke(); } }
    if (k.dokad && k.skok < 0) ctx.globalAlpha = clock % 6 < 3 && !calm ? 0.35 : 0.6;
    for (const o of [...k.wozy].reverse()) if (o.widac) czolgiRysujWoz(k, o);
    ctx.globalAlpha = 1;
  }
  if (c.twierdza) czolgiRysujTwierdze(c.twierdza);
  if (c.korwin) { if (c.korwin.out) ctx.globalAlpha = 0.35; czolgiRysujStraz(c.korwin, c.korwin.dir, true); ctx.globalAlpha = 1; }
  if (!(p.safe % 8 > 4 && p.hp < p.maxHp)) czolgiRysujStraz(p, c.dir);
  if (c.moc.tarcza) { ctx.strokeStyle = '#80e8ff'; ctx.lineWidth = c.moc.tarcza; ctx.beginPath(); ctx.arc(p.x, p.y + CZOLGI_Y, 17, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = 0.93; ctx.drawImage(czolgiKorona, 0, CZOLGI_Y); ctx.globalAlpha = 1;
  if (czolgiKrzak(c, p)) czolgiRysujGlowe(false, Math.round(p.x), Math.round(p.y) + CZOLGI_Y); // gracz zawsze wie, gdzie jest
  for (const k of c.kolumny) for (const o of k.wozy) if (o.widac && o.hp > 0 && czolgiKrzak(c, o)) for (const s of [-4, 2]) r(o.x + s, o.y + CZOLGI_Y - 1, 2, 2, clock % 60 < 50 ? '#fff0a0' : '#ff5040');
  for (const o of c.chmury) { const s = Math.min(1, o.t / 90), b = calm ? 0 : Math.sin(clock / 20 + o.x) * 1.5; ctx.globalAlpha = 0.8 * s; for (const [a, q, rad] of [[-6, 2, 8], [6, 3, 8], [0, -4, 9]]) { ctx.fillStyle = a ? '#5c6058' : '#7c8074'; ctx.beginPath(); ctx.arc(o.x + a, o.y + q + b + CZOLGI_Y, rad, 0, 7); ctx.fill(); } text(ctx, 'CO2', o.x, o.y + CZOLGI_Y - 7, '#d8dcc8', 6, 'center'); ctx.globalAlpha = 1; }
  for (const s of c.strzaly) {
    const x = Math.round(s.x), y = Math.round(s.y) + CZOLGI_Y;
    if (s.muszka) { r(x - 6, y - 4, 5, 8, '#c81c28'); r(x + 1, y - 4, 5, 8, '#c81c28'); r(x - 1, y - 2, 3, 4, '#ff6060'); }
    else if (s.own) { r(x - 3 - Math.sign(s.vx) * 4, y - 3 - Math.sign(s.vy) * 4, 6, 6, '#c4d4e080'); r(x - 3, y - 3, 7, 7, '#c4d4e0'); r(x - 2, y - 3, 5, 5, '#fff'); }
    else { r(x - 4, y - 4, 8, 8, '#111'); r(x - 3, y - 3, 6, 6, '#f2c230'); r(x - 2, y - 2, 2, 2, '#fff8d0'); } // moneta
  }
  if (c.promien) { const q = c.promien, k = c.promien.t % 4 < 2 ? 1 : 0; for (const [w, col] of [[12 + k * 3, '#ff101050'], [6, '#ff2828'], [2, '#fff4e0']]) r(Math.min(q.x, q.x2) - w / 2, Math.min(q.y, q.y2) - w / 2 + CZOLGI_Y, Math.abs(q.x2 - q.x) + w, Math.abs(q.y2 - q.y) + w, col); }
  ctx.restore();
}
function czolgiHud() {
  if (hintT > 0) { czolgiR(ctx, 0, 114, W, 17, '#08060cd0'); text(ctx, CZOLGI_POZIOMY[g.level].rada, W / 2, 115, '#80e070', 8, 'center'); }
  const c = g.czolgi, { fale } = CZOLGI_POZIOMY[g.level], ready = g.energy >= laserCost(g);
  bar(50, 27, 120, g.energy / 100, ready ? '#ff3030' : '#803038', '#201418'); text(ctx, 'LASER', 174, 22, ready ? '#ff8070' : '#a09090', 8);
  if (fale.length) {
    text(ctx, tr('KOLUMNY ') + c.fala + '/' + fale.length, 232, 6, '#ffd840', 9);
    if (c.zalegle) text(ctx, tr('ZALEGŁOŚCI ') + c.zalegle, 232, 20, '#ff8070', 8);
  } else if (c.lok) text(ctx, c.lok.stoi ? 'BIJ W KOCIOŁ!' : c.zwrotnica ? 'BOCZNICA CZEKA' : 'STRZEL W ZWROTNICĘ', 232, 8, c.lok.stoi ? '#80e070' : '#ffd840', 8);
  else if (c.twierdza) text(ctx, c.twierdza.raty ? 'PRZECHWYĆ KURIERÓW' : 'BIJ W SEJF!', 232, 8, c.twierdza.raty ? '#ffd840' : '#80e070', 8);
  const moc = [['sikawka', c.moc.sikawka], ['beton', c.moc.beton], ['tarcza', c.moc.tarcza]].filter(([, n]) => n);
  moc.forEach(([typ, n], i) => { const x = 232 + i * 34, y = 40; ctx.save(); ctx.translate(x, y - 5); ctx.scale(0.6, 0.6); ctx.translate(0, -CZOLGI_Y); czolgiDar({ typ, x: 10, y: 10, t: 999 }); ctx.restore(); text(ctx, 'X' + n, x + 13, y - 5, '#fff', 8); });
}
MINI.czolgi = {
  init: czolgiInit, step: czolgiKrok, draw: czolgiRysuj, hud: czolgiHud,
  thumb: [1, 130, 75, g => { // kadr do menu: kolumna na wprost wozu
    const c = g.czolgi; c.fala = 9; for (const rzad of c.pola.slice(4, 11)) rzad.fill('.', 11, 29); for (const i of [12, 13, 26, 27]) c.pola[4][i] = c.pola[5][i] = 'c';
    Object.assign(g.player, { x: 168, y: 108 }); c.dir = 0;
    const k = czolgiKolumna(g, ['zus', 'ksef', 'safe'], { x: 228, y: 84, dir: 2 }); k.slad = []; for (let x = 300; x > 228; x--) k.slad.push({ x, y: 84, dir: 2 });
    const n = czolgiKolumna(g, ['ets', 'vat', 'pit'], { x: 240, y: 132, dir: 2 }); n.slad = []; for (let x = 312; x > 240; x--) n.slad.push({ x, y: 132, dir: 2 });
    c.strzaly.push({ x: 196, y: 108, vx: 1, vy: 0, own: true }); c.wersja++;
  }],
};
