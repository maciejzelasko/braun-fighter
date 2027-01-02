// Polowanie na dyrektywy: celownik, laser z zasłoniętego oka i papiery, które lecą do okienka, żeby wejść w życie.
// fale: d dyrektywa, r dron, g gołąb z wezwaniem, p polecony, k pakiet z załącznikami, f KSeF, e ETS w dymie, n trzy paragrafy po kolei, z ZUS z tarczą;
// nie do strzelania: B bocian z listem od babci, P paczka z kiełbasą, Z zwrot podatku
const KACZKI_POZIOMY = [
  { tlo: 'pole', fale: ['dd', 'ddd', 'dBddd', 'rdd', 'ddrPdd', 'rdrBdrd', 'ddrZddrd'], rada: 'STRZELAJ DO PAPIERÓW, BOCIANA I PACZKĘ PRZEPUŚĆ' },
  { tlo: 'dachy', fale: ['gd', 'gdgd', 'rgBdgd', 'grdPgrd', 'gdrgZgdr', 'ggrgBdgrg'], rada: 'TRAF W WEZWANIE POD GOŁĘBIEM, NIE W GOŁĘBIA' },
  { tlo: 'magazyn', fale: ['pd', 'pdpd', 'kdd', 'pkPdpr', 'kpBkdp', 'ppkrZpk'], rada: 'POLECONY DOBIJ, ZANIM SPADNIE. PAKIET ZWOLNIJ PIANĄ [I]' },
  { tlo: 'farma', fale: ['drdrd', 'gdrPpdg'], szef: 'sterowiec', wiatraki: true, rada: 'ŁOPATY ZASŁANIAJĄ STRZAŁ. STEROWIEC: BIJ W OTWARTE ZAWORY' },
  { tlo: 'bruksela', fale: ['fdd', 'edd', 'fdBfed', 'eZfpdr', 'fekPrdf', 'efBegfdr'], rada: 'DYM ETS ZDUŚ PIANĄ [I], PIANA NIE DA TEŻ ZNIKNĄĆ KSEF' },
  { tlo: 'drukarnia', fale: ['nd', 'zdd', 'nzPd', 'zfndr', 'nkBzdp', 'nzZenzd'], rada: 'PARAGRAFY ZBIJAJ PO KOLEI, ZUS OD ODSŁONIĘTEJ STRONY' },
  { tlo: 'burza', fale: ['dgrd', 'fdprg', 'Zendgr', 'zkfPrdp', 'enBrfzd', 'ffrZgzknp'], wiatr: true, rada: 'WIATR SPYCHA CELE, CHMURY JE ZASŁANIAJĄ' },
  { tlo: 'noc', fale: ['znfd', 'kePprz'], szef: 'wielka', rada: 'SKREŚLAJ PODŚWIETLONE PARAGRAFY, GOŃ NOWELIZACJE' },
];
// r: promień, t: po ilu klatkach rusza do okienka, v: szybkość. a załącznik, b pieczęć lecąca na Brauna, w nowelizacja lecąca do szefa
const KACZKI_CELE = {
  d: { r: 14, t: 420, v: 1.15, pkt: 100 }, r: { r: 13, t: 480, v: 1, pkt: 150 }, g: { r: 9, t: 480, v: 0.8, pkt: 200 }, p: { r: 14, t: 480, v: 0.8, pkt: 120 },
  k: { r: 17, t: 440, v: 0.7, pkt: 100 }, a: { r: 10, t: 330, v: 0.85, pkt: 80 }, f: { r: 14, t: 600, v: 0.75, pkt: 200 }, e: { r: 14, t: 640, v: 0.55, pkt: 200 },
  n: { r: 13, t: 620, v: 0.7, pkt: 120 }, z: { r: 19, t: 560, v: 0.7, pkt: 200 }, w: { r: 13, t: 1e9, v: 1, pkt: 150 }, b: { r: 14, t: 1e9, v: 0.65, pkt: 100 },
  B: { r: 12, v: 1.2 }, P: { r: 12, v: 0.65 }, Z: { r: 11, v: 0.8 },
};
const KACZKI_OKNO = { x: 455, y: 136 }, KACZKI_BRAUN = { x: 240, y: 240 }, KACZKI_ZIEMIA = 232, KACZKI_DYM = 0.3, KACZKI_KARA = 11;
const KACZKI_SMIGLA = [[92, 128, 50], [338, 112, 56]], KACZKI_ZAWORY = [[-56, 10], [-20, 23], [20, 23], [56, 10]];
const KACZKI_GADKI = {
  pudlo: ['PUDŁO! PROSZĘ WZIĄĆ NUMEREK', 'NIE TEN POKÓJ!', 'BRAK PIECZĄTKI!', 'STRZAŁ BEZ ZAŁĄCZNIKA!'],
  weszlo: ['PODBITE BEZ CZYTANIA!', 'PRZYJĘTO, WESZŁO W ŻYCIE!'],
  seria: ['KTO TO TERAZ PODBIJE?!', 'MOJE PIĘKNE PRZEPISY!'],
  czysto: ['IDĘ NA ZWOLNIENIE!'],
  swoj: ['ZA TO JEST OSOBNY DRUK!'],
};
const kaczkiWrog = o => !/[BPZ]/.test(o.typ);
const kaczkiLos = (a, b) => a + Math.random() * (b - a);

function kaczkiGada(k, mina) { const w = KACZKI_GADKI[mina]; k.urz = { mina, t: 90, s: w[Math.floor(Math.random() * w.length)] }; }
function kaczkiNowaFala(g) {
  const k = g.kaczki, fala = KACZKI_POZIOMY[g.level].fale[k.fala];
  k.kolejka = [...fala]; k.znaki = []; k.cd = k.fala ? 50 : 130; k.pudla = k.strzelil = k.uciekly = 0;
  k.maks = [...fala].reduce((n, c) => n + (/[BPZ]/.test(c) ? 0 : { p: 2, k: 4, n: 3 }[c] || 1), 0) + [5, 3, 2][g.diff];
  k.strzaly = k.maks;
}
function kaczkiDodaj(g, typ, pola = {}) {
  const k = g.kaczki, o = { typ, x: kaczkiLos(60, 380), y: KACZKI_ZIEMIA, vx: kaczkiLos(-0.5, 0.5), vy: -1, t: 0, pia: 0, zn: -1, ...pola };
  if (typ === 'g') { o.x = -15; o.y = kaczkiLos(70, 140); o.vx = 1; o.vy = 0; }
  if (typ === 'B') { o.x = -20; o.y = kaczkiLos(75, 120); }
  if (typ === 'P') o.y = -14;
  if (typ === 'e') o.dym = 1;
  if (kaczkiWrog(o) && !k.szef) { o.zn = k.znaki.length; k.znaki.push(0); }
  k.cele.push(o); return o;
}
function kaczkiWypusc(g, typ) {
  if (typ !== 'n') return kaczkiDodaj(g, typ);
  const klucz = { x: kaczkiLos(120, 320), y: KACZKI_ZIEMIA, vx: 0.6, vy: -1, kolej: 1 }; // trójka krąży wokół wspólnego środka
  for (let nr = 1; nr <= 3; nr++) kaczkiDodaj(g, 'n', { nr, klucz });
}
// Gdzie mierzyć; null: teraz nie warto strzelać. Korzysta z tego też lekkie przyciąganie celownika na klawiaturze.
function kaczkiPunkt(o) {
  if ((o.typ === 'f' && !kaczkiWidac(o)) || (o.typ === 'e' && o.dym > KACZKI_DYM) || (o.typ === 'n' && o.nr !== o.klucz.kolej)) return null;
  return { x: o.x + (o.typ === 'z' ? kaczkiStrona(o) * 11 : 0), y: o.y + (o.typ === 'g' ? 19 : 0) };
}
const kaczkiWidac = o => o.pia > 0 || o.t % 170 < 110;
const kaczkiStrona = o => Math.floor(o.t / 140) % 2 ? 1 : -1; // odsłonięta strona ZUS
const kaczkiZawor = (s, i) => s.zaw[i] > 0 && Math.floor(s.t / 150) % 2 === i % 2;
const kaczkiKartki = s => [0, 1, 2].map(i => { const a = s.kat + i * 2.094; return { x: s.x + Math.sin(a) * 46, y: s.y + Math.cos(a) * 9, przod: Math.cos(a) > 0 }; });
const kaczkiPole = (s, i) => ({ x: s.x - 54 + i % 4 * 36, y: s.y - 8 + (i >> 2) * 32 });
function kaczkiSmiglo(g, x, y) {
  return !!KACZKI_POZIOMY[g.level].wiatraki && KACZKI_SMIGLA.some(([hx, hy, len], w) => [0, 1, 2].some(i => {
    const a = g.kaczki.t * 0.012 * (w ? -1 : 1) + i * 2.094, d = (x - hx) * Math.cos(a) + (y - hy) * Math.sin(a);
    return d > 0 && d < len && Math.abs((y - hy) * Math.cos(a) - (x - hx) * Math.sin(a)) < 5;
  }));
}

