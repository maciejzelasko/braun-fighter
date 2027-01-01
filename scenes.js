// Wnętrza, etapy jazdy i lotu, pociski. Ulica jest w sprites.js.
function buildHall(scene, len) {
  const cv = canvas(len, H), c = cv.getContext('2d'), G = 172;
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const disc = (x, y, rad, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill(); };
  const T = {
    archiwum: { wall: '#7c8c74', dark: '#5c6c58', floor: ['#8c8878', '#7c7868'] },
    budzet: { wall: '#94805c', dark: '#70603f', floor: ['#a89878', '#8c7c60'] },
    skarbiec: { wall: '#4c5464', dark: '#363c4a', floor: ['#5c6474', '#505868'] },
    muzeum: { wall: '#6c2428', dark: '#481418', floor: ['#8c7458', '#7c6448'] },
    wyspa: { wall: '#78b0d8', dark: '#5898c8', floor: ['#c8b080', '#b89c6c'] },
    wittenberga: { wall: '#8c98a8', dark: '#5c6878', floor: ['#8c8478', '#7c7468'] },
    bruksela: { wall: '#98b8d8', dark: '#5c7898', floor: ['#90949c', '#80848c'] },
    kwarantanna: { wall: '#7c8890', dark: '#545e68', floor: ['#747880', '#686c74'] },
    davos: { wall: '#a8ccec', dark: '#88b0d8', floor: ['#e8f0f8', '#d4e0ec'] },
    kuznica: { wall: '#8c6c54', dark: '#5c4434', floor: ['#a88c6c', '#94785a'] },
    salon: { wall: '#6c9ca0', dark: '#4c7478', floor: ['#b89468', '#a48058'] },
    palac: { wall: '#a8c8d8', dark: '#c89c38', floor: ['#d8d0c0', '#b8a890'] },
    lubianka: { wall: '#5c5c48', dark: '#34342c', floor: ['#54504c', '#48443f'] },
    rownosc: { wall: '#8c7ca4', dark: '#5c4c74', floor: ['#a89ca8', '#988c98'] },
    sala: { wall: '#6c3c30', dark: '#4c2820', floor: ['#7c3038', '#6c2830'] },
  }[scene];
  r(0, 0, len, G, T.wall); r(0, 0, len, 12, T.dark); r(0, G - 14, len, 14, T.dark);
  r(0, G, len, H - G, T.floor[0]);
  for (let y = G, row = 0, h = 9; y < H; y += h, h += 4, row++) for (let x = -(row % 2) * 24; x < len; x += 48) r(x, y, 24, h, T.floor[1]);
  r(0, G, len, 2, '#00000060');
  const binders = (x, y, w) => { r(x, y, w, 62, '#4c3420'); for (const sy of [2, 22, 42]) for (let bx = x + 2; bx < x + w - 6; bx += 7) { r(bx, y + sy, 6, 17, ['#a83838', '#3c6ca8', '#c8a040', '#4c8850', '#888'][(bx * 3 + sy) % 5]); r(bx + 1, y + sy + 4, 4, 4, '#f0ece0'); } };
  if (scene === 'archiwum') {
    const lines = ['OKIENKO NIECZYNNE', 'PROSZĘ POBRAĆ NUMEREK', 'NUMEREK 4 812', 'PRZERWA TECHNICZNA', 'EMERYTURA: 12 ZŁ', 'DRUK Z-15A W POKOJU 404'];
    for (let x = 20, i = 0; x < len; x += 250, i++) {
      r(x, 74, 96, 84, '#c8d0b8'); r(x + 8, 84, 80, 46, i % 2 ? '#788470' : '#243c2c');
      if (i % 2) for (let y = 86; y < 128; y += 5) r(x + 8, y, 80, 1, '#4c5848'); else { r(x + 34, 98, 24, 32, '#c89870'); r(x + 32, 92, 28, 10, '#885838'); r(x + 40, 106, 3, 3, '#111'); r(x + 50, 106, 3, 3, '#111'); }
      r(x - 4, 130, 104, 6, '#8c6c44'); sign(c, tr('OKIENKO ') + (i + 1), x + 48, 52, '#1c5c38', '#fff', 9);
      binders(x + 112, 96, 86);
      sign(c, lines[i % 6], x + 178, 74, '#f0ece0', '#ffe060', 8);
      r(x + 206, 40, 22, 22, '#e8e8e0'); disc(x + 217, 51, 9, '#fff'); r(x + 216, 44, 2, 8, '#111'); r(x + 217, 51, 6, 2, '#111');
      r(x + 212, 128, 14, 30, '#a82c34'); r(x + 215, 132, 8, 5, '#fff');
    }
  } else if (scene === 'budzet') {
    for (let x = 10; x < len; x += 92) { r(x, 12, 22, G - 26, '#e0d0a8'); r(x + 4, 12, 3, G - 26, '#fff4d0'); r(x + 16, 12, 4, G - 26, '#a89468'); r(x - 4, 12, 30, 7, '#f2e4bc'); r(x - 4, G - 22, 30, 8, '#f2e4bc'); }
    sign(c, 'SKARB PAŃSTWA', W / 2, 58, '#5e1c34', '#f2c230', 16);
    sign(c, 'DŁUG: ROŚNIE', 120, 98, '#111', '#ff5040', 9); sign(c, 'OSZCZĘDNOŚCI: BRAK', 370, 98, '#111', '#80e070', 9);
    for (const px of [72, 210, 300, 440]) for (let i = 0; i < 5; i++) for (let j = 0; j < 5 - i; j++) { r(px - 24 + j * 11 + i * 5, G - 20 - i * 6, 10, 5, '#f2c230'); r(px - 24 + j * 11 + i * 5, G - 16 - i * 6, 10, 1, '#a87c10'); }
  } else if (scene === 'skarbiec') {
    for (let x = 0; x < len; x += 40) { r(x, 12, 1, G - 26, '#2c323e'); for (let y = 20; y < G - 14; y += 34) r(x + 4, y, 3, 3, '#788498'); }
    const lines = ['PODATEK OD PODATKU', 'DANINA SOLIDARNOŚCIOWA', 'VAT OD MARZEŃ', 'KONTROLA CAŁODOBOWA', 'CZYNNY ŻAL: POKÓJ 7', 'DOMIAR DLA WSZYSTKICH'];
    for (let x = 80, i = 0; x < len; x += 300, i++) {
      disc(x + 40, 108, 52, '#2c323e'); disc(x + 40, 108, 47, '#98a4b8'); disc(x + 40, 108, 38, '#687284'); disc(x + 40, 108, 9, '#d8b030');
      for (let a = 0; a < 6; a++) { c.strokeStyle = '#d8b030'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 40, 108); c.lineTo(x + 40 + Math.cos(a * 1.047) * 27, 108 + Math.sin(a * 1.047) * 27); c.stroke(); }
      sign(c, lines[i % 6], x + 190, 46, '#8c1c28', '#ffe060', 9);
      for (let j = 0; j < 4; j++) for (let k = 0; k < 5 - j; k++) { r(x + 135 + k * 22 + j * 11, G - 24 - j * 10, 20, 9, '#e8b828'); r(x + 137 + k * 22 + j * 11, G - 23 - j * 10, 16, 2, '#fff0a0'); r(x + 135 + k * 22 + j * 11, G - 16 - j * 10, 20, 1, '#906808'); }
    }
  } else if (scene === 'muzeum') {
    const lines = ['WSZYSTKO WSPÓLNE', 'BRAKI: TYMCZASOWE', 'PLAN WYKONANY W 300%', 'NIE DOTYKAĆ IDEI', 'EKSPONAT NIE DZIAŁA'];
    for (let x = 30, i = 0; x < len; x += 270, i++) {
      r(x, 12, 40, 92, '#c81c24'); r(x + 4, 12, 3, 92, '#ff5048'); c.fillStyle = '#c81c24'; c.beginPath(); c.moveTo(x, 104); c.lineTo(x + 20, 92); c.lineTo(x + 40, 104); c.fill();
      c.fillStyle = '#f2c230'; c.beginPath(); for (let a = 0; a < 10; a++) { const q = a * Math.PI / 5 - Math.PI / 2, l = a % 2 ? 5 : 12; c.lineTo(x + 20 + Math.cos(q) * l, 50 + Math.sin(q) * l); } c.fill();
      for (const bx of [90, 200]) { r(x + bx - 17, 128, 34, 32, '#94948c'); r(x + bx - 20, 124, 40, 6, '#b8b8b0'); r(x + bx - 13, 108, 26, 17, '#a0a0a8'); disc(x + bx, 98, 12, '#a0a0a8'); r(x + bx - 5, 104, 12, 9, '#7c7c84'); r(x + bx + 2, 95, 4, 3, '#5c5c64'); }
      r(x + 118, 76, 54, 58, '#3c2414'); r(x + 121, 79, 48, 52, ['#c8a060', '#8ca088', '#a87868'][i % 3]); r(x + 124, 104, 42, 24, '#604838'); for (let k = 0; k < 4; k++) r(x + 127 + k * 10, 94 + k % 2 * 3, 7, 12, '#c81c24');
      sign(c, lines[i % 5], x + 145, 48, '#f0ece0', '#c81c24', 8);
    }
  } else if (scene === 'wyspa') {
    r(0, 0, len, 20, '#5898c8'); r(0, 96, len, G - 96, '#2c6ca0'); for (let y = 100, i = 0; y < G - 6; y += 9, i++) for (let x = (i * 37) % 60; x < len; x += 70) r(x, y, 26 - i * 2, 2, '#68a8d0');
    for (let x = 60; x < len; x += 210) { disc(x, 40, 14, '#fff'); disc(x + 16, 36, 18, '#fff'); disc(x + 36, 42, 12, '#fff'); }
    const lines = ['VENTOTENE', 'MANIFEST: STRONA 1', 'PRYWATNA PLAŻA KOMISJI', 'GRANICE: ZNIESIONE', 'MANIFEST: STRONA 999'];
    for (let x = 40, i = 0; x < len; x += 320, i++) {
      c.fillStyle = '#6c5c4c'; c.beginPath(); c.moveTo(x - 30, G); c.lineTo(x + 10, 112); c.lineTo(x + 60, 124); c.lineTo(x + 110, G); c.fill(); c.fillStyle = '#8c7860'; c.beginPath(); c.moveTo(x + 10, 112); c.lineTo(x + 60, 124); c.lineTo(x + 40, G); c.fill();
      r(x + 24, 52, 20, 66, '#f0ece0'); r(x + 24, 66, 20, 12, '#d02838'); r(x + 24, 92, 20, 12, '#d02838'); r(x + 20, 46, 28, 7, '#444'); r(x + 26, 34, 16, 12, '#ffe870'); r(x + 23, 29, 22, 6, '#d02838');
      r(x + 176, 108, 4, 64, '#7c5430'); sign(c, lines[i % 5], x + 178, 104, '#24489c', '#ffd830', 9);
      r(x + 246, 96, 5, 76, '#8c6438'); for (const [dx, dy] of [[-26, 6], [-20, -6], [8, -6], [14, 6]]) { c.strokeStyle = '#38803c'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 248, 96); c.lineTo(x + 254 + dx, 96 + dy); c.stroke(); }
    }
    r(0, G, len, 3, '#e8d8a8');
  } else if (scene === 'wittenberga') { // domy z muru pruskiego i kościół z drzwiami pełnymi kartek
    const lines = ['TEZY 1-95: WEWNĄTRZ', 'NIE PRZYBIJAĆ OGŁOSZEŃ', 'MŁOTKI I GWOŹDZIE', 'NAPRAWA DRZWI'], tri = (x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w / 2, y - h); c.fill(); };
    r(0, 0, len, G, '#a8b4c4'); for (let x = 30; x < len; x += 170) { disc(x, 30, 12, '#d0d8e0'); disc(x + 16, 26, 16, '#d0d8e0'); disc(x + 34, 32, 10, '#d0d8e0'); }
    for (let x = 0, i = 0; x < len; x += 360, i++) {
      for (const hx of [0, 84]) { // dwa domy
        r(x + hx, 76, 80, G - 76, '#ece0c4'); tri(x + hx - 6, 78, 92, 52, '#a04830'); tri(x + hx + 6, 76, 68, 38, '#ece0c4');
        for (const bx of [0, 37, 74]) r(x + hx + bx, 76, 6, G - 76, '#5c3c24'); for (const by of [76, 116, 156]) r(x + hx, by, 80, 6, '#5c3c24');
        c.strokeStyle = '#5c3c24'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + hx + 4, 154); c.lineTo(x + hx + 38, 122); c.lineTo(x + hx + 76, 154); c.stroke();
        for (const wx of [14, 50]) { r(x + hx + wx, 87, 18, 22, '#5c3c24'); r(x + hx + wx + 2, 89, 14, 18, '#e8c868'); r(x + hx + wx + 8, 89, 2, 18, '#5c3c24'); }
      }
      r(x + 184, 50, 150, G - 50, '#7c8490'); for (let y = 54, k = 0; y < G; y += 12, k++) for (let bx = (k % 2) * 12; bx < 146; bx += 24) r(x + 185 + bx, y, Math.min(22, 148 - bx), 10, '#8c949f'); // kościół
      r(x + 196, 0, 34, 52, '#8c949f'); tri(x + 190, 14, 46, 40, '#4c5864'); r(x + 206, 22, 14, 20, '#2c3440'); tri(x + 234, 52, 104, 44, '#4c5864');
      disc(x + 286, 74, 15, '#2c3440'); disc(x + 286, 74, 12, '#c89038'); r(x + 285, 60, 3, 28, '#2c3440'); r(x + 272, 73, 28, 3, '#2c3440');
      disc(x + 259, 122, 27, '#4c5864'); r(x + 232, 122, 54, G - 122, '#4c5864'); disc(x + 259, 124, 22, '#6c4424'); r(x + 237, 124, 44, G - 124, '#6c4424'); r(x + 258, 102, 2, G - 102, '#3c2414');
      for (let k = 0; k < 7; k++) { const a = x + 240 + (k % 3) * 13, b = 114 + Math.floor(k / 3) * 15 + k % 2 * 3; r(a, b, 10, 12, '#f4ecd0'); r(a + 2, b + 3, 6, 1, '#888'); r(a + 2, b + 6, 5, 1, '#888'); r(a + 4, b, 2, 2, '#111'); }
      sign(c, lines[i % 4], x + 84, 126, '#3c2414', '#f4ecd0', 8);
    }
  } else if (scene === 'bruksela') { // szklane biurowce, flagi i niedokończona wieża z dźwigiem
    const lines = ['24 JĘZYKI, ZERO SENSU', 'TŁUMACZENIE W TOKU', 'BUDOWA: PIĘTRO 27', 'KABINA TŁUMACZA'];
    r(0, 0, len, G, '#a8c8e4'); for (let x = 50; x < len; x += 190) { disc(x, 24, 11, '#fff'); disc(x + 15, 20, 15, '#fff'); disc(x + 32, 26, 9, '#fff'); }
    for (let x = 0, i = 0; x < len; x += 400, i++) {
      for (let k = 0; k < 7; k++) { // wieża w tle
        const w = 170 - k * 20, y = G - 20 - k * 20, left = x + 20 + k * 10; r(left, y, w, 20, k % 2 ? '#c8a878' : '#d4b888'); r(left, y, w, 3, '#e8d0a4'); r(left + w - 8, y, 8, 20, '#a88858');
        for (let a = left + 7; a < left + w - 10; a += 14) { r(a, y + 8, 7, 12, '#6c5030'); disc(a + 3.5, y + 8, 3.5, '#6c5030'); }
      }
      r(x + 112, 2, 3, 40, '#e0a020'); r(x + 74, 6, 84, 3, '#e0a020'); r(x + 82, 9, 1, 18, '#444'); r(x + 77, 27, 11, 7, '#8c6c44'); // dźwig
      r(x + 212, 30, 80, G - 30, '#3c5c88'); for (let y = 34; y < G - 20; y += 13) for (let bx = 4; bx < 76; bx += 12) r(x + 212 + bx, y, 10, 11, (bx * 3 + y) % 7 < 2 ? '#d8ecfc' : '#78a4cc');
      r(x + 292, 58, 96, G - 58, '#4c6c94'); for (let y = 62; y < G - 20; y += 11) r(x + 296, y, 88, 7, y % 3 ? '#88b4d8' : '#a8cce8');
      for (const fx of [200, 300, 392]) { r(x + fx, 92, 2, G - 92, '#e8e8f0'); r(x + fx + 2, 94, 24, 16, '#1c3490'); for (let a = 0; a < 8; a++) r(Math.round(x + fx + 13 + Math.sin(a * Math.PI / 4) * 5), Math.round(101 + Math.cos(a * Math.PI / 4) * 5), 2, 2, '#ffd830'); }
      sign(c, lines[i % 4], x + 290, 132, '#1c3490', '#ffd830', 8);
    }
  } else if (scene === 'kwarantanna') { // zamknięte sklepy, taśmy i zakazy
    const lines = ['ZAKAZ WSTĘPU DO LASU', 'ZAMKNIĘTE DO ODWOŁANIA', 'MASECZKA I RĘKAWICZKI', 'GODZINY DLA SENIORA'];
    for (let x = 0, i = 0; x < len; x += 300, i++) {
      r(x + 10, 16, 270, G - 16, ['#a08c78', '#8c7c88', '#7c9088'][i % 3]); r(x + 10, 16, 270, 5, '#e0d8c8');
      for (let wx = 26; wx < 260; wx += 48) { r(x + wx, 34, 26, 34, '#40485c'); r(x + wx + 2, 36, 22, 30, (wx + i) % 5 < 2 ? '#e8c868' : '#5c6c88'); r(x + wx + 12, 36, 2, 30, '#40485c'); }
      for (const sx of [24, 160]) { r(x + sx, 104, 104, G - 104, '#4c545c'); for (let y = 108; y < G - 2; y += 6) r(x + sx + 3, y, 98, 4, '#8c949c'); c.save(); c.translate(x + sx + 52, 140); c.rotate(-0.22); for (let k = -60; k < 60; k += 12) { r(k, -5, 6, 10, '#d82838'); r(k + 6, -5, 6, 10, '#fff'); } c.restore(); }
      sign(c, lines[i % 4], x + 145, 80, '#d82838', '#fff', 8);
      r(x + 284, 60, 3, G - 60, '#3c4048'); disc(x + 285, 56, 13, '#d82838'); disc(x + 285, 56, 10, '#fff'); r(x + 276, 54, 19, 5, '#d82838');
    }
  } else if (scene === 'davos') { // Alpy, domki, kolejka i banery
    const lines = ['ŚWIATOWE FORUM RESETU', 'PARKING: ODRZUTOWCE', 'OWADY W MENU', 'BANKIET O UBÓSTWIE'], tri = (x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w / 2, y - h); c.fill(); };
    r(0, 0, len, G, '#a8ccec');
    for (let x = -60, i = 0; x < len; x += 150, i++) { const h = 104 + (i * 37) % 48; tri(x, 150, 230, h, '#7890b0'); tri(x + 115 - 230 * 0.19, 150 - h * 0.62, 230 * 0.38, h * 0.38, '#fff'); }
    r(0, 146, len, G - 146, '#e8f0f8');
    for (let x = 30, i = 0; x < len; x += 340, i++) {
      r(x, 104, 120, G - 104, '#8c5c34'); for (let y = 110; y < G; y += 8) r(x, y, 120, 1, '#6c4020'); tri(x - 16, 106, 152, 50, '#5c3418'); tri(x - 16, 98, 152, 50, '#fff');
      for (const wx of [14, 50, 86]) { r(x + wx, 118, 20, 20, '#f0e0c0'); r(x + wx + 2, 120, 16, 16, '#f8c850'); r(x + wx + 9, 120, 2, 16, '#8c5c34'); } r(x + 48, 146, 24, G - 146, '#4c2c14');
      for (const px of [150, 176, 300]) { r(x + px + 9, 156, 5, 16, '#5c3c20'); tri(x + px, 160, 24, 34, '#2c6c48'); tri(x + px + 3, 146, 18, 28, '#38845c'); tri(x + px + 7, 130, 10, 14, '#fff'); }
      sign(c, lines[i % 4], x + 245, 104, '#183c78', '#fff', 8); r(x + 220, 121, 3, G - 121, '#444'); r(x + 270, 121, 3, G - 121, '#444');
      r(x + 176, 30 + (i % 2) * 8, 26, 17, '#d02838'); r(x + 179, 33 + (i % 2) * 8, 20, 7, '#c8e8f8'); r(x + 188, 18, 2, 14 + (i % 2) * 8, '#333');
    }
    r(0, 18, len, 1, '#333');
  } else if (scene === 'kuznica') { // pałacowa drukarnia pism ulotnych
    const lines = ['DRUKARNIA PISM ULOTNYCH', 'REFORMA NA WCZORAJ', 'KOMISJA EDUKACJI', 'SKŁAD BIBUŁY'];
    for (let x = 0, i = 0; x < len; x += 320, i++) {
      for (const px of [0, 160]) { r(x + px, 12, 22, G - 12, '#e0d4bc'); r(x + px + 4, 12, 3, G - 12, '#b8a888'); r(x + px + 14, 12, 3, G - 12, '#b8a888'); r(x + px - 4, 12, 30, 8, '#f0e8d4'); r(x + px - 4, G - 10, 30, 10, '#f0e8d4'); }
      r(x + 42, 34, 96, 66, '#5c4020'); r(x + 46, 38, 88, 58, '#88b0d0'); for (const k of [28, 58]) r(x + 46 + k, 38, 3, 58, '#5c4020'); r(x + 46, 64, 88, 3, '#5c4020'); r(x + 34, 28, 16, 76, '#8c2030'); r(x + 130, 28, 16, 76, '#8c2030');
      r(x + 196, 128, 104, 8, '#6c4424'); r(x + 202, 136, 8, 36, '#54341c'); r(x + 286, 136, 8, 36, '#54341c'); r(x + 216, 72, 8, 56, '#54341c'); r(x + 272, 72, 8, 56, '#54341c'); r(x + 210, 68, 76, 9, '#7c5430'); r(x + 244, 76, 8, 30, '#888'); r(x + 228, 104, 40, 8, '#54341c'); r(x + 226, 122, 44, 6, '#f4ecd0'); // prasa
      for (let k = 0; k < 4; k++) r(x + 52 + k * 20, 150 - (k % 2) * 6, 17, 22 + (k % 2) * 6, '#f0e8d0'); for (let k = 0; k < 4; k++) for (let y = 154; y < G; y += 4) r(x + 54 + k * 20, y, 13, 1, '#a09070');
      sign(c, lines[i % 4], x + 248, 40, '#4c2458', '#f2c230', 8);
    }
  } else if (scene === 'salon') { // salon filozofów: regały, lustra, kominek
    const lines = ['SALON FILOZOFÓW', 'IRONIA NA WYNOS', 'LISTY DO CARYCY', 'ROZUM: NIECZYNNE'];
    for (let x = 0, i = 0; x < len; x += 320, i++) {
      for (const px of [6, 224]) { r(x + px, 50, 88, G - 50, '#5c3c20'); for (const sy of [56, 84, 112, 140]) for (let b = 0; b < 11; b++) r(x + px + 5 + b * 7, sy + (b * 5) % 4, 6, 24 - (b * 5) % 4, ['#8c2c34', '#2c5c48', '#c8a040', '#344c7c'][(b * 3 + sy) % 4]); }
      r(x + 112, 92, 92, G - 92, '#e8e0d0'); r(x + 104, 86, 108, 8, '#fff8e8'); r(x + 128, 114, 60, G - 114, '#1c1410'); for (let k = 0; k < 5; k++) { r(x + 134 + k * 10, 148 - (k * 7) % 12, 9, 24 + (k * 7) % 12, '#e85c18'); r(x + 136 + k * 10, 158 - (k * 5) % 8, 5, 14, '#f8c840'); }
      r(x + 130, 24, 56, 56, '#d8b040'); r(x + 134, 28, 48, 48, '#b8dce4'); r(x + 140, 32, 6, 36, '#e8f8fc');
      sign(c, lines[i % 4], x + 268, 28, '#4c2c5c', '#f2c230', 8);
    }
  } else if (scene === 'palac') { // zimowy pałac: złocone kolumny, okna, mapa do podziału
    const lines = ['MAPA DO PODZIAŁU', 'PRZYJACIELE Z TARGOWICY', 'GWARANCJA WOLNOŚCI', 'AMBASADA WIE LEPIEJ'];
    for (let x = 0, i = 0; x < len; x += 320, i++) {
      for (const px of [0, 160]) { r(x + px, 12, 24, G - 12, '#f4f0e8'); r(x + px + 4, 12, 3, G - 12, '#d8b850'); r(x + px + 17, 12, 3, G - 12, '#d8b850'); r(x + px - 4, 12, 32, 9, '#d8a830'); r(x + px - 4, G - 10, 32, 10, '#d8a830'); }
      r(x + 48, 34, 88, 116, '#d8a830'); r(x + 53, 39, 78, 111, '#4c6c9c'); for (let k = 0; k < 14; k++) r(x + 56 + (k * 29) % 72, 44 + (k * 37) % 98, 2, 2, '#fff'); r(x + 90, 39, 3, 111, '#d8a830'); r(x + 53, 88, 78, 3, '#d8a830');
      r(x + 202, 60, 96, 70, '#d8a830'); r(x + 206, 64, 88, 62, '#e8d8a8'); r(x + 226, 72, 48, 44, '#d86058'); r(x + 226, 72, 14, 30, '#6080b0'); r(x + 258, 72, 16, 44, '#609060'); r(x + 232, 104, 26, 12, '#d8c050'); // mapa w trzech zaborach
      sign(c, lines[i % 4], x + 250, 32, '#7c1c34', '#f2c230', 8);
    }
  } else if (scene === 'lubianka') { // korytarz z drzwiami i żarówkami
    const lines = ['POKÓJ ZWIERZEŃ', 'DONOSY: OKIENKO 1', 'CISZA! TRWA ZEZNANIE', 'WYJŚCIA BRAK'];
    for (let y = 30; y < G - 14; y += 14) for (let x = (y / 14 | 0) % 2 * 14; x < len; x += 28) r(x, y, 26, 1, '#4c4c3c');
    r(0, 120, len, G - 134, '#3c4c3c');
    for (let x = 20, i = 0; x < len; x += 260, i++) {
      r(x, 66, 62, G - 66, '#1c1c18'); r(x + 4, 70, 54, G - 70, '#5c6054'); r(x + 18, 84, 26, 14, '#1c1c18'); for (let k = 0; k < 4; k++) r(x + 20 + k * 6, 84, 2, 14, '#98a090'); r(x + 46, 120, 6, 6, '#c8a040');
      r(x + 130, 12, 2, 22, '#111'); disc(x + 131, 38, 16, '#f8e89030'); disc(x + 131, 38, 5, '#f8e890');
      r(x + 170, 98, 50, 60, '#4c3c28'); for (let k = 0; k < 3; k++) { r(x + 173, 102 + k * 18, 44, 15, '#6c5438'); r(x + 190, 108 + k * 18, 10, 3, '#c8a040'); }
      sign(c, lines[i % 4], x + 135, 62, '#8c1018', '#fff', 8);
    }
  } else if (scene === 'rownosc') { // ministerstwo: równe drzwi, równe krzesła, wykres 50/50
    const lines = ['GENDER: POKÓJ 50/50', 'KRZESŁA WEDŁUG PARYTETU', 'PATRIARCHAT: NIECZYNNE', 'KURS FEMINATYWÓW'];
    for (let x = 20, i = 0; x < len; x += 300, i++) {
      for (const d of [0, 62]) { r(x + d, 72, 50, G - 72, '#40345c'); r(x + d + 4, 76, 42, G - 76, d ? '#c87ca0' : '#7c9cc8'); r(x + d + 37, 122, 5, 5, '#f2c230'); text(c, '50%', x + d + 25, 88, '#fff', 10, 'center'); }
      r(x + 142, 58, 62, 62, '#40345c'); disc(x + 173, 89, 27, '#c87ca0'); c.fillStyle = '#7c9cc8'; c.beginPath(); c.arc(x + 173, 89, 27, Math.PI / 2, Math.PI * 1.5); c.fill(); r(x + 172, 62, 2, 54, '#fff');
      for (let k = 0; k < 4; k++) { const q = x + 144 + k * 28, col = k % 2 ? '#a84c78' : '#4c70a8'; r(q, 134, 4, 36, '#2c2438'); r(q, 134, 18, 5, col); r(q, 150, 20, 6, col); r(q + 16, 154, 4, 16, '#2c2438'); }
      sign(c, lines[i % 4], x + 92, 34, '#6c2450', '#fff', 8);
    }
  } else { // sala obrad
    for (let row = 0; row < 5; row++) for (let x = (row % 2) * 12 - 10; x < len; x += 26) { const y = 54 + row * 22; r(x, y, 20, 16, '#3c5c8c'); r(x + 2, y + 2, 16, 5, '#5c84bc'); r(x - 3, y + 13, 26, 7, '#8c5c34'); if ((x * 7 + row * 5) % 4 === 0) { r(x + 5, y - 7, 9, 9, '#d8a078'); r(x + 2, y + 2, 15, 9, ['#444', '#70343c', '#345470'][(x + row) % 3] || '#444'); } }
    r(W / 2 - 50, 112, 100, 48, '#a87444'); r(W / 2 - 56, 106, 112, 8, '#c89058'); r(W / 2 - 50, 12, 100, 40, '#f0ece0'); r(W / 2 - 50, 32, 100, 20, '#d02838');
    sign(c, 'GŁOSOWANIE NR 9 999', W / 2, 124, '#5e1c34', '#f2c230', 8);
  }
  return cv;
}
const halls = {};
const sceneOf = s => s.scene === 'ulica' ? near : (halls[s.scene] ??= buildHall(s.scene, levelLength(s)));

function loopImage(img, offset, y) {
  const x = -(Math.round(offset) % img.width);
  ctx.drawImage(img, x, y);
  if (x + img.width < W) ctx.drawImage(img, x + img.width, y);
}

function drawSoup(x, y, label = true) {
  const r = (dx, dy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + dx, y + dy, w, h); };
  r(-13, -14, 26, 7, '#111'); r(-11, -8, 22, 6, '#111'); r(-7, -3, 14, 3, '#111');
  r(-12, -13, 24, 5, '#d81c24'); r(-10, -8, 20, 4, '#d81c24'); r(-6, -4, 12, 3, '#a01018'); r(-10, -13, 20, 3, '#88a838'); r(-6, -13, 3, 2, '#e08858'); r(3, -12, 3, 2, '#e08858');
  for (const i of [-5, 0, 5]) r(i + Math.round(Math.sin(clock / 9 + i)), -20 - (i ? 0 : 2), 2, 5, '#ffffffa0');
  if (label) text(ctx, 'GROCHÓWKA', x, y - 34, '#ffd840', 8, 'center');
}
function drawThing(o) {
  const x = Math.round(o.x), y = Math.round(o.y), r = (dx, dy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + dx, y + dy, w, h); };
  const disc = (dx, dy, rad, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + dx, y + dy, rad, 0, 7); ctx.fill(); };
  const bob = Math.round(Math.sin(clock / 10) * 2);
  if (o.kind === 'pacholek') { r(-11, -5, 22, 6, '#111'); r(-10, -4, 20, 4, '#e86818'); r(-7, -12, 14, 8, '#e86818'); r(-5, -17, 10, 5, '#fff'); r(-3, -22, 6, 5, '#e86818'); }
  if (o.kind === 'barierka') { r(-12, -38, 24, 13, '#111'); for (let i = 0; i < 4; i++) r(-11 + i * 6, -37, 5, 11, i % 2 ? '#fff' : '#d02828'); r(-9, -25, 4, 26, '#888'); r(6, -25, 4, 26, '#888'); r(-3, -44, 7, 6, clock % 20 < 10 ? '#ffd040' : '#806020'); }
  if (o.kind === 'moneta') { const w = Math.max(2, Math.round(Math.abs(Math.cos(clock / 12)) * 12)); r(-w / 2 - 1, -17, w + 2, 15, '#604008'); r(-w / 2, -16, w, 13, '#f2c230'); if (w > 7) r(-1, -13, 2, 7, '#a87c10'); }
  if (o.kind === 'rampa') for (let i = 0; i < 12; i++) { r(-24 + i * 4, -2 - i * 1.6, 4, 3 + i * 1.6, '#111'); r(-24 + i * 4, -1 - i * 1.6, 4, 3, (i + (clock >> 3)) % 4 < 2 ? '#ffd840' : '#d02838'); }
  if (o.kind === 'pocisk') { r(-15, -17, 28, 14, '#111'); r(-13, -15, 24, 10, '#8c7c50'); r(-17, -13, 4, 6, '#d8a830'); for (let i = 0; i < 3; i++) r(14 + i * 7, -14 + i, 8 - i * 2, 8 - i * 2, ['#f8a020', '#e84818', '#807880'][i]); }
  if (o.kind === 'pociag') { r(-95, -76, 190, 70, '#111'); r(-93, -74, 186, 64, '#4c5c40'); r(-93, -74, 186, 5, '#80946c'); r(-93, -34, 186, 4, '#a02020'); for (let i = -80; i < 80; i += 26) { r(i, -62, 16, 14, '#111'); r(i + 2, -60, 12, 10, '#ffd870'); } for (let i = -80; i < 90; i += 28) { disc(i, -7, 9, '#111'); disc(i, -7, 5, '#a02020'); } r(-101, -30, 8, 20, '#888'); }
  if (o.kind === 'gilotyna') { r(-13, -72, 4, 72, '#111'); r(9, -72, 4, 72, '#111'); r(-12, -71, 2, 70, '#a87444'); r(10, -71, 2, 70, '#a87444'); r(-14, -74, 28, 5, '#6c4020'); const k = Math.abs(Math.sin(o.t / 14)) * 40; r(-9, -66 + k, 18, 16, '#111'); for (let i = 0; i < 9; i++) r(-8, -65 + k + i, 16 - i, 2, i > 6 ? '#fff' : '#b8c0c8'); disc(-10, -3, 4, '#111'); disc(10, -3, 4, '#111'); }
  if (o.kind === 'lada') { r(-14, -106, 28, 106, '#111'); r(-13, -105, 26, 104, '#5c6c5c'); r(-13, -105, 26, 4, '#88a088'); r(-9, -94, 18, 22, '#20282c'); r(-16, -62, 32, 6, '#a87444'); text(ctx, 'ZUS', x, y - 50, '#ffe8a0', 9, 'center'); r(-9, -30, 18, 10, '#d02838'); }
  if (o.kind === 'rolka') { const a = -o.x / 9; disc(0, -9, 10, '#111'); disc(0, -9, 8, '#f0ece0'); disc(0, -9, 3, '#a87848'); r(Math.round(Math.cos(a) * 6) - 1, Math.round(Math.sin(a) * 6) - 10, 3, 3, '#d02838'); r(6, -3, 12, 3, '#f0ece0'); }
  if (o.kind === 'smog') { for (const [dx, dy, rad] of [[-14, -12, 11], [0, -17, 13], [14, -12, 11], [0, -9, 12]]) disc(dx, dy, rad, '#111'); for (const [dx, dy, rad] of [[-14, -12, 9], [0, -17, 11], [14, -12, 9], [0, -9, 10]]) disc(dx, dy, rad, o.hp < 16 ? '#a8a4b0' : '#6c6878'); text(ctx, 'ETS', x, y - 21, '#ffe8a0', 9, 'center'); }
  if (o.kind === 'gwiazda') { ctx.fillStyle = '#111'; for (const [k, col] of [[13, '#111'], [10, o.hp < 12 ? '#fff' : '#ffd830']]) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, l = i % 2 ? k * 0.45 : k; ctx.lineTo(x + Math.cos(a) * l, y - 10 + Math.sin(a) * l); } ctx.fill(); } }
  if (o.kind === 'skuter') {
    ctx.save(); ctx.translate(x - 2, y - 9); ctx.scale(o.flip ? 1 : -1, 1); ctx.drawImage(sprite({ ...fighter(o.rider || 'eurokrata', 0, 0), variant: o.variant || 0, t: o.t }), -FX, -FY); ctx.restore();
    r(-16, -10, 32, 4, '#26262c'); r(-15, -52, 3, 44, '#26262c'); r(-21, -53, 12, 3, '#48c070'); disc(-14, -4, 5, '#111'); disc(14, -4, 5, '#111');
  }
  if (o.kind === 'teczka') { r(-12, -16, 24, 17, '#111'); r(-11, -15, 22, 15, o.back ? '#ffd840' : '#24489c'); r(-3, -19, 6, 3, '#111'); r(-4, -10, 8, 5, '#ffd830'); }
  if (o.kind === 'koperta') { r(-11, -15, 22, 16, '#111'); r(-10, -14, 20, 14, '#f4f0e0'); for (let i = 0; i < 9; i++) { r(-10 + i, -14 + i * 0.8, 2, 1, '#a89878'); r(8 - i, -14 + i * 0.8, 2, 1, '#a89878'); } r(-2, -6, 5, 4, '#c02030'); }
  if (o.kind === 'siarka') { for (let i = 1; i < 5; i++) r(-5 + i, -18 - i * 7, 10 - i * 2, 8, i % 2 ? '#f8a020' : '#e84818'); disc(0, -8, 9, '#111'); disc(0, -8, 7, '#e84818'); disc(0, -7, 4, '#ffe870'); }
  if (o.kind === 'ogorek') drawCucumber(x, y - 5);
  if (o.kind === 'ulotka') { r(-8, -13, 16, 13, '#111'); r(-7, -12, 14, 11, '#f4ecd0'); for (let i = 0; i < 3; i++) r(-5, -10 + i * 3, 10, 1, '#807860'); }
  if (o.kind === 'faktura') { r(-11, -23, 22, 24, '#111'); r(-10, -22, 20, 22, '#fff'); r(-8, -20, 16, 4, '#d02838'); for (let i = 0; i < 3; i++) r(-8, -13 + i * 3, 10 + i * 2, 1, '#666'); r(2, -4, 6, 2, '#111'); }
  if (o.kind === 'paragraf') { disc(0, -11, 12, '#111'); disc(0, -11, 10, '#24489c'); text(ctx, '§', x, y - 20, '#ffd830', 14, 'center'); }
  if (o.kind === 'balon') { disc(0, -28, 17, '#111'); disc(0, -28, 15, '#24489c'); disc(-5, -34, 4, '#7c9ce0'); for (let a = 0; a < 8; a++) r(Math.round(Math.sin(a * Math.PI / 4) * 9) - 1, Math.round(-28 + Math.cos(a * Math.PI / 4) * 9) - 1, 2, 2, '#ffd830'); r(-7, -9, 14, 9, '#111'); r(-6, -8, 12, 7, '#a87444'); }
  if (o.kind === 'swierszcz') drawSmall({ ...fighter('swierszcz', 0, 0), t: o.t, state: 'jump' }, x, y + 4, -1, 0.62);
  if (o.kind === 'gazeta') { const k = Math.floor(o.t / 6) % 2; r(-13, -18 + k, 26, 19, '#111'); r(-12, -17 + k, 24, 17, '#ece8dc'); r(-10, -15 + k, 20, 4, '#222'); r(-10, -9 + k, 8, 6, '#888'); for (let i = 0; i < 3; i++) r(1, -9 + k + i * 3, 9, 1, '#777'); }
  if (o.kind === 'dron') { r(-15, -14, 30, 12, '#111'); r(-14, -13, 28, 10, '#4c5868'); r(-9, -11, 7, 6, '#ff4030'); r(-16, -18, 12, 2, clock % 4 < 2 ? '#ccc' : '#777'); r(5, -18, 12, 2, clock % 4 < 2 ? '#777' : '#ccc'); r(-3, -3, 6, 4, '#222'); }
  if (o.kind === 'kula') { disc(0, -4, 6, '#50101c'); disc(0, -4, 4, '#ff4858'); disc(-1, -5, 1.5, '#fff'); }
  if (o.kind === 'wiatrak') {
    const top = -o.h; r(-5, top, 10, o.h + 20, '#111'); r(-4, top, 8, o.h + 20, '#e0e6e8'); r(2, top, 2, o.h + 20, '#98a4a8');
    for (let i = 0; i < 3; i++) { const a = clock / 14 + i * 2.094; for (const [w, col] of [[7, '#111'], [5, '#f4f8fa']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y + top); ctx.lineTo(x + Math.cos(a) * 34, y + top + Math.sin(a) * 34); ctx.stroke(); } }
    disc(0, top, 5, '#c83c3c');
  }
  if (o.kind === 'kielbasa') { r(-13, -14 + bob, 26, 10, '#111'); r(-12, -13 + bob, 24, 8, '#b04428'); r(-10, -12 + bob, 20, 2, '#e88858'); }
  if (o.kind === 'grochowka') drawSoup(x, y + bob);
  if (o.kind === 'dysza') { r(-13, -19 + bob, 26, 18, '#111'); r(-12, -18 + bob, 12, 16, '#c8141c'); r(0, -16 + bob, 8, 12, '#f2c230'); r(8, -18 + bob, 4, 16, '#fff0a0'); return; }
  if (o.kind === 'bateria') { r(-8, -20 + bob, 16, 20, '#111'); r(-7, -19 + bob, 14, 18, '#ff3030'); r(-3, -23 + bob, 6, 4, '#ccc'); r(-1, -16 + bob, 3, 6, '#fff'); r(-3, -11 + bob, 3, 6, '#fff'); }
}