function kaczkiTraf(g, o) {
  const k = g.kaczki, zdejmij = () => { o.koniec = true; if (o.zn >= 0) k.znaki[o.zn] = 1; };
  g.score += Math.round(KACZKI_CELE[o.typ].pkt * Math.min(3, 1 + k.seria * 0.1));
  g.events.push({ type: 'pop', x: o.x, y: o.y });
  if (o.typ === 'p' && !o.spada) { o.spada = true; o.vy = -1.2; o.vx = kaczkiLos(-0.5, 0.5); o.t = 0; return; }
  if (o.typ === 'k') for (const vx of [-1.3, 0, 1.3]) kaczkiDodaj(g, 'a', { x: o.x, y: o.y, vx, vy: vx ? -0.5 : -1.1 });
  if (o.typ === 'n') o.klucz.kolej++;
  if (o.typ === 'g') { k.cele.push({ typ: 'g', x: o.x, y: o.y, t: 0, pia: 0, zn: -1, wolny: true }); } // gołąb bez wezwania wraca do domu
  zdejmij();
}
function kaczkiUciekl(g, o, dmg = KACZKI_KARA) {
  const k = g.kaczki;
  o.koniec = true; if (o.zn >= 0) k.znaki[o.zn] = -1;
  k.seria = 0; k.uciekly++; kaczkiGada(k, 'weszlo');
  g.events.push({ type: 'warp', text: o.spada ? 'DORĘCZONO!' : 'WESZŁO W ŻYCIE!', x: o.x, y: o.y + 90 });
  hurtArcade(g, dmg);
}
// Strzał w szefa: 1 trafiony, tekst: zasłonięty, 0: obok.
function kaczkiTrafSzefa(g, x, y, zapas) {
  const s = g.kaczki.szef;
  if (!s) return 0;
  const blisko = (p, r) => Math.hypot(x - p.x, y - p.y) < r + zapas;
  let traf = 0, blok = '';
  if (s.kind === 'sterowiec' && s.faza === 1) {
    const i = KACZKI_ZAWORY.findIndex(([dx, dy], i) => s.zaw[i] > 0 && blisko({ x: s.x + dx, y: s.y + dy }, 11));
    if (i >= 0 && kaczkiZawor(s, i)) { s.zaw[i]--; traf = 1; } else if (i >= 0 || Math.hypot((x - s.x) / 82, (y - s.y) / 27) < 1) blok = i >= 0 ? 'ZAWÓR ZAMKNIĘTY!' : 'SAMA POWŁOKA!';
  } else if (s.kind === 'sterowiec') traf = blisko(s, 22) ? 1 : 0;
  else if (s.faza === 1) {
    if (Math.abs(x - s.x) < 76 && Math.abs(y - s.y) < 52) {
      const p = kaczkiPole(s, s.akt);
      if (s.akt >= 0 && Math.abs(x - p.x) < 17 + zapas / 2 && Math.abs(y - p.y) < 15 + zapas / 2) { s.par[s.akt] = 0; traf = 1; s.akt = -1; s.zmiana = s.t + 50; } else blok = 'TEN NIE OBOWIĄZUJE!';
    }
  } else if (kaczkiKartki(s).some(p => p.przod && Math.abs(x - p.x) < 14 && Math.abs(y - p.y) < 17)) blok = 'ZASŁANIA ZAŁĄCZNIK!';
  else traf = blisko(s, 17) ? 1 : 0;
  if (!traf) return blok;
  s.hp--; s.flash = 10; g.score += 250; g.events.push({ type: 'bosshit', x, y });
  if (s.hp <= 0) {
    for (const o of g.kaczki.cele) if (kaczkiWrog(o)) o.koniec = true;
    g.score += 3000; g.events.push({ type: 'boom', x: s.x, y: s.y + 30 }); clearLevel(g);
  } else if (s.faza === 1 && s.hp <= s.drugie) {
    s.faza = 2; s.t = 0; s.sx = s.x; s.sy = s.y; g.events.push({ type: 'boom', x: s.x, y: s.y + 30 }, { type: 'rule', text: s.kind === 'wielka' ? 'ZOSTAŁA GOŁA PIECZĘĆ!' : 'UCHODZI Z NIEGO POWIETRZE!' });
  }
  return 1;
}
function kaczkiPodswietl(s) { const wolne = s.par.flatMap((v, i) => v && i !== s.akt ? [i] : []); if (wolne.length) s.akt = wolne[Math.floor(Math.random() * wolne.length)]; }

function kaczkiStrzel(g, mysz) {
  const k = g.kaczki, { x, y } = k, zapas = [4, 1, 0][g.diff] + (mysz ? 0 : 5);
  if (k.odrzut) return;
  if (!k.strzaly) { g.events.push({ type: 'empty' }); return; }
  k.strzaly--; k.odrzut = 14; k.strzelil++; k.stygnie = 0; k.wiazka = { x, y, t: 9 };
  g.events.push({ type: 'kaczkiStrzal' });
  const pudlo = (s, mina = 'pudlo') => { k.seria = 0; k.pudla++; kaczkiGada(k, mina); if (s) g.events.push({ type: 'clank', text: s, x, y: y + 125 }); };
  if (kaczkiSmiglo(g, x, y)) return pudlo('WIATRAK ZASŁONIŁ!');
  const obok = o => { const r = KACZKI_CELE[o.typ].r; return Math.hypot(x - o.x, y - o.y - (o.typ === 'g' ? 19 : 0)) < r + zapas; };
  const blisko = k.cele.filter(o => kaczkiWrog(o) && !o.wolny && obok(o)), trafione = [];
  let blok = '';
  for (const o of blisko) {
    if (o.typ === 'f' && !kaczkiWidac(o)) continue;
    if (o.typ === 'e' && o.dym > KACZKI_DYM) blok = 'SAM DYM!';
    else if (o.typ === 'n' && o.nr !== o.klucz.kolej) blok = 'NIE PO KOLEI!';
    else if (o.typ === 'z' && (x - o.x) * kaczkiStrona(o) < -2) blok = 'TARCZA ZE SKŁADEK!';
    else { trafione.push(o); if (o.typ === 'n') break; }
  }
  const szef = trafione.length ? 0 : kaczkiTrafSzefa(g, x, y, zapas), ile = trafione.length + (szef === 1 ? 1 : 0);
  if (ile) {
    const bylo = k.seria; k.seria += ile;
    for (const o of trafione) kaczkiTraf(g, o);
    if (ile > 1) { g.score += 200 * ile; g.events.push({ type: 'tax', text: 'DWA ZA JEDNYM STRZAŁEM!', x, y: y + 105 }); }
    // celna seria oddaje ładunki, a u szefa każdy celny strzał jest darmowy
    if (k.szef || Math.floor(k.seria / 4) > Math.floor(bylo / 4)) k.strzaly = Math.min(k.maks, k.strzaly + 1);
    if (Math.floor(k.seria / 6) > Math.floor(bylo / 6)) kaczkiGada(k, 'seria');
    return;
  }
  const swoj = k.cele.find(o => !o.wolny && (!kaczkiWrog(o) || o.typ === 'g') && Math.hypot(x - o.x, y - o.y) < 11);
  if (swoj) {
    swoj.wolny = true; if (swoj.zn >= 0) k.znaki[swoj.zn] = -1;
    pudlo('', 'swoj'); g.events.push({ type: 'warp', text: { B: 'TO BYŁ LIST OD BABCI!', P: 'TO BYŁA KIEŁBASA!', Z: 'TO BYŁ ZWROT PODATKU!', g: 'GOŁĄB NIEWINNY!' }[swoj.typ], x, y: y + 90 });
    hurtArcade(g, 10); return;
  }
  pudlo(blok || szef);
}