function drawRideBoss(b) {
  const x = Math.round(b.x), y = Math.round(b.y), r = (dx, dy, w, h, col) => { ctx.fillStyle = b.flash > 2 ? '#fff' : col; ctx.fillRect(x + dx, y + dy, w, h); };
  if (b.kind === 'czerska') { // kula z gazetowych szpalt
    const cy = y - STAR_MID, disc = (dx, dy, rad, col) => { ctx.fillStyle = b.flash > 2 ? '#fff' : col; ctx.beginPath(); ctx.arc(x + dx, cy + dy, rad, 0, 7); ctx.fill(); };
    if (b.warn) { ctx.fillStyle = clock % 8 < 4 ? '#50ff60' : '#50ff6050'; ctx.fillRect(0, cy - 1, x - 40, 2); }
    if (b.beam) for (const [h, col] of [[STAR_BEAM * 2, '#30e04050'], [20, '#40f050'], [8, '#f0fff0']]) { ctx.fillStyle = col; ctx.fillRect(0, cy - h / 2 + (clock % 4 < 2 ? 1 : 0), x - 34, h); }
    disc(0, 0, 62, '#08080a'); disc(0, 0, 60, '#7c8088');
    ctx.save(); ctx.beginPath(); ctx.arc(x, cy, 60, 0, 7); ctx.clip();
    for (let row = -5; row < 6; row++) for (let col = -3; col < 4; col++) { const bx = col * 22 + (row & 1) * 9, by = row * 12 - 4; r(bx, by - STAR_MID, 19, 10, (row * 7 + col * 5) & 3 ? '#c8c8c4' : '#a4a8ac'); r(bx + 2, by + 2 - STAR_MID, 15, 2, '#55585e'); r(bx + 2, by + 6 - STAR_MID, 9 + (col & 1) * 4, 1, '#70747a'); }
    r(-62, -4 - STAR_MID, 124, 9, '#26282e'); for (let i = -58; i < 60; i += 9) r(i, -1 - STAR_MID, 4, 2, (i + clock >> 3) & 1 ? '#ffd840' : '#70747a'); // rów na równiku
    ctx.fillStyle = '#00000050'; ctx.beginPath(); ctx.arc(x - 16, cy - 14, 66, 0, 7); ctx.rect(x + 80, cy - 80, -160, 160); ctx.fill('evenodd'); // cień
    ctx.restore();
    disc(-32, 0, 19, '#26282e'); disc(-32, 0, 16, '#8c9098'); disc(-34, 0, 11, '#5c6068'); disc(-35, 0, b.warn ? 3 + clock % 8 / 2 : 4, b.warn || b.beam ? '#60ff70' : '#2c5c34'); // czasza lasera
    r(10, 18 - STAR_MID, 26, 22, '#111'); r(12, 20 - STAR_MID, 22, 18, b.variant ? (clock % 10 < 5 ? '#ff5030' : '#ffb040') : '#484c54'); if (b.variant) r(18, 25 - STAR_MID, 10, 8, '#300808'); else for (let i = 0; i < 4; i++) r(13, 21 + i * 4 - STAR_MID, 20, 2, '#24262c'); // szyb
    sign(ctx, 'UL. CZERSKA', x + 8, cy - 40, '#a81c28', '#fff', 8);
    if (b.hp < b.maxHp / 2) for (let i = 0; i < 4; i++) { const k = (clock + i * 11) % 40; disc(20 - i * 14, -52 - k * 0.6, 6 - k / 9, k < 14 ? '#f8a020' : '#40404480'); }
    if (b.warn) text(ctx, 'NAMIERZA!', x - 100, Math.max(40, cy - 62), '#60ff70', 14, 'center');
    return;
  }
  if (b.kind !== 'konkrety') { // szefowie z bijatyki w pojeździe
    const fly = g.ride.fly, disc = (dx, dy, rad, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + dx, y + dy, rad, 0, 7); ctx.fill(); };
    if (fly) for (let i = 0; i < 5; i++) { const k = (clock * 3 + i * 13) % 50; disc(-20 + i * 10, 2 + k * 0.6, 7 - k / 10, k < 20 ? '#f8a020' : '#ffffff60'); }
    drawSmall({ ...fighter(b.kind, 0, 0), variant: b.variant, flash: b.flash > 2 ? 6 : 0 }, x, y - (fly ? 0 : b.kind === 'zus' ? 10 : ['trocki', 'bismarck'].includes(b.kind) ? 46 : 34), -1, 0.95);
    if (b.kind === 'zus') { r(-44, -14, 88, 7, '#111'); r(-42, -13, 84, 4, '#888'); for (const w of [-32, 0, 32]) { disc(w, -5, 7, '#111'); disc(w, -5, 3, '#aaa'); } }
    if (b.kind === 'robespierre') { // walec drogowy
      r(-34, -44, 80, 12, '#111'); r(-32, -42, 76, 8, '#e8a820'); r(4, -34, 42, 22, '#111'); r(6, -32, 38, 18, '#c88818'); disc(-28, -18, 20, '#111'); disc(-28, -18, 17, '#888890'); disc(-28 + Math.cos(-clock / 9) * 10, -18 + Math.sin(-clock / 9) * 10, 3, '#444'); disc(30, -12, 13, '#111'); disc(30, -12, 6, '#aaa');
    }
    if (b.kind === 'bismarck') { // żelazna kareta
      r(-60, -50, 120, 34, '#111'); r(-58, -48, 116, 30, '#34405c'); r(-58, -48, 116, 4, '#6c7c9c'); r(-58, -24, 116, 3, '#d8a830'); for (let i = -54; i < 58; i += 12) r(i, -41, 2, 2, '#1c2438');
      r(-44, -42, 24, 14, '#111'); r(-42, -40, 20, 10, '#a8c8e0'); r(20, -42, 24, 14, '#111'); r(22, -40, 20, 10, '#a8c8e0'); r(-72, -34, 14, 6, '#111'); r(-70, -33, 12, 4, '#888');
      r(-3, -43, 6, 18, '#f0f0f0'); r(-9, -37, 18, 6, '#f0f0f0'); r(-2, -42, 4, 16, '#111'); r(-8, -36, 16, 4, '#111'); // żelazny krzyż
      for (const w of [-38, 38]) { disc(w, -14, 15, '#111'); disc(w, -14, 12, '#d8a830'); disc(w, -14, 10, '#34405c'); for (let k = 0; k < 4; k++) { const a = -clock / 8 + k * Math.PI / 2; r(w + Math.cos(a) * 7 - 1, -15 + Math.sin(a) * 7, 3, 3, '#d8a830'); } disc(w, -14, 3, '#d8a830'); }
    }
    if (b.kind === 'trocki') { // pociąg pancerny
      r(-66, -48, 132, 38, '#111'); r(-64, -46, 128, 34, '#4c5c40'); r(-64, -46, 128, 4, '#74886c'); for (let i = -58; i < 62; i += 12) r(i, -40, 2, 2, '#2c3824'); r(-78, -36, 20, 8, '#111'); r(-76, -34, 18, 4, '#888'); r(-44, -34, 16, 6, '#111'); r(22, -34, 16, 6, '#111');
      ctx.fillStyle = '#e02028'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, l = i % 2 ? 5 : 12; ctx.lineTo(x + Math.cos(a) * l, y - 27 + Math.sin(a) * l); } ctx.fill();
      for (const w of [-46, -16, 16, 46]) { disc(w, -9, 10, '#111'); disc(w, -9, 6, '#a02020'); r(w - 1, -15, 2, 12, '#111'); }
    }
    if (b.kind === 'katarzyna') { // sanie
      for (let i = 0; i < 9; i++) r(-62 + i * 2, -6 - i * i * 0.5, 4, 4, '#d8a830'); r(-54, -6, 112, 4, '#d8a830'); for (const k of [-30, 30]) r(k, -14, 4, 10, '#a87c20');
      r(-46, -42, 100, 30, '#111'); r(-44, -40, 96, 26, '#8c2448'); r(-44, -40, 96, 4, '#d86890'); r(-44, -20, 96, 3, '#f2c230'); r(40, -62, 14, 24, '#111'); r(42, -60, 10, 22, '#8c2448'); for (let i = 0; i < 8; i++) disc(-38 + i * 12, -40, 4, '#f4f0f4');
    }
    if (b.kind === 'dzierzynski') { // czarny samochód
      r(-56, -38, 112, 28, '#000'); r(-54, -36, 108, 24, '#1c1c24'); r(-54, -36, 108, 3, '#4c4c5c'); r(-60, -30, 6, 8, '#ffe070'); r(-62, -14, 120, 4, '#70707c'); text(ctx, 'CZEKA', x, y - 32, '#c02030', 8, 'center');
      for (const w of [-34, 34]) { disc(w, -9, 11, '#000'); disc(w, -9, 6, '#70707c'); disc(w, -9, 2, '#222'); }
    }
    if (b.warn) text(ctx, fly ? 'SZARŻA!' : 'COFA!', x - 20, y - b.h - 26, '#ff5040', 14, 'center');
    return;
  }
  r(-48, -118, 96, 120, '#111'); r(-46, -116, 92, 116, '#f4f0e0'); r(-46, -116, 92, 22, '#c02838');
  text(ctx, 'KONKRETY', x, y - 117, '#fff', 11, 'center');
  text(ctx, String(Math.ceil(b.hp / b.maxHp * 100)), x, y - 94, b.hp > b.maxHp / 3 ? '#ffd840' : '#ff5040', 26, 'center');
  const left = Math.ceil(b.hp / b.maxHp * 6);
  for (let i = 0; i < 6; i++) { const ly = -50 + i * 8; r(-36, ly, 5, 5, '#888'); r(-27, ly + 1, 60 - (i * 13) % 22, 2, '#888'); if (i >= left) r(-38, ly + 2, 76, 2, '#c02838'); }
  r(-40, -104, 8, 7, '#fff'); r(-40, -102, 4, 4, '#111'); r(-54, -60, 8, 20, '#c02838');
}

// Skalik i Fritz w tle: mali, za drogą i za przeszkodami.
function drawCameo(c) {
  const fly = g.ride.fly, x = Math.round(c.x), y = fly ? Math.round(140 + Math.sin(c.t / 25) * 4) : 196;
  const r = (dx, dy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + dx, y + dy, w, h); };
  if (fly) { // awionetka z banerem
    r(-46, 2, 22, 1, '#d8d8e0'); r(-104, -6, 58, 15, '#111'); r(-103, -5, 56, 13, '#f4f0e0'); text(ctx, 'SKALIK', x - 75, y - 3, '#c02030', 8, 'center');
    r(-26, -10, 8, 13, '#111'); r(-25, -9, 6, 11, '#c02030'); r(-25, -2, 50, 11, '#111'); r(-24, -1, 48, 9, '#f0f0f0'); r(-24, 4, 48, 3, '#c02030');
    r(-10, -7, 21, 6, '#111'); r(-9, -6, 19, 5, '#2c3450'); r(1, -6, 6, 5, '#f4f4f4'); r(4, -5, 2, 4, '#6484a8'); // granatowa marynarka, niebieski krawat
    r(-7, -24, 16, 18, '#111'); r(-6, -22, 14, 15, '#e4a884'); r(8, -15, 2, 4, '#e4a884'); r(-4, -15, 2, 4, '#b8704a'); r(3, -9, 5, 1, '#8c4838'); r(-2, -7, 9, 1, '#b8704a');
    r(-6, -23, 13, 4, '#a8a8a4'); r(-3, -24, 11, 3, '#c4c4c0'); r(-6, -20, 3, 6, '#d0d0cc'); r(7, -21, 1, 3, '#b8b8b4'); // siwe włosy zaczesane na bok
    r(-3, -17, 12, 1, '#2c2420'); r(1, -17, 4, 5, '#2c2420'); r(6, -17, 4, 5, '#2c2420'); r(2, -16, 2, 3, '#c8dcec'); r(7, -16, 2, 3, '#c8dcec'); // prostokątne okulary
    r(-12, 5, 26, 4, '#111'); r(-11, 6, 24, 2, '#d8d8e0'); r(-6, 9, 5, 5, '#111'); r(10, 9, 5, 5, '#111'); r(25, clock % 4 < 2 ? -8 : -2, 2, clock % 4 < 2 ? 22 : 10, '#ffffffa0');
    return;
  }
  r(-11, -42, 23, 20, '#111'); r(-10, -41, 21, 19, '#20263c'); r(0, -41, 7, 13, '#f4f4f4'); r(3, -41, 3, 13, '#1c1a20'); for (const k of [-39, -35, -31]) { r(3, k, 3, 1, '#c02838'); r(3, k + 1, 3, 1, '#e8e4e0'); } // ciemny garnitur, krawat w paski
  r(8, -39, 11, 6, '#111'); r(8, -38, 8, 4, '#20263c'); r(16, -38, 3, 4, '#e4a884'); // ręka, która rzuca paczkę
  r(-7, -59, 16, 18, '#111'); r(-6, -57, 14, 15, '#e4a884'); r(8, -50, 2, 4, '#e4a884'); r(-5, -51, 4, 6, '#b8704a'); r(-4, -50, 2, 4, '#f0b898'); r(3, -44, 5, 1, '#a85848'); r(-2, -42, 9, 1, '#b8704a'); // odstające ucho
  r(-6, -58, 12, 3, '#6c5440'); r(-6, -56, 3, 5, '#6c5440'); r(-4, -58, 8, 1, '#8c7058'); // krótkie brązowe włosy, wysokie czoło
  r(-3, -52, 13, 1, '#16141a'); r(2, -51, 3, 2, '#dce8f0'); r(7, -51, 2, 2, '#dce8f0'); r(3, -51, 1, 2, '#384858'); r(8, -51, 1, 2, '#384858'); // okulary z cienką oprawką tylko u góry
  for (const [dx, dy] of [[-40, -30], [-26, -30], [-34, -42]]) { r(dx, dy, 14, 13, '#111'); r(dx + 1, dy + 1, 12, 11, '#b08850'); r(dx + 6, dy + 1, 2, 11, '#e0c890'); }
  r(-44, -24, 58, 17, '#111'); r(-43, -23, 56, 15, '#3c6c9c'); text(ctx, 'FRITZ', x - 15, y - 21, '#fff', 8, 'center');
  r(14, -36, 24, 29, '#111'); r(15, -35, 22, 27, '#4c80b4'); r(24, -32, 12, 11, '#a8d0f0');
  for (const w of [-30, 24]) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + w, y - 5, 6, 0, 7); ctx.fill(); r(w - 2, -7, 4, 4, '#999'); }
}