function kaczkiRuszCel(g, o, tempo) {
  const k = g.kaczki, C = KACZKI_CELE[o.typ], v = tempo * C.v * (o.pia > 0 ? 0.35 : 1);
  o.pia = Math.max(0, o.pia - 1); o.t += tempo * (o.pia ? 0.5 : 1);
  if (o.wolny) { // spłoszony albo zwolniony ze służby
    if (o.typ === 'P') o.y += 3; else { o.x -= 2.2; o.y -= 1.6; }
    o.koniec = o.x < -30 || o.y < -30 || o.y > H + 20; return;
  }
  const dobre = (s, ile) => { o.koniec = true; g.score += ile; g.events.push({ type: 'tax', text: s, x: o.x, y: o.y + 140 }); };
  if (o.typ === 'B') { o.x += v; o.y += Math.sin(o.t / 22) * 0.4; if (o.x > W + 20) { k.strzaly = Math.min(k.maks, k.strzaly + 1); dobre('LIST OD BABCI: +1 ŁADUNEK', 300); } return; }
  if (o.typ === 'Z') { o.y -= v; o.x += Math.sin(o.t / 28) * 1.2; if (o.y < 40) dobre('ZWROT PODATKU DOSZEDŁ!', 500); return; }
  if (o.typ === 'P') {
    o.y += v; o.x += Math.sin(o.t / 34) * 0.5;
    if (o.y > KACZKI_ZIEMIA) { o.koniec = true; g.player.hp = Math.min(g.player.maxHp, g.player.hp + 15); g.events.push({ type: 'eat', x: o.x, y: o.y + 60 }); }
    return;
  }
  const doCelu = (x, y, v) => { const d = Math.hypot(x - o.x, y - o.y); if (d < 9) return true; o.x += (x - o.x) / d * v; o.y += (y - o.y) / d * v; };
  if (o.typ === 'b') { if (doCelu(KACZKI_BRAUN.x, 196, v)) { o.koniec = true; k.seria = 0; g.events.push({ type: 'thud' }); hurtArcade(g, 12); } return; }
  if (o.typ === 'w') {
    if (doCelu(k.szef.x, k.szef.y, v)) {
      const s = k.szef, i = s.faza === 1 ? s.par.indexOf(0) : -1; o.koniec = true;
      if (i >= 0) { s.par[i] = 1; s.hp++; g.events.push({ type: 'warp', text: 'NOWELIZACJA PRZYWRÓCIŁA PARAGRAF!', x: s.x, y: s.y + 60 }); }
    }
    return;
  }
  if (o.spada) { // polecony leci w dół, póki ktoś go nie dobije
    o.vy += 0.035 * tempo * (o.pia ? 0.2 : 1); o.y += o.vy * (o.pia ? 0.4 : 1) * tempo; o.x = clamp(o.x + o.vx, 20, 410);
    if (o.y > KACZKI_ZIEMIA) kaczkiUciekl(g, o); return;
  }
  const wiatr = KACZKI_POZIOMY[g.level].wiatr && !o.pia ? k.wiatr : 0;
  if (o.t > C.t) { if (doCelu(KACZKI_OKNO.x, KACZKI_OKNO.y, 1.25 * tempo * (o.pia ? 0.35 : 1))) kaczkiUciekl(g, o); return; } // vacatio legis minęło: kurs na okienko
  const odbij = (p, lo = 70) => { if (p.x < 26) p.vx = Math.abs(p.vx); if (p.x > 405) p.vx = -Math.abs(p.vx); if (p.y < lo) p.vy = Math.abs(p.vy); if (p.y > 168) p.vy = -Math.abs(p.vy || 1); };
  const zwrot = co => { if (o.t < (o.nast ??= co)) return false; o.nast = o.t + co; return true; };
  if (o.typ === 'g') { o.x += v; o.y += Math.sin(o.t / 30) * 0.5; if (o.x > 400) o.t = Math.max(o.t, C.t); return; }
  if (o.typ === 'r') { // zawis, potem zryw
    const faza = o.t % 92;
    if (faza < 60) { if (o.y > 168) o.y -= 2 * v; else { o.y += Math.sin(o.t / 5) * 0.3; o.cel = null; } }
    else { o.cel ??= { x: clamp(o.x + kaczkiLos(-130, 130), 40, 395), y: kaczkiLos(75, 160) }; doCelu(o.cel.x, o.cel.y, 3.4 * v); }
    o.x = clamp(o.x + wiatr, 26, 405); return;
  }
  if (o.typ === 'n') { const c = o.klucz; if (o.nr === 3 || !k.cele.some(p => p.klucz === c && p.nr > o.nr)) { odbij(c, 95); c.x += c.vx * v + wiatr; c.y += c.vy * v; } const a = o.t / 42 + o.nr * 2.094; o.x = c.x + Math.cos(a) * 34; o.y = c.y + Math.sin(a) * 24; return; }
  if (o.typ === 'f' && !o.pia) { const byl = o.widac ?? true; o.widac = kaczkiWidac(o); if (byl && !o.widac) { o.x = clamp(o.x + kaczkiLos(-120, 120), 40, 395); o.y = kaczkiLos(80, 160); } }
  if (o.typ === 'e') o.dym = Math.min(1, o.dym + 0.002);
  if (o.typ === 'a') { o.vx *= 0.99; if (Math.abs(o.vx) < 0.5) o.vx = o.vx < 0 ? -0.5 : 0.5; }
  else if (o.y < 168 && zwrot(o.typ === 'd' ? 75 : 130)) { const a = kaczkiLos(0, 6.28); o.vx = Math.cos(a); o.vy = Math.sin(a) * 0.6; }
  odbij(o);
  o.x = clamp(o.x + o.vx * v + wiatr, 20, 412); o.y += (o.vy * (o.y > 168 ? 1.8 : 1) + Math.sin(o.t / 9) * 0.35) * v;
}

function kaczkiSzefStart(g, kind) {
  const k = g.kaczki, drugie = Math.round((kind === 'wielka' ? 10 : 6) * TRUD[g.diff].hp), hp = 8 + drugie;
  k.szef = g.boss = { kind, hp, maxHp: hp, drugie, x: kind === 'wielka' ? 215 : -90, y: kind === 'wielka' ? -60 : 100, vx: 0.6, t: 0, faza: 1, flash: 0, pia: 0, kat: 0, n: 0, nast: 150, zaw: [2, 2, 2, 2], par: Array(8).fill(1), akt: 2 };
  k.maks = k.strzaly = [10, 8, 7][g.diff]; k.znaki = []; g.events.push({ type: 'boss', kind });
}
function kaczkiRuszSzefa(g, tempo) {
  const k = g.kaczki, s = k.szef, v = tempo * (s.pia > 0 ? 0.4 : 1), wejscie = Math.min(1, s.t / 60);
  s.t += v; s.pia = Math.max(0, s.pia - 1); s.flash = Math.max(0, s.flash - 1);
  const tor = (x, y) => { s.x += (x - s.x) * 0.04 * wejscie * v; s.y += (y - s.y) * 0.04 * wejscie * v; };
  if (s.faza === 1 && s.kind === 'sterowiec') { s.x += s.vx * v; if (s.x > 310) s.vx = -0.6; if (s.x < 115) s.vx = 0.6; s.y = 100 + Math.sin(s.t / 60) * 10; }
  else if (s.faza === 1) { tor(215 + Math.sin(s.t / 110) * 60, 116); if (s.t > (s.zmiana ??= 130)) { s.zmiana = s.t + 105; kaczkiPodswietl(s); } }
  else if (s.kind === 'sterowiec') tor(215 + Math.sin(s.t / 52) * 165, 108 + Math.sin(s.t / 31) * 42);
  else { s.kat += 0.028 * v; tor(215 + Math.sin(s.t / 80) * 140, 108 + Math.sin(s.t / 47) * 34); }
  if ((s.nast -= tempo) > 0 || k.cele.filter(kaczkiWrog).length > 3) return;
  const lista = s.kind === 'sterowiec' ? 'bdebr' : s.faza === 1 ? 'wbdwz' : 'bdbfr', typ = lista[s.n++ % lista.length];
  s.nast = (s.kind === 'sterowiec' ? 260 : s.faza === 1 ? 165 : 190) / TRUD[g.diff].rate;
  kaczkiDodaj(g, typ, typ === 'w' ? { x: s.n % 2 ? 10 : 410, y: 190 } : 'zfr'.includes(typ) ? {} : { x: clamp(s.x, 30, 400), y: s.y + 30 });
}

MINI.kaczki = {
  init(g) {
    g.kaczki = { t: 0, x: 240, y: 130, vx: 0, vy: 0, cele: [], fala: 0, kolejka: [], znaki: [], strzaly: 0, maks: 0, seria: 0, odrzut: 0, stygnie: 0, wiazka: null, piana: false, wiatr: 0, spawn: 0, cd: 0, urz: { mina: '', t: 0, s: '' }, szef: null };
    Object.assign(g.player, KACZKI_BRAUN); kaczkiNowaFala(g);
  },
  step(g, inp) {
    const k = g.kaczki, p = g.player, plan = KACZKI_POZIOMY[g.level], mysz = inp.mouse;
    const tempo = (mysz ? 1 : 0.8) * [0.85, 1, 1.12][g.diff]; // klawiatura goni wolniej, więc cele też zwalniają
    k.t++; p.t++; p.flash = Math.max(0, p.flash - 1); k.odrzut = Math.max(0, k.odrzut - 1); k.urz.t = Math.max(0, k.urz.t - 1);
    if (k.wiazka && --k.wiazka.t <= 0) k.wiazka = null;
    k.wiatr = plan.wiatr ? Math.sin(k.t / 150) * 0.7 : 0;
    if (mysz) { k.x = mysz.x; k.y = mysz.y; k.vx = k.vy = 0; }
    else {
      for (const [os, v] of [['x', 'vx'], ['y', 'vy']]) { k[v] = inp[os] ? clamp((Math.sign(k[v]) === -inp[os] ? 0 : k[v]) + inp[os] * 0.24, -4.6, 4.6) : k[v] * 0.6; k[os] += k[v]; }
      const cel = k.cele.filter(o => kaczkiWrog(o) && !o.wolny).map(kaczkiPunkt).filter(Boolean).map(c => ({ ...c, d: Math.hypot(c.x - k.x, c.y - k.y) })).sort((a, b) => a.d - b.d)[0];
      if (cel && cel.d < 26 && !(inp.x && inp.y)) { if (!inp.x) k.x += (cel.x - k.x) * 0.14; if (!inp.y) k.y += (cel.y - k.y) * 0.14; }
    }
    k.x = clamp(k.x, 4, W - 4); k.y = clamp(k.y, 40, 238); p.face = k.x < p.x ? -1 : 1;
    if (!k.strzaly && ++k.stygnie > 170) { k.stygnie = 0; k.strzaly = k.szef ? 3 : 1; g.events.push({ type: 'coin' }); } // puste oko stygnie i samo się ładuje
    k.piana = !!inp.foam && g.foam > 0;
    if (k.piana) {
      g.foam = Math.max(0, g.foam - 1.2); g.events.push({ type: 'spritz' });
      for (const o of k.cele) if (kaczkiWrog(o) && Math.hypot(o.x - k.x, o.y - k.y) < 46) { o.pia = 70; if (o.dym) o.dym = Math.max(0, o.dym - 0.03); }
      if (k.szef && Math.hypot(k.szef.x - k.x, k.szef.y - k.y) < 60) k.szef.pia = 50;
    } else if (!inp.foam) g.foam = Math.min(100, g.foam + 0.17);
    if (inp.hit || inp.laser || inp.jump) kaczkiStrzel(g, mysz);
    if (g.state !== 'play' || g.cleared) return;
    if (k.szef) kaczkiRuszSzefa(g, tempo);
    for (const o of k.cele) { if (!o.koniec) kaczkiRuszCel(g, o, tempo); if (g.state !== 'play') return; }
    k.cele = k.cele.filter(o => !o.koniec);
    if (k.szef) return;
    if (k.cd > 0) { k.cd--; return; }
    const ilu = k.cele.filter(o => kaczkiWrog(o) && !o.wolny).length;
    if (k.kolejka.length) { if (--k.spawn <= 0 && ilu < 3 + (g.diff > 1)) { kaczkiWypusc(g, k.kolejka.shift()); k.spawn = 60 / TRUD[g.diff].rate; } return; }
    if (ilu) return;
    g.score += k.strzaly * 20;
    if (!k.pudla && !k.uciekly) { g.score += 500; p.hp = Math.min(p.maxHp, p.hp + 5); kaczkiGada(k, 'czysto'); g.events.push({ type: 'tax', text: 'FALA BEZ PUDŁA!', x: W / 2, y: 245 }); }
    if (++k.fala < plan.fale.length) kaczkiNowaFala(g); else if (plan.szef) kaczkiSzefStart(g, plan.szef); else clearLevel(g);
  },
  draw() { kaczkiRysuj(); },
  hud() { kaczkiHud(); },
  thumb: [1, 130, 85, g => {
    const k = g.kaczki; Object.assign(k, { x: 286, y: 122, cd: 999, t: 400, wiazka: { x: 286, y: 122, t: 9 } });
    k.cele = [['d', 286, 122], ['r', 182, 118], ['d', 220, 148], ['z', 318, 160]].map(([typ, x, y]) => ({ typ, x, y, vx: 0, vy: 0, t: 150, pia: 0, zn: -1 }));
  }],
  cursor: 'none',
};