function drawRide() {
  const r = g.ride, p = g.player;
  if (r.fly) {
    [['#2c2c54', '#44406c', '#6c5480', '#a06c80', '#d08c78'], ['#1c3c4c', '#2c5c5c', '#4c7c64', '#80a06c', '#b8c080'], ['#180c20', '#341428', '#5c1c2c', '#8c3030', '#c05c30'], ['#183878', '#2858a0', '#4880c0', '#80b0d8', '#d8d8b0'], ['#05060f', '#0a0c1c', '#12142c', '#1e1c40', '#342850'], ['#3c2c5c', '#70487c', '#b0688c', '#e09c8c', '#f4d09c'], ['#4c6c90', '#7c9cb8', '#a8c4d4', '#d0e0e8', '#f0f4f8']][g.level].forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(-8, i * 50 - 8, W + 16, 66); });
    if (g.level === 4) for (let i = 0; i < 60; i++) { ctx.fillStyle = i % 4 ? '#8890b0' : '#fff'; ctx.fillRect(((i * 83 - r.dist * (0.05 + i % 3 * 0.05)) % W + W) % W, (i * 47) % 180, 1 + (i % 7 === 0), 1 + (i % 7 === 0)); } // gwiazdy
    for (let i = 0; i < 7; i++) { const cx = ((i * 97 - r.dist * (0.3 + i % 3 * 0.15)) % 600 + 600) % 600 - 60, cy = 50 + (i * 41) % 110; ctx.fillStyle = '#ffffff22'; for (const [dx, dy, w, h] of [[0, 0, 70, 9], [12, -7, 42, 8], [-10, 6, 84, 6]]) ctx.fillRect(Math.round(cx + dx), cy + dy, w, h); }
    ctx.save(); ctx.beginPath(); ctx.rect(-8, 176, W + 16, H); ctx.clip(); loopImage(far, r.dist * 0.5, 126); ctx.restore();
    if (r.cameo) drawCameo(r.cameo);
  } else {
    ctx.fillStyle = '#322c46'; ctx.fillRect(-8, -8, W + 16, 40); loopImage(far, r.dist * 0.3, 22); loopImage(near, r.dist, 0);
    if (r.cameo) drawCameo(r.cameo); // przed przyciemnieniem, żeby zostać w tle
    if (g.level) { ctx.fillStyle = ['', '#10186060', '#50200c60', '#70101860', '#c0d8f050', '#08081890'][g.level]; ctx.fillRect(-8, -8, W + 16, H + 16); }
    if (g.level === 1) { ctx.fillStyle = '#a0b8e060'; for (let i = 0; i < 50; i++) ctx.fillRect((i * 67 + 480 - clock * 3 % 480) % 480, (i * 41 + clock * 9) % 270, 1, 9); } // deszcz
    if (g.level === 4) for (let i = 0; i < 40; i++) { ctx.fillStyle = '#fff'; ctx.fillRect(((i * 67 - clock * 2 - r.dist) % W + W) % W, (i * 41 + clock * (1 + i % 3 * 0.5)) % H, 2, 2); }
    for (const e of [-14, 12]) for (let i = -1; i < 9; i++) { ctx.fillStyle = '#ffffff30'; ctx.fillRect(i * 60 - r.dist % 60, GROUND + e, 30, 2); } // linie pasów
    for (const c of r.closed) { const y = laneY(c.lane); ctx.fillStyle = c.t < WARN ? (c.t % 12 < 6 ? '#f2c23050' : '#f2c23018') : '#f2c23070'; ctx.fillRect(0, y - 14, W, 26); text(ctx, 'ZABÓR', W / 2, y - 8, '#fff', 12, 'center'); }
    for (const w of r.warns) { const y = laneY(w.lane); ctx.fillStyle = w.t % 10 < 5 ? '#ff303060' : '#ff303020'; ctx.fillRect(0, y - 12, W, 22); text(ctx, '<<< !', W - 12, y - 14, '#ffd840', 18, 'right'); }
    ctx.fillStyle = '#00000060'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 26, 5, 0, 0, 7); ctx.fill();
    if (r.turbo) for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#f8a02090' : '#fff8'; ctx.fillRect(p.x - 60 - (clock * 9 + i * 31) % 90, p.y - p.z - 20 - i * 13, 40, 3); }
  }
  const nearer = o => !r.fly && o.y > p.y + 2; // bliższy pas zasłania bohatera
  const dark = !r.fly && g.level === 5;
  if (r.boss && !nearer(r.boss)) drawRideBoss(r.boss);
  for (const o of r.objs) if (!nearer(o)) drawThing(o);
  if (r.ally) { ctx.fillStyle = '#00000060'; ctx.fillRect(r.ally.x - 20, r.ally.y - 2, 40, 5); drawThing({ kind: 'skuter', rider: 'hero', variant: 1, flip: true, x: r.ally.x, y: r.ally.y, t: r.ally.t }); }
  for (const s of r.shots) { ctx.fillStyle = '#c4d4e0'; ctx.fillRect(Math.round(s.x) - 7, Math.round(s.y) - 4, 13, 8); ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(s.x) - 4, Math.round(s.y) - 5, 11, 7); }
  const blink = p.safe > 0 && p.safe % 6 < 3, y = Math.round(p.y - p.z), x = Math.round(p.x);
  if (!blink && p.hp > 0) {
    if (!r.fly) { // krzesło biurowe na kółkach
      const c = (dx, dy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + dx, y + dy, w, h); };
      c(-20, -66, 7, 36, '#111'); c(-19, -65, 5, 34, '#3c5c8c'); c(-20, -32, 36, 8, '#111'); c(-19, -31, 34, 5, '#3c5c8c'); c(-4, -25, 5, 15, '#888'); c(-18, -11, 34, 4, '#333');
      for (const w of [-16, 12]) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + w, y - 4, 5, 0, 7); ctx.fill(); }
    }
    ctx.drawImage(sprite({ ...p, state: r.fly ? 'fly' : r.swing > 5 ? 'rideswing' : 'ride' }), x - FX, y - FY + (r.fly ? 34 : 0));
  }
  if (r.boss && nearer(r.boss)) drawRideBoss(r.boss);
  for (const o of r.objs) if (nearer(o)) drawThing(o);
  if (dark) { // tylko reflektory
    const glow = ctx.createRadialGradient(x + 70, y - 40, 50, x + 90, y - 40, 250); glow.addColorStop(0, '#04050a00'); glow.addColorStop(1, '#04050af4'); ctx.fillStyle = glow; ctx.fillRect(-8, -8, W + 16, H + 16);
    if (r.boss && !r.boss.variant) for (const d of [-10, -3]) { ctx.fillStyle = '#ff3028'; ctx.fillRect(r.boss.x + d, r.boss.y - 130, 3, 3); }
  }
  if (r.beam > 2) {
    const ex = x + (r.fly ? EYE_FLY.x : 6), ey = y + (r.fly ? EYE_FLY.y : -88), k = clock % 4 < 2 ? 2 : 0;
    for (const [h, col] of [[12 + k, '#ff101040'], [6 + k, '#ff2828'], [2, '#fff4e0']]) { ctx.fillStyle = col; ctx.fillRect(ex, ey - h / 2, W - ex, h); }
    ctx.fillStyle = '#ff5040'; ctx.fillRect(ex - 5, ey - 5, 10, 10); ctx.fillStyle = '#fff'; ctx.fillRect(ex - 2, ey - 2, 4, 4);
  }
}

// Kraty, które zamknięty ZUS zsuwa z boków areny.
function drawGates() {
  if (g.margin < 2) return;
  for (const side of [0, 1]) {
    const m = Math.round(g.margin), x = side ? W - m : 0;
    ctx.fillStyle = '#0c141088'; ctx.fillRect(x, 0, m, H);
    for (let i = 4; i < m; i += 14) { ctx.fillStyle = '#111'; ctx.fillRect(x + i - 1, 0, 6, H); ctx.fillStyle = '#788470'; ctx.fillRect(x + i, 0, 4, H); ctx.fillStyle = '#a8b498'; ctx.fillRect(x + i, 0, 1, H); }
  }
}
function drawCucumber(x, y) { // przepisowo zakrzywiony
  ctx.save(); ctx.translate(x, y); ctx.rotate(clock / 7); for (const [w, col] of [[9, '#111'], [7, '#3c8c38'], [2, '#88d068']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 8, 11, 3.9, 5.5); ctx.stroke(); } ctx.restore();
}
const FEMINATYWY = ['GOŚCINI!', 'MINISTRA!', 'CHIRURŻKA!', 'KIEROWCZYNI!', 'PEŁNOMOCNICZKA!', 'NAUKOWCZYNI!'];
function drawShots() {
  for (const f of g.foes) if (f.pulse && f.hp > 0) { ctx.strokeStyle = clock % 8 < 4 ? '#ff4040' : '#fff'; ctx.lineWidth = 3; for (const k of [1, f.pulse / 60]) { ctx.beginPath(); ctx.ellipse(f.x - g.cam, f.y, DISTANCE * k, 34 * k, 0, 0, 7); ctx.stroke(); } }
  for (const f of g.foes) if (f.count > 0 && f.hp > 0) text(ctx, String(Math.ceil(f.count / 50)), f.x - g.cam, f.y - 176, '#ff5040', 24, 'center');
  for (const o of g.shots) {
    const x = Math.round(o.x - g.cam), y = Math.round(o.y);
    if (o.ogorek) { ctx.fillStyle = '#00000060'; ctx.fillRect(x - 8, y, 16, 3); drawCucumber(x, y - 20); continue; }
    if (o.slowo) { ctx.fillStyle = '#00000060'; ctx.fillRect(x - 24, y, 48, 3); text(ctx, FEMINATYWY[o.n ??= Math.floor(Math.random() * FEMINATYWY.length)], x, y - 30, clock % 16 < 8 ? '#ff98c8' : '#fff', 11, 'center'); continue; }
    if (o.stempel) { ctx.fillStyle = '#00000060'; ctx.fillRect(x - 7, y, 14, 3); ctx.save(); ctx.translate(x, y - 18); ctx.rotate(clock / 6); for (const [a, b, w, h, col] of [[-6, -10, 12, 20, '#111'], [-3, -9, 6, 10, '#8c5c34'], [-5, 1, 10, 7, '#c02030']]) { ctx.fillStyle = col; ctx.fillRect(a, b, w, h); } ctx.restore(); continue; }
    if (o.snow) { ctx.fillStyle = '#00000060'; ctx.fillRect(x - 9, y, 18, 3); for (const [rad, col] of [[11, '#6c8cac'], [9, '#fff']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 16, rad, 0, 7); ctx.fill(); } continue; }
    if (o.word !== undefined) { text(ctx, ['Was?', 'Quoi?', 'Qué?', 'Che?', 'Co?', 'What?'][o.word % 6], x, y - 34, '#fff', 13, 'center'); ctx.fillStyle = '#00000060'; ctx.fillRect(x - 14, y, 28, 3); continue; }
    if (o.paper) { const k = clock % 12 < 6 ? 0 : 3; ctx.fillStyle = '#00000060'; ctx.fillRect(x - 7, y, 14, 3); ctx.fillStyle = '#111'; ctx.fillRect(x - 9, y - 24 - k, 18, 21); ctx.fillStyle = '#f4ecd0'; ctx.fillRect(x - 8, y - 23 - k, 16, 19); ctx.fillStyle = '#807860'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 5, y - 20 - k + i * 4, 10 - i % 2 * 3, 1); continue; }
    if (o.book) { const k = clock % 8 < 4 ? 0 : 2; ctx.fillStyle = '#111'; ctx.fillRect(x - 11, y - 20 - k, 22, 17); ctx.fillStyle = '#8c1018'; ctx.fillRect(x - 10, y - 19 - k, 20, 15); ctx.fillStyle = '#f0ece0'; ctx.fillRect(x - 8, y - 6 - k, 17, 2); ctx.fillStyle = '#f2c230'; ctx.fillRect(x - 5, y - 15 - k, 10, 2); continue; }
    for (let i = 0; i < 4; i++) { const h = 20 - i * 4, dx = -Math.sign(o.vx) * i * 7; ctx.fillStyle = '#111'; ctx.fillRect(x + dx - 4, y - h - 1, 9, h + 2); ctx.fillStyle = i % 2 ? '#a87c10' : '#f2c230'; ctx.fillRect(x + dx - 3, y - h, 7, h); }
  }
}