// --- rysowanie ---
const kaczkiTla = {};
function kaczkiTlo(nazwa) {
  return kaczkiTla[nazwa] ??= (() => {
    const tyl = canvas(W + 16, H + 16), przod = canvas(W + 16, H + 16); let c = tyl.getContext('2d'); c.translate(8, 8);
    const r = (x, y, w, h, kol) => { c.fillStyle = kol; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const kolo = (x, y, rad, kol) => { for (let dy = -rad; dy <= rad; dy++) { const w = Math.round(Math.sqrt(rad * rad - dy * dy)); r(x - w, y + dy, w * 2, 1, kol); } };
    const los = i => { const s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s); };
    const niebo = kolory => { const h = 244 / kolory.length; kolory.forEach((kol, i) => { r(-8, -8 + i * h, W + 16, h + 1, kol); if (i) for (let x = -8; x < W + 8; x += 4) r(x + i % 2 * 2, -8 + i * h - 2, 2, 2, kol); }); };
    const wzgorza = (y, amp, dl, kol) => { for (let x = -8; x < W + 8; x += 2) { const h = y + Math.sin(x / dl) * amp + Math.sin(x / dl * 2.3 + 1) * amp * 0.4; r(x, h, 2, H - h + 8, kol); } };
    const chmura = (x, y, s, kol) => { r(x, y, 46 * s, 7 * s, kol); r(x + 8 * s, y - 5 * s, 26 * s, 6 * s, kol); r(x + 16 * s, y - 9 * s, 12 * s, 5 * s, kol); };
    const gwiazdy = () => { for (let i = 0; i < 70; i++) r(los(i) * W, los(i + 99) * 130, 1, 1, i % 4 ? '#8890b8' : '#fff'); };
    const domy = (y, kol, okno, min, max, ziarno) => { for (let x = -8, i = ziarno; x < W + 8; i++) { const w = 26 + los(i) * 34, h = min + los(i + 50) * (max - min); r(x, y - h, w, H, kol); if (i % 3 === 0) r(x + w / 2, y - h - 9, 2, 9, kol); for (let oy = y - h + 6; oy < y - 6; oy += 11) for (let ox = x + 5; ox < x + w - 6; ox += 9) if (los(ox * 3 + oy) > 0.45) r(ox, oy, 4, 5, okno); x += w + 1; } };
    let ziemia = ['#3c5c28', '#5c8438', '#7ca848'];
    if (nazwa === 'pole') {
      niebo(['#40508c', '#6c64a0', '#a87898', '#dc8c80', '#f0b078', '#f8d890']); kolo(150, 176, 30, '#fff0b0'); kolo(150, 176, 25, '#fff8d8');
      chmura(40, 80, 1, '#e0a0a0'); chmura(300, 62, 1.3, '#c890a8'); wzgorza(186, 8, 60, '#7c7888'); wzgorza(200, 6, 38, '#5c7058'); r(56, 184, 26, 20, '#6c4838'); for (let i = 0; i < 9; i++) r(52 + i * 2, 184 - i * 2, 34 - i * 4, 2, '#a83c30'); r(64, 192, 6, 7, '#ffe080');
      for (let x = -8; x < W; x += 15) r(x, 214 + x % 4, 7, 22, '#b89848'); ziemia = ['#806828', '#b89840', '#e0c058'];
    } else if (nazwa === 'dachy') {
      niebo(['#3868a8', '#5088c0', '#70a8d4', '#98c4e0', '#c0dcec']); chmura(70, 74, 1.2, '#e8f4fc'); chmura(330, 92, 1, '#e8f4fc'); domy(226, '#8098b0', '#b8d0e0', 30, 70, 3);
      for (const [dw, y, h] of [[44, 176, 60], [30, 138, 40], [18, 112, 28], [8, 94, 20], [2, 72, 24]]) r(222 - dw / 2, y, dw, h, '#a08c78'); for (let y = 142; y < 226; y += 7) for (let x = 210; x < 236; x += 6) r(x, y, 2, 3, '#6c5c50'); r(217, 118, 10, 9, '#f0e8c8');
      domy(238, '#6c5058', '#f0d090', 18, 46, 20); ziemia = ['#5c2c28', '#8c4438', '#b06048'];
    } else if (nazwa === 'magazyn' || nazwa === 'drukarnia') {
      const druk = nazwa === 'drukarnia'; r(-8, -8, W + 16, H + 16, druk ? '#3c4454' : '#54483c'); for (let y = 10; y < 230; y += 20) for (let x = y % 40 ? -8 : 8; x < W; x += 34) r(x, y, 32, 18, druk ? '#434c5e' : '#5c5044');
      for (let x = 20; x < W; x += 110) { r(x, 48, 50, 30, '#20242c'); r(x + 3, 51, 44, 24, druk ? '#98b0c8' : '#d8c088'); r(x + 24, 51, 2, 24, '#20242c'); }
      if (druk) for (let x = 4; x < 420; x += 140) { r(x, 150, 116, 86, '#242c38'); r(x + 3, 153, 110, 80, '#5c6c80'); for (let i = 0; i < 3; i++) { kolo(x + 22 + i * 36, 178, 14, '#242c38'); kolo(x + 22 + i * 36, 178, 11, '#a0acb8'); r(x + 20 + i * 36, 168, 4, 20, '#5c6c80'); } r(x + 10, 200, 96, 8, '#f0ece0'); for (let i = 0; i < 9; i++) r(x + 14 + i * 10, 203, 6, 1, '#888'); r(x + 90, 158, 6, 6, '#e03030'); }
      else for (let x = 2; x < 424; x += 72) { r(x, 92, 66, 144, '#2c2018'); for (let p = 0; p < 5; p++) { r(x + 3, 95 + p * 28, 60, 24, '#443224'); for (let i = 0; i < 8; i++) { const h = 14 + los(x + p * 9 + i) * 8; r(x + 4 + i * 7.3, 119 + p * 28 - h, 6, h, ['#94443c', '#3c6484', '#a88840', '#4c7450', '#84807c'][Math.floor(los(x * 3 + p * 7 + i) * 5)]); r(x + 5 + i * 7.3, 123 + p * 28 - h, 4, 3, '#e8e0c8'); } } }
      ziemia = druk ? ['#242830', '#3c4450', '#586474'] : ['#33281e', '#5c4834', '#7c6448'];
    } else if (nazwa === 'farma') {
      niebo(['#4c90b8', '#70b0cc', '#98ccd8', '#c0e4dc', '#dcf0d8']); chmura(190, 70, 1.4, '#f0fcf8'); chmura(20, 96, 1, '#f0fcf8'); wzgorza(196, 10, 50, '#88b488'); wzgorza(212, 7, 30, '#60985c');
      for (const [x, y] of [[160, 168], [268, 164], [400, 172], [30, 172]]) { r(x, y, 2, 44, '#dce8e4'); for (const [dx, dy] of [[-1, -1], [1, -0.6], [0.1, 1]]) for (let i = 0; i < 13; i++) r(x + dx * i, y + dy * i, 2, 2, '#dce8e4'); }
    } else if (nazwa === 'bruksela') {
      niebo(['#0c1030', '#141c48', '#202c60', '#304078', '#485490']); gwiazdy(); kolo(74, 82, 17, '#e8e4c0'); kolo(81, 77, 14, '#141c48'); domy(232, '#1c2450', '#3c4880', 40, 84, 7);
      r(150, 120, 170, 116, '#28346c'); for (let x = 154; x < 316; x += 9) for (let y = 126; y < 226; y += 10) r(x, y, 6, 6, los(x + y * 7) > 0.5 ? '#f0d880' : '#3c4c88'); r(144, 114, 182, 7, '#3c4c88');
      for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI; r(235 + Math.cos(a) * 20 - 2, 88 + Math.sin(a) * 20 - 2, 4, 4, '#f2c230'); } domy(240, '#10142c', '#c8a850', 12, 34, 31); ziemia = ['#101428', '#242c50', '#3c4878'];
    } else if (nazwa === 'burza') {
      niebo(['#20242c', '#2c323c', '#3c444e', '#505a60', '#687270']); for (let i = 0; i < 9; i++) chmura(i * 62 - 40, 50 + i % 3 * 14, 1.8, i % 2 ? '#333a44' : '#3c444e'); wzgorza(200, 7, 44, '#38443c');
      for (let x = 20; x < 420; x += 58) { r(x, 178, 4, 50, '#1c221e'); for (let i = 0; i < 5; i++) r(x - 11 + i * 1.5 + 4 - i, 176 - i * 7, 26 - i * 5, 8, i % 2 ? '#28342c' : '#223028'); } ziemia = ['#1c241c', '#303c2c', '#44543c'];
    } else {
      niebo(['#180c20', '#2c1030', '#481838', '#702438', '#a03c38', '#d06840']); gwiazdy(); domy(232, '#2c1428', '#804038', 24, 60, 12); for (let x = 30; x < 420; x += 44) { r(x, 150, 12, 86, '#3c1c30'); r(x + 2, 150, 3, 86, '#5c2c40'); r(x - 4, 144, 20, 6, '#5c2c40'); } r(10, 132, 418, 12, '#4c2438'); ziemia = ['#200c18', '#40182c', '#6c2c40'];
    }
    // okienko urzędu
    r(426, 84, 62, 160, '#15121a'); r(428, 92, 60, 152, '#a89c84'); for (let y = 100; y < 236; y += 12) for (let x = y % 24 ? 428 : 436; x < 486; x += 16) r(x, y, 14, 10, '#b8ac94'); r(420, 84, 68, 8, '#70342c'); r(422, 84, 66, 3, '#a04c3c');
    r(434, 112, 44, 48, '#15121a'); r(437, 115, 38, 42, '#2c3c34'); r(437, 115, 38, 6, '#3c5044'); r(430, 158, 52, 6, '#70543c'); r(430, 158, 52, 2, '#a88058'); r(440, 182, 30, 54, '#15121a'); r(442, 184, 26, 52, '#5c3c28'); r(462, 208, 3, 3, '#f2c230');
    sign(c, 'URZĄD', 456, 92, '#a81c24', '#fff', 8);
    c = przod.getContext('2d'); c.translate(8, 8);
    r(-8, 234, W + 16, 50, ziemia[0]); r(-8, 234, W + 16, 3, ziemia[1]); for (let x = -8; x < W + 8; x += 3) { const h = 2 + los(x) * 7; if (!/magazyn|drukarnia|dachy|bruksela|noc/.test(nazwa)) r(x, 235 - h, 2, h + 2, los(x + 7) > 0.6 ? ziemia[2] : ziemia[1]); else if (x % 24 < 2) r(x, 237, 1, 40, ziemia[1]); }
    return { tyl, przod };
  })();
}
const kaczkiR = (x, y, w, h, kol) => { ctx.fillStyle = kol; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function kaczkiKartka(x, y, w, h, kol = '#f4f0e0', obwod = '#15121a') { const l = x - w / 2, t = y - h / 2; kaczkiR(l - 1, t - 1, w + 2, h + 2, obwod); kaczkiR(l, t, w, h, kol); }
function kaczkiSkrzydla(x, y, dx, kol = '#fff') {
  const up = (clock >> 3) % 2;
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const w = 11 - i * 3, px = x + d * (dx + w / 2), py = y + (up ? -3 - i * 3 : 1 + i * 3); kaczkiR(px - w / 2 - 1, py - 1, w + 2, 5, '#15121a'); kaczkiR(px - w / 2, py, w, 3, i % 2 ? '#c8d4e4' : kol); }
}
function kaczkiRysujCel(o) {
  const R = kaczkiR, x = Math.round(o.x), y = Math.round(o.y), linie = (n, w, dy = 0) => { for (let i = 0; i < n; i++) R(x - w / 2, y + dy + i * 3, i % 2 ? w * 0.7 : w, 1, '#8c8878'); };
  const pieczec = (px, py, s, kol = '#c8202c') => { R(px - s, py - s + 1, s * 2, s * 2 - 2, kol); R(px - s + 1, py - s, s * 2 - 2, s * 2, kol); };
  if (o.typ === 'd') { kaczkiSkrzydla(x, y, 7); kaczkiKartka(x, y, 16, 21); R(x - 8, y - 10, 16, 6, '#2848a0'); R(x - 2, y - 9, 4, 4, '#f2c230'); linie(4, 11, -2); R(x - 5, y + 7 - 1, 3, 2, '#c8202c'); }
  else if (o.typ === 'a') { kaczkiSkrzydla(x, y, 4); kaczkiKartka(x, y, 11, 14, '#fff8c8'); R(x - 1, y - 9, 3, 5, '#7c8ca0'); linie(3, 7, -2); }
  else if (o.typ === 'r') {
    for (const d of [-1, 1]) { R(x + d * 12 - 2, y - 7, 4, 7, '#15121a'); R(x + d * 12 - ((clock >> 1) % 2 ? 9 : 4), y - 9, (clock >> 1) % 2 ? 18 : 8, 2, '#c8d4e0'); R(Math.min(x, x + d * 12), y - 2, 12, 3, '#3c4450'); }
    kaczkiKartka(x, y + 1, 16, 11, '#5c6c80'); R(x - 7, y - 3, 14, 2, '#98a8b8'); R(x - 2, y + 1, 5, 4, '#15121a'); R(x - 1, y + 2, 3, 2, o.t % 92 > 48 ? '#ffd840' : '#ff3830'); R(x - 6, y + 7, 2, 4, '#15121a'); R(x + 4, y + 7, 2, 4, '#15121a');
  } else if (o.typ === 'g') {
    const up = (clock >> 3) % 2; R(x - 9, y - 4, 17, 9, '#15121a'); R(x - 8, y - 3, 15, 7, '#8c98a8'); R(x + 5, y - 9, 8, 8, '#15121a'); R(x + 6, y - 8, 6, 6, '#8478a0'); R(x + 9, y - 7, 2, 2, '#fff'); R(x + 12, y - 5, 3, 2, '#40384c'); R(x - 14, y - 2, 6, 4, '#5c6878');
    R(x - 6, up ? y - 12 : y, 10, 9, '#15121a'); R(x - 5, up ? y - 11 : y + 1, 8, 7, '#b8c4d0'); R(x + 5, y - 11, 7, 3, '#2848a0');
    if (!o.wolny) { R(x - 1, y + 5, 1, 7, '#15121a'); R(x + 2, y + 5, 1, 7, '#15121a'); kaczkiKartka(x, y + 19, 19, 13); R(x - 9, y + 13, 18, 4, '#c8202c'); linie(2, 13, 20); }
  } else if (o.typ === 'p') { if (!o.spada) kaczkiSkrzydla(x, y, 11); ctx.save(); ctx.translate(x, y); if (o.spada) ctx.rotate(o.t / 9); kaczkiKartka(0, 0, 24, 16, '#e8d0a0'); R(-12, -8, 24, 1, '#b89860'); for (let i = 0; i < 8; i++) { R(-12 + i, -8 + i, 2, 1, '#a88850'); R(10 - i, -8 + i, 2, 1, '#a88850'); } R(-10, 2, 8, 4, '#c8202c'); R(5, 1, 5, 5, '#2848a0'); ctx.restore(); if (o.spada) text(ctx, '!', x, y - 25, '#ffd840', 12, 'center'); }
  else if (o.typ === 'k') { kaczkiSkrzydla(x, y, 13); for (const d of [4, 2, 0]) kaczkiKartka(x + d - 2, y - d + 2, 25, 22, d ? '#d8d0b8' : '#f4f0e0'); R(x - 15, y - 1, 27, 4, '#a8382c'); R(x - 4, y - 9, 4, 22, '#a8382c'); text(ctx, '×3', x + 6, y - 9, '#fff', 8, 'center'); }
  else if (o.typ === 'f') {
    if (!kaczkiWidac(o)) { if (o.t % 170 > 138) { const s = (170 - o.t % 170) / 2 + 5; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) R(x + dx * s, y + dy * s, 3, 3, '#58f088'); } return; }
    if (o.t % 170 > 90 && !o.pia && (clock >> 2) % 2) ctx.globalAlpha = 0.45;
    kaczkiSkrzydla(x, y, 12, '#a0f0c0'); kaczkiKartka(x, y, 27, 21, '#48545c'); R(x - 11, y - 8, 22, 14, '#0c2818'); text(ctx, 'KSeF', x, y - 8, '#58f088', 8, 'center'); R(x - 11, y - 8 + clock / 2 % 14, 22, 1, '#58f08860'); R(x + 8, y + 7, 3, 2, '#ff3830'); ctx.globalAlpha = 1;
  } else if (o.typ === 'e') {
    kaczkiSkrzydla(x, y, 10); kaczkiKartka(x, y, 22, 20, '#686474'); R(x - 9, y - 8, 18, 3, '#a8a4b8'); text(ctx, 'ETS', x, y - 5, '#ffe8a0', 8, 'center'); for (const d of [-7, 3]) { R(x + d - 1, y - 18, 6, 9, '#15121a'); R(x + d, y - 17, 4, 8, '#8c5044'); }
    const n = Math.round(13 * o.dym); for (let i = 0; i < n; i++) { const a = i * 2.4 + clock / 40, d = 6 + i % 4 * 4; for (const [s, kol] of [[7, '#3c3844'], [5, i % 2 ? '#686474' : '#7c7888']]) R(x + Math.cos(a) * d - s, y + Math.sin(a) * d * 0.8 - s, s * 2, s * 2, kol); } if (o.dym > KACZKI_DYM) text(ctx, 'ETS', x, y - 6, '#ffe8a0', 9, 'center');
  } else if (o.typ === 'n') { const teraz = o.nr === o.klucz.kolej; kaczkiSkrzydla(x, y, 7); kaczkiKartka(x, y, 18, 20, teraz ? '#fff0a0' : '#c8c4b8', teraz && clock % 20 < 12 ? '#ffd840' : '#15121a'); text(ctx, '§' + o.nr, x, y - 7, teraz ? '#ff4038' : '#fff', 10, 'center'); }
  else if (o.typ === 'z') {
    const s = kaczkiStrona(o), zaraz = o.t % 140 > 115 && (clock >> 2) % 2; kaczkiSkrzydla(x, y, 15); kaczkiKartka(x, y, 32, 24, '#388048'); R(x - 16, y - 12, 32, 3, '#78c888'); R(s > 0 ? x + 1 : x - 15, y - 7, 14, 16, '#f4f0e0'); pieczec(x + s * 8, y + 1, 5); text(ctx, 'ZUS', x, y - 26, '#ffe8a0', 9, 'center');
    for (const [w, h, kol] of [[16, 32, '#15121a'], [14, 30, zaraz ? '#fff' : '#8c98a8'], [10, 22, '#5c6c80'], [4, 14, '#c8d4e0']]) R(x - s * 11 - w / 2, y - h / 2, w, h, kol);
  } else if (o.typ === 'w') { kaczkiSkrzydla(x, y, 8, '#ffd0f0'); kaczkiKartka(x, y, 19, 20, '#f8d8f0', clock % 16 < 8 ? '#ff60c0' : '#15121a'); text(ctx, '+§', x, y - 7, '#ff70d0', 9, 'center'); }
  else if (o.typ === 'b') { R(x - 4, y - 15, 8, 11, '#15121a'); R(x - 3, y - 14, 6, 10, '#a87044'); R(x - 11, y - 5, 22, 10, '#15121a'); R(x - 10, y - 4, 20, 8, '#70442c'); R(x - 10, y + 3, 20, 4, clock % 14 < 7 ? '#ff4038' : '#c8202c'); }
  else if (o.typ === 'B') {
    const up = (clock >> 3) % 2; R(x - 12, y - 3, 22, 8, '#15121a'); R(x - 11, y - 2, 20, 6, '#fff'); R(x + 8, y - 9, 5, 9, '#15121a'); R(x + 9, y - 8, 3, 8, '#fff'); R(x + 9, y - 12, 7, 6, '#15121a'); R(x + 10, y - 11, 5, 4, '#fff'); R(x + 13, y - 10, 1, 1, '#111'); R(x + 15, y - 9, 10, 2, '#e84030'); R(x - 24, y + 1, 13, 2, '#e84030');
    for (let i = 0; i < 3; i++) { const wy = up ? y - 6 - i * 4 : y + 1 + i * 4; R(x - 8 + i, wy - 1, 13 - i * 2, 6, '#15121a'); R(x - 7 + i, wy, 11 - i * 2, 4, i > 1 ? '#303038' : '#fff'); } if (!o.wolny) { kaczkiKartka(x + 22, y - 1, 12, 9, '#ffe0e8'); R(x + 20, y - 3, 2, 2, '#e02848'); R(x + 23, y - 3, 2, 2, '#e02848'); R(x + 21, y - 1, 3, 2, '#e02848'); }
  } else if (o.typ === 'P') { if (!o.wolny) { for (let i = 0; i < 6; i++) R(x - 16 + i, y - 20 - i * 1.6, 32 - i * 2, 2, i % 2 ? '#fff' : '#d82838'); for (const d of [-1, 1]) for (let i = 0; i < 9; i++) R(x + d * (15 - i), y - 18 + i * 1.5, 1, 2, '#e8e0d0'); } kaczkiKartka(x, y + 1, 20, 14, '#b88850'); R(x - 2, y - 6, 4, 14, '#e8d0a0'); R(x - 8, y - 9, 16, 5, '#15121a'); R(x - 7, y - 8, 14, 3, '#c8502c'); R(x - 5, y - 8, 10, 1, '#f09870'); }
  else if (o.typ === 'Z') { kaczkiSkrzydla(x, y, 8, '#fff4b0'); kaczkiKartka(x, y, 19, 15, '#f2c230'); R(x - 9, y - 7, 18, 2, '#fff0a0'); text(ctx, 'ZŁ', x, y - 7, '#fff', 8, 'center'); }
  if (o.pia > 0) for (let i = 0; i < 6; i++) R(x - 14 + i * 5, y + 5 + i * 7 % 5, 5, 4, i % 2 ? '#fff' : '#c4d4e0');
  if (o.t > KACZKI_CELE[o.typ].t && clock % 16 < 10) text(ctx, '!', x, y - 32, '#ff4038', 14, 'center'); // zaraz wejdzie w życie
}
function kaczkiRysujSzefa(s) {
  const R = kaczkiR, x = Math.round(s.x), y = Math.round(s.y), bialy = s.flash > 6;
  if (s.kind === 'sterowiec') {
    const k = s.faza === 1 ? 1 : 0.35 + 0.25 * s.hp / s.drugie, a = 80 * k, b = 26 * k;
    ctx.save(); ctx.translate(x, y); if (s.faza === 2) ctx.rotate(Math.sin(s.t / 9) * 0.5);
    for (let dy = -b - 1; dy <= b + 1; dy++) { const w = Math.sqrt(Math.max(0, 1 - (dy / (b + 1.5)) ** 2)) * (a + 1); R(-w, dy, w * 2, 1, '#10281c'); }
    for (let dy = -b; dy < b; dy++) { const w = Math.sqrt(1 - (dy / (b + 0.5)) ** 2) * a; R(-w, dy, w * 2, 1, bialy ? '#fff' : dy < -b * 0.5 ? '#90d880' : dy < b * 0.3 ? '#50a858' : '#307840'); if (Math.round(dy) % 5 === 0) R(-w * 0.9, dy, w * 1.8, 1, '#3c8c48'); }
    for (const d of [-1, 1]) { R(-a - 8 * k, d * 14 * k - 5 * k, 20 * k, 10 * k, '#10281c'); R(-a - 7 * k, d * 14 * k - 4 * k, 18 * k, 8 * k, '#f2c230'); }
    if (s.faza === 1) { R(-19, 29, 38, 13, '#10281c'); R(-18, 30, 36, 11, '#70543c'); for (let i = -14; i < 14; i += 8) R(i, 33, 5, 4, '#ffe8a0'); text(ctx, 'ZIELONY ŁAD', 0, -12, '#fff8c0', 11, 'center'); }
    else { R(-a - 14, -3, 12, 6, '#d8f0e8'); for (let i = 0; i < 5; i++) R(-a - 18 - i * 7, Math.sin(clock / 3 + i) * 5, 5, 4, '#ffffffa0'); R(a * 0.4, -5, 4, 4, '#111'); R(a * 0.65, -5, 4, 4, '#111'); R(a * 0.45, 3, 9, 3, '#111'); }
    ctx.restore();
    if (s.faza === 1) KACZKI_ZAWORY.forEach(([dx, dy], i) => {
      const on = kaczkiZawor(s, i), px = x + dx, py = y + dy;
      if (!s.zaw[i]) { R(px - 5, py - 5, 10, 10, '#10281c'); R(px - 4, py - 1, 8, 2, '#90d880'); return; }
      R(px - 9, py - 9, 18, 18, '#15121a'); R(px - 8, py - 8, 16, 16, on ? '#ffd840' : '#68707c'); if (on) { R(px - 5, py - 5, 10, 10, clock % 12 < 6 ? '#ff4038' : '#c8202c'); R(px - 2, py - 2, 4, 4, '#fff'); for (let j = 0; j < 3; j++) R(px - 3 + j * 3, py + 10 + (clock + j * 5) % 11, 2, 3, '#ffffffb0'); } else for (const j of [-5, 0, 5]) R(px - 7, py + j - 1, 14, 2, '#3c4450');
    });
  } else if (s.faza === 1) {
    kaczkiSkrzydla(x, y - 14, 76); kaczkiSkrzydla(x, y + 6, 76); kaczkiKartka(x + 3, y + 3, 152, 104, '#b8b098'); kaczkiKartka(x, y, 152, 104, bialy ? '#fff' : '#f4f0e0'); R(x - 76, y - 52, 152, 22, '#2848a0'); for (let i = 0; i < 12; i++) R(x - 66 + Math.cos(i / 6 * Math.PI) * 7, y - 42 + Math.sin(i / 6 * Math.PI) * 7, 2, 2, '#f2c230'); text(ctx, 'DYREKTYWA 2027/§', x + 10, y - 47, '#fff', 8, 'center');
    s.par.forEach((v, i) => { const p = kaczkiPole(s, i), on = i === s.akt && v; kaczkiKartka(p.x, p.y, 32, 28, on ? clock % 16 < 10 ? '#ffe040' : '#fff4a8' : v ? '#e0dac4' : '#f4f0e0', on ? '#c8202c' : '#a8a08c'); text(ctx, '§' + (i + 1), p.x, p.y - 9, on ? '#ff4038' : v ? '#fff' : '#b0a890', 11, 'center'); if (!v) for (let j = 0; j < 28; j++) R(p.x - 14 + j, p.y + 11 - j * 0.8, 2, 2, '#c8202c'); });
  } else {
    const kartki = kaczkiKartki(s), kartka = p => { kaczkiKartka(p.x, p.y, 26, 32, p.przod ? '#f4f0e0' : '#b8b098'); for (let i = 0; i < 5; i++) R(p.x - 9, p.y - 10 + i * 5, i % 2 ? 12 : 18, 1, '#8c8878'); };
    kartki.filter(p => !p.przod).forEach(kartka);
    for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI + s.t / 60; R(x + Math.cos(a) * 19 - 4, y + Math.sin(a) * 19 - 4, 8, 8, '#700c18'); } for (let dy = -18; dy <= 18; dy++) { const w = Math.sqrt(324 - dy * dy); R(x - w, y + dy, w * 2, 1, bialy ? '#fff' : dy < -6 ? '#f04850' : '#c8202c'); }
    R(x - 9, y - 6, 5, 5, '#fff'); R(x + 4, y - 6, 5, 5, '#fff'); R(x - 7, y - 4, 2, 3, '#111'); R(x + 5, y - 4, 2, 3, '#111'); R(x - 10, y - 9, 7, 2, '#700c18'); R(x + 3, y - 9, 7, 2, '#700c18'); R(x - 6, y + 6, 12, 3, '#700c18');
    kartki.filter(p => p.przod).forEach(kartka);
  }
  if (s.pia > 0) for (let i = 0; i < 12; i++) R(x - 40 + i * 7, y + 18 + i * 5 % 7, 6, 5, i % 2 ? '#fff' : '#c4d4e0');
}
// Urzędnik w okienku: kręci głową przy pudle, stempluje, gdy coś wejdzie w życie, a przy serii się poci.
function kaczkiRysujUrzednika(k) {
  const R = kaczkiR, { mina, t, s } = k.urz, on = t > 0, glowa = on && /pudlo|swoj/.test(mina) ? Math.round(Math.sin(t / 4) * 3) : 0, x = 456 + glowa, y = 133 + (on ? 0 : 7) + (on && mina === 'seria' ? Math.abs(t % 6 - 3) : 0);
  ctx.save(); ctx.beginPath(); ctx.rect(437, 105, 38, 53); ctx.clip();
  R(444, y + 12, 24, 20, '#15121a'); R(445, y + 13, 22, 20, '#707c94'); R(454, y + 13, 4, 14, '#3c5c40'); R(x - 9, y - 9, 18, 22, '#15121a'); R(x - 8, y - 8, 16, 20, '#e8b890'); R(x - 8, y + 2, 2, 5, '#a8a098'); R(x + 6, y + 2, 2, 5, '#a8a098'); R(x - 10, y - 5, 20, 3, '#2c7c4c'); R(x - 8, y - 9, 16, 2, '#f8d0a8');
  for (const d of [-6, 1]) { R(x + d, y - 1, 6, 5, '#15121a'); R(x + d + 1, y, 4, 3, mina === 'czysto' && on ? '#15121a' : '#e0f0f8'); R(x + d + 2, y + 1, 2, 2, '#15121a'); } R(x - 1, y + 4, 3, 3, '#d09070'); R(x - 3, y + 9, 6, on && mina !== 'weszlo' ? 2 : 1, '#70302c');
  if (on && mina === 'seria') for (const d of [-11, 10]) R(x + d, y - 6 + t % 14, 2, 3, '#80c8f8'); ctx.restore();
  if (on && mina === 'weszlo') { const sy = 148 + (t % 20 > 10 ? 0 : -12); R(436, sy - 8, 5, 9, '#70442c'); R(432, sy, 13, 5, '#15121a'); R(433, sy + 1, 11, 3, '#c8202c'); }
  if (on && t < 88) { const w = tr(s).length * 6.4 + 10; R(424 - w, 122, w + 2, 17, '#15121a'); R(425 - w, 123, w, 15, '#4c2438'); R(426, 128, 4, 5, '#15121a'); R(425, 129, 4, 3, '#4c2438'); text(ctx, s, 425 - w / 2, 124, '#fff', 8, 'center'); }
}
const KACZKI_SKALA = 0.58;
function kaczkiRysuj() {
  const k = g.kaczki, p = g.player, R = kaczkiR, plan = KACZKI_POZIOMY[g.level], tlo = kaczkiTlo(plan.tlo), zegar = k.t;
  ctx.drawImage(tlo.tyl, -8, -8);
  if (plan.tlo === 'burza' && !calm && zegar % 420 < 5) R(-8, -8, W + 16, H + 16, '#d8e4f840');
  kaczkiRysujUrzednika(k);
  if (k.szef && !(g.cleared && g.cleared % 6 < 3)) kaczkiRysujSzefa(k.szef);
  for (const o of k.cele) kaczkiRysujCel(o);
  if (plan.wiatraki) KACZKI_SMIGLA.forEach(([hx, hy, len], w) => {
    for (let y = hy; y < 236; y++) { const s = 2 + (y - hy) / 40; R(hx - s - 1, y, s * 2 + 2, 1, '#24343c'); R(hx - s, y, s * 2, 1, '#e8f0f0'); R(hx + s - 2, y, 2, 1, '#a8bcc4'); }
    for (const [gr, kol] of [[10, '#24343c'], [7, '#f4f8f8']]) for (let i = 0; i < 3; i++) { const a = zegar * 0.012 * (w ? -1 : 1) + i * 2.094; ctx.strokeStyle = kol; ctx.lineWidth = gr; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a) * len, hy + Math.sin(a) * len); ctx.stroke(); }
    R(hx - 6, hy - 6, 12, 12, '#24343c'); R(hx - 4, hy - 4, 8, 8, '#c8202c');
  });
  if (plan.tlo === 'burza') {
    for (let i = 0; i < 3; i++) { const cx = ((i * 190 + zegar * 0.35) % 560) - 100, cy = 92 + i * 27; for (const [dx, dy, w, h] of [[0, 0, 84, 20], [14, -10, 52, 14], [30, -17, 26, 10]]) { R(cx + dx, cy + dy, w, h, '#505a64e8'); R(cx + dx, cy + dy, w, 2, '#74808ae8'); } }
    for (let i = 0; i < 60; i++) { const x = (i * 97 + zegar * k.wiatr * 2) % 490, y = (i * 53 + zegar * 7) % 236; R((x + 490) % 490, y, 1, 6, '#a8b8c870'); }
    if (Math.abs(k.wiatr) > 0.35) text(ctx, k.wiatr > 0 ? '>>>' : '<<<', W / 2, 44, '#c8d8e8', 12, 'center');
  }
  ctx.drawImage(tlo.przod, -8, -8);
  // Braun: przy strzale poza laserowa, przechyla się za celownikiem
  const sk = KACZKI_SKALA, pochyl = clamp((150 - k.y) / 500, -0.12, 0.2) * -p.face, strzal = !!k.wiazka;
  ctx.fillStyle = '#00000060'; ctx.fillRect(p.x - 18, p.y - 2, 36, 4);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(pochyl); if (!(p.flash % 4 > 1)) drawSmall({ ...p, state: k.piana ? 'foam' : 'laser', t: 1, flash: 0 }, 0, 0, p.face, sk); ctx.restore();
  const ex0 = p.face * EYE.x * sk, ey0 = EYE.y * sk, ex = p.x + ex0 * Math.cos(pochyl) - ey0 * Math.sin(pochyl), ey = p.y + ex0 * Math.sin(pochyl) + ey0 * Math.cos(pochyl);
  if (k.strzaly) R(ex - 1, ey - 1, 3, 3, '#ff3030');
  if (strzal) {
    const { x, y, t } = k.wiazka;
    for (const [gr, kol] of [[t + 2, '#ff101040'], [t / 2 + 1, '#ff2828'], [1.5, '#fff4e0']]) { ctx.strokeStyle = kol; ctx.lineWidth = gr; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(x, y); ctx.stroke(); }
    R(ex - 3, ey - 3, 7, 7, '#ff5040'); R(ex - 1, ey - 1, 3, 3, '#fff'); for (let i = 0; i < 8; i++) { const a = i * 0.785, d = 12 - t; R(x + Math.cos(a) * d - 1, y + Math.sin(a) * d - 1, 3, 3, i % 2 ? '#ffd840' : '#fff'); }
  }
  if (k.piana) {
    const wx = p.x + p.face * NOZZLE.x * sk, wy = p.y + NOZZLE.y * sk;
    for (let i = 0; i < 26; i++) { const u = (i / 26 + clock / 30) % 1, s = 2 + u * 4; R(wx + (k.x - wx) * u - s / 2, wy + (k.y - wy) * u - Math.sin(u * Math.PI) * 18 + Math.sin(i * 9) * u * 8 - s / 2, s, s, i % 3 ? '#fff' : '#c4d4e0'); }
    for (let i = 0; i < 34; i++) { const a = i * 2.4 + clock / 20, d = (i * 17 + clock) % 46, s = 2 + i % 4; R(k.x + Math.cos(a) * d, k.y + Math.sin(a) * d, s, s, i % 3 ? '#ffffffd0' : '#c4d4e0d0'); }
  }
  kaczkiCelownik(k);
}
function kaczkiCelownik(k) {
  const R = kaczkiR, x = Math.round(k.x), y = Math.round(k.y), kol = !k.strzaly ? '#909098' : k.odrzut ? '#ffd840' : '#ff3830', s = 8 + k.odrzut / 3;
  for (const [d, kolor] of [[1, '#15121a'], [0, kol]]) { for (const z of [-1, 1]) { R(x + (z > 0 ? s - 4 : -s - 2) - d, y - 1 - d, 7 + d * 2, 2 + d * 2, kolor); R(x - 1 - d, y + (z > 0 ? s - 4 : -s - 2) - d, 2 + d * 2, 7 + d * 2, kolor); } R(x - 1 - d, y - 1 - d, 2 + d * 2, 2 + d * 2, d ? kolor : '#fff'); }
  if (!k.strzaly) { R(x - 11, y + 15, 22, 4, '#15121a'); R(x - 10, y + 16, 20 * k.stygnie / 170, 2, '#ff8040'); } else text(ctx, String(k.strzaly), x + 15, y + 6, k.strzaly < 3 ? '#ff8070' : '#fff', 9, 'center');
}
function kaczkiHud() {
  const k = g.kaczki, R = kaczkiR, plan = KACZKI_POZIOMY[g.level];
  for (let i = 0; i < k.maks; i++) { const x = 50 + i * Math.min(10, 120 / k.maks); R(x - 1, 26, 8, 9, '#080808'); R(x, 27, 6, 7, i < k.strzaly ? '#e02830' : '#3a1418'); if (i < k.strzaly) R(x + 2, 29, 2, 2, '#fff'); }
  text(ctx, 'OKO', 174, 24, k.strzaly ? '#ff8070' : '#a09090', 8); bar(50, 41, 120, g.foam / 100, '#e8f0f8', '#1c2430'); text(ctx, 'PIANA', 174, 36, '#d8e8f8', 8);
  if (!k.szef) text(ctx, tr('FALA ') + Math.min(k.fala + 1, plan.fale.length) + '/' + plan.fale.length, W - 8, 36, '#fff', 8, 'right');
  if (k.seria > 1) text(ctx, tr('SERIA ') + k.seria, W - 8, 48, '#ffd840', 11, 'right');
  const ile = k.znaki.length + k.kolejka.filter(c => !/[BPZ]/.test(c)).length; // zielone zbite, czerwone weszły w życie
  if (!k.szef) for (let i = 0; i < ile; i++) { const x = W / 2 - ile * 7 + i * 14; R(x, 250, 11, 14, '#080808'); R(x + 1, 251, 9, 12, [, '#58b850', '#d02838'][k.znaki[i] === 1 ? 1 : k.znaki[i] ? 2 : 0] || (i < k.znaki.length ? '#f4f0e0' : '#6c6870')); R(x + 3, 254, 5, 1, '#00000080'); R(x + 3, 257, 5, 1, '#00000080'); }
  if (hintT > 0) { R(0, 114, W, 18, '#5e1c34e0'); text(ctx, plan.rada, W / 2, 116, '#ffe8a0', 9, 'center'); }
}
