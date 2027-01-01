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
  agitator: { leg: 24, torso: 33, arm: 16, wide: 18, limb: 9, coat: '#7c7460', coat2: '#a89c80', pants: '#3c3c44', pants2: '#585860', shoe: '#1c1814', skin: '#e0a078', tie: '#c81c24', hat: '#4c4438', weapon: 'choragiewka', flag: ['#c81c24', '#ff5048'] },
  marks: { leg: 25, torso: 38, arm: 18, wide: 27, limb: 11, coat: '#34343c', coat2: '#5c5c68', pants: '#2c2c32', pants2: '#48484e', shoe: '#14121a', skin: '#d89c78', tie: '#c81c24', hair: '#b4b0a8', beard: 'full', boss: true, sash: false, weapon: 'ksiega' },
  lenin: { leg: 25, torso: 38, arm: 18, wide: 25, limb: 11, coat: '#3c342c', coat2: '#6c5c4c', pants: '#2c2824', pants2: '#4c443c', shoe: '#14121a', skin: '#dca07c', tie: '#4c5c8c', beard: 'goatee', beardCol: '#8c5028', boss: true, sash: false, weapon: 'czapka' },
  trocki: { leg: 25, torso: 37, arm: 18, wide: 24, limb: 10, coat: '#50301c', coat2: '#8c5c38', pants: '#3c4030', pants2: '#5c6048', shoe: '#14121a', skin: '#dca07c', tie: '#34383c', hair: '#30261f', tall: true, beard: 'goatee', beardCol: '#30261f', glasses: true, boss: true, sash: false, weapon: 'megafon' },
  bismarck: { leg: 25, torso: 39, arm: 18, wide: 29, limb: 11, coat: '#243050', coat2: '#4c6090', pants: '#1c2030', pants2: '#3c4460', shoe: '#14121a', skin: '#e0a07c', tie: '#d8a830', hair: '#c8c4bc', pikielhauba: true, boss: true, sash: false, weapon: 'zwoj' },
  spinelli: { leg: 26, torso: 39, arm: 18, wide: 25, limb: 11, coat: '#24489c', coat2: '#5c84dc', pants: '#1c2c5c', pants2: '#34488c', shoe: '#14121a', skin: '#e0a880', tie: '#f4c820', hair: '#d0ccc4', beard: 'full', boss: true, sash: false, weapon: 'zwoj' },
  luter: { leg: 25, torso: 39, arm: 18, wide: 28, limb: 11, coat: '#24222a', coat2: '#4c4854', pants: '#1c1a20', pants2: '#38343e', shoe: '#14121a', skin: '#e0a07c', tie: '#eceaf2', hair: '#4c3020', robe: true, beret: true, boss: true, sash: false, weapon: 'mlotek' },
  urzednik: { leg: 23, torso: 34, arm: 16, wide: 21, limb: 9, coat: '#b85c80', coat2: '#e890b0', pants: '#4c3444', pants2: '#6c4c60', shoe: '#14121a', skin: '#e8b08c', tie: '#fff', hair: '#c89c40', tall: true, glasses: true, weapon: 'stempel' },
  poborca: { leg: 25, torso: 36, arm: 17, wide: 21, limb: 10, coat: '#3c3c34', coat2: '#64645a', pants: '#26261f', pants2: '#44443a', shoe: '#14121a', skin: '#d8946c', tie: '#3ca050', hat: '#26261f', weapon: 'skarbonka' },
  czerwony: { leg: 25, torso: 35, arm: 17, wide: 20, limb: 9, coat: '#8c8058', coat2: '#b4a87c', pants: '#3c4060', pants2: '#5c6084', shoe: '#14121a', skin: '#dca07c', tie: '#c81c24', cap: '#8c8058', star: true, weapon: 'szabla' },
  federalista: { leg: 24, torso: 35, arm: 16, wide: 21, limb: 10, coat: '#2c64b8', coat2: '#6c9ce8', pants: '#e8e4d8', pants2: '#fff', shoe: '#14121a', skin: '#e2a880', tie: '#ffd830', hair: '#a05c28', weapon: 'tarcza' },
  obrazoburca: { leg: 24, torso: 35, arm: 16, wide: 23, limb: 10, coat: '#3c4450', coat2: '#687484', pants: '#2c2c34', pants2: '#4c4c58', shoe: '#1c1814', skin: '#e0a07c', tie: '#eceaf2', hair: '#54341c', weapon: 'mlotek' },
  tlumacz: { leg: 24, torso: 34, arm: 16, wide: 18, limb: 9, coat: '#30908c', coat2: '#68c8c0', pants: '#34343c', pants2: '#54545e', shoe: '#14121a', skin: '#e2a880', tie: '#fff', hair: '#281c18', phones: true, weapon: 'megafon' },
  kontroler: { leg: 24, torso: 35, arm: 17, wide: 21, limb: 10, coat: '#c8d820', coat2: '#f4fc80', pants: '#2c3c54', pants2: '#4c6080', shoe: '#14121a', skin: '#e0a07c', tie: '#c0c8cc', hat: '#2c3c54', mask: true, weapon: 'lizak' },
  lobbysta: { leg: 25, torso: 36, arm: 17, wide: 24, limb: 10, coat: '#e8e4dc', coat2: '#fff', pants: '#c8c4bc', pants2: '#e8e4dc', shoe: '#5c3018', skin: '#d88c5c', tie: '#a040c0', hair: '#26201c', shades: true, weapon: 'walizka' },
  sankiulota: { leg: 25, torso: 35, arm: 17, wide: 21, limb: 10, coat: '#704c34', coat2: '#a07858', pants: '#d8d4c8', pants2: '#5878c8', shoe: '#3c2414', skin: '#d8946c', tie: '#d02030', hair: '#3c2418', cap: '#d02030', weapon: 'pika' },
  pamflecista: { leg: 24, torso: 34, arm: 16, wide: 18, limb: 9, coat: '#2c6c4c', coat2: '#5ca07c', pants: '#c8b890', pants2: '#e4d8b4', shoe: '#14121a', skin: '#e6b08c', tie: '#fff', hair: '#8c4820', tall: true, weapon: 'ulotki' },
  kolchoz: { leg: 24, torso: 35, arm: 17, wide: 21, limb: 10, coat: '#3c5ca8', coat2: '#7c9cdc', pants: '#54493c', pants2: '#74664f', shoe: '#241c14', skin: '#d8906c', tie: '#f4c820', hat: '#1c3490', weapon: 'widly' },
  kollataj: { leg: 27, torso: 42, arm: 20, wide: 32, limb: 13, coat: '#4c2458', coat2: '#a070b4', pants: '#1c1c2c', pants2: '#38384c', shoe: '#14121a', skin: '#e0a880', tie: '#f2c230', wig: true, cap: '#d02030', boss: true, weapon: 'ksiega' },
  robespierre: { leg: 26, torso: 40, arm: 19, wide: 24, limb: 11, coat: '#4c7c5c', coat2: '#84b890', pants: '#d8ccb0', pants2: '#f0e8d0', shoe: '#14121a', skin: '#e0b090', tie: '#fff', wig: true, boss: true, weapon: 'ksiega' },
  wolter: { leg: 25, torso: 38, arm: 18, wide: 22, limb: 10, coat: '#7c3c5c', coat2: '#bc7c98', pants: '#c8b890', pants2: '#e4d8b4', shoe: '#14121a', skin: '#e4b494', tie: '#fff', wig: true, boss: true, sash: false, weapon: 'ulotki' },
  katarzyna: { leg: 26, torso: 40, arm: 18, wide: 30, limb: 11, coat: '#a87c28', coat2: '#f0cc60', pants: '#7c5818', pants2: '#a07828', shoe: '#14121a', skin: '#ecb898', tie: '#3c78c8', hair: '#dcd4cc', tall: true, robe: true, crown: true, boss: true, weapon: 'berlo' },
  dzierzynski: { leg: 26, torso: 40, arm: 18, wide: 24, limb: 11, coat: '#2c2824', coat2: '#5c544c', pants: '#1c1a18', pants2: '#3c3834', shoe: '#0c0a0c', skin: '#d8a888', tie: '#4c5038', beard: 'goatee', beardCol: '#4c3420', cap: '#4c5038', star: true, robe: true, boss: true, sash: false, weapon: 'lupa' },
  parytet: { leg: 24, torso: 35, arm: 16, wide: 20, limb: 9, coat: '#6c3c8c', coat2: '#a474c8', pants: '#34303c', pants2: '#54505c', shoe: '#14121a', skin: '#dca07c', tie: '#f2c230', hair: '#5c4030', glasses: true, weapon: 'waga' },
  nowomowa: { leg: 23, torso: 34, arm: 16, wide: 19, limb: 9, coat: '#a83c6c', coat2: '#e078a4', pants: '#4c2c44', pants2: '#6c4864', shoe: '#14121a', skin: '#e8b08c', tie: '#fff', hair: '#8c2c50', tall: true, weapon: 'slownik' },
  kollontaj: { leg: 25, torso: 38, arm: 17, wide: 25, limb: 10, coat: '#3c2c38', coat2: '#74546c', pants: '#3c2c38', pants2: '#54404c', shoe: '#14121a', skin: '#e8b494', tie: '#d02030', hair: '#4c3024', tall: true, robe: true, star: true, boss: true, sash: false, weapon: 'megafon' },
  grenadier: { leg: 25, torso: 36, arm: 17, wide: 21, limb: 10, coat: '#2c6448', coat2: '#58a07c', pants: '#e4dcc8', pants2: '#fff', shoe: '#14121a', skin: '#dca07c', tie: '#d02030', hat: '#1c1a20', weapon: 'pika' },
  targowiczanin: { leg: 24, torso: 36, arm: 16, wide: 24, limb: 9, coat: '#a83c30', coat2: '#e07858', pants: '#3c4c8c', pants2: '#5c70b8', shoe: '#c89c30', skin: '#dc9c74', tie: '#f2c230', hat: '#704020', robe: true, weapon: 'skarbonka' },
  czekista: { leg: 25, torso: 36, arm: 17, wide: 21, limb: 10, coat: '#1c1a1c', coat2: '#4c484c', pants: '#4c5038', pants2: '#6c7050', shoe: '#0c0a0c', skin: '#d89c78', tie: '#4c5038', cap: '#1c1a1c', star: true, weapon: 'szabla' },
  fritz: { leg: 24, torso: 35, arm: 16, wide: 21, limb: 9, coat: '#3c4450', coat2: '#6c7888', pants: '#2c2c34', pants2: '#4c4c58', shoe: '#14121a', skin: '#e0a47c', tie: '#2c5ca0', hair: '#8c8880', weapon: '' }, // tylko w tle
  donosiciel: { leg: 24, torso: 33, arm: 16, wide: 18, limb: 9, coat: '#8c8474', coat2: '#b8b09c', pants: '#4c4840', pants2: '#6c6858', shoe: '#14121a', skin: '#e0a888', tie: '#4c4840', hat: '#5c5448', glasses: true, weapon: 'ulotki' },
};

// Strój superstrażaka nakładany na bohatera.
const SUIT = { helmet: true, coat: '#c88c1c', coat2: '#f4c850', pants: '#a87014', pants2: '#d8a030', shoe: '#1a1a1e' };
// Hełm w układzie główki 34x42; x, y to jej lewy górny róg.
function drawHelmet(c, x, y) {
  const r = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(x + dx, y + dy, w, h); };
  r(5, -3, 24, 6, '#111'); r(1, 1, 32, 12, '#111'); r(-4, 11, 41, 5, '#111');
  r(6, -2, 22, 5, '#d81c24'); r(2, 2, 30, 10, '#d81c24'); r(-3, 12, 39, 3, '#a01018');
  r(7, -1, 8, 2, '#ff7068'); r(4, 3, 3, 7, '#ff7068'); r(15, -6, 5, 15, '#111'); r(16, -5, 3, 14, '#f2c230');
  r(20, 2, 11, 10, '#111'); r(21, 3, 9, 8, '#f2c230'); r(24, 4, 3, 6, '#a01018'); r(22, 6, 7, 2, '#a01018');
}

const STONE = { coat: '#84848c', coat2: '#a8a8b0', pants: '#74747c', pants2: '#94949c', shoe: '#5c5c64', skin: '#a0a0a8', tie: '#6c6c74', beardCol: '#6c6c74' };
const VARIANTS = {
  hero: [{}, { coat: '#4c5468', coat2: '#7c86a0', pants: '#3c4252', pants2: '#5c6478', skin: '#e4ac84', tie: '#eceaf2', wasy: '#ece8e0', muszka: '#c81c28', weapon: 'karabela' }, // 1: Korwin
    { wide: 30, coat: '#222a38', coat2: '#4c586c', pants: '#1e2430', pants2: '#384252', skin: '#eca688', shirt: '#b8d4f4', tie: '#c01c30', pucka: '#b09470', weapon: 'ksiega' }], // 2: mędrzec Michalkiewicz
  kollataj: [{ robe: true }, { coat: '#24408c', coat2: '#5878c8', weapon: 'mlotek' }], // zależy, kto przeżył
  lenin: [STONE, {}], // pomnik i człowiek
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
  ride: { lean: -0.1, front: [1.35, 0.15], back: [1.15, -0.1], arm: [-0.5, -1], wpn: -1.5, arm2: [0.9, 1.5] },
  rideswing: { lean: 0.25, front: [1.35, 0.15], back: [1.15, -0.1], arm: [1.4, 1.5], wpn: 1.5, arm2: [-0.6, -0.2] },
  fly: { lean: 1.05, front: [-1.25, -1.35], back: [-1.1, -1.5], arm: [-0.9, -1.3], wpn: -1.45, arm2: [1.9, 2] },
  hurt: { lean: -0.4, front: [0.5, 0.2], back: [-0.1, -0.5], arm: [0.9, 1.4], arm2: [0.6, 1.1], wpn: 0.6 },
  down: { lean: -0.05, front: [0.3, 0.1], back: [-0.15, -0.3], arm: [-0.9, -1.2], arm2: [0.9, 1.4], wpn: -1.5 },
};

function poseOf(f) {
  const hero = f.kind === 'hero', base = hero ? REST : GUARD;
  if (f.state === 'attack') {
    const name = hero ? 'swing' + f.combo : LOOKS[f.kind]?.weapon && f.kind !== 'eurokrata' ? 'bat' : 'foe';
    const at = hero ? COMBO[f.combo].hit : stats(f).windup;
    const i = f.t < at - (f.kind === 'rys' ? POUNCE : 3) ? 0 : f.t < at + 10 ? 1 : -1;
    return i < 0 ? ['base0', base] : [name + i, { ...base, ...POSES[name][i] }];
  }
  if (f.state === 'ghost') return ['base0', base];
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

  if (L.helmet) { // peleryna
    const [nx, ny] = at(-0.5, 0.97), lag = 12 + Math.abs(p.front[0]) * 16;
    poly([[nx + 4, ny], [nx - 7, ny + 1], [nx - 14 - lag * 0.6, ny + 30], [nx - 16 - lag, ny + 56], [nx - 6 - lag * 0.5, ny + 52], [nx + 2, ny + 46]], '#c01820');
    line([[nx - 5, ny + 4], [nx - 12 - lag * 0.6, ny + 34], [nx - 12 - lag, ny + 53]], 2, '#f05048');
  }
  const nozzle = arm(p.arm2, 0.5, true);
  leg(p.back, -3, true);
  leg(p.front, 3, false);
  if (L.robe) { const s = (p.front[0] - p.back[0]) * 5; poly([at(-1.15, 0.2), at(1.1, 0.2), [hip[0] + 17 + s, FY - 9], [hip[0] - 18 - s, FY - 9]], L.coat); line([[hip[0] + 3, hip[1]], [hip[0] + 5 + s / 2, FY - 12]], 1.5, L.coat2); } // toga do ziemi
  poly([at(-0.9, 1), at(0.8, 1), at(1.1, 0.5), at(1.05, -0.25), at(-1.15, -0.3), at(-1.1, 0.5)], L.coat);
  poly([at(0.05, 1), at(0.85, 1), at(0.95, 0.75), at(0.75, 0.3)], L.shirt || '#eceaf2');
  poly([at(0.4, 1), at(0.7, 1), at(0.85, 0.55), at(0.72, 0.3), at(0.55, 0.55)], L.tie);
  line([at(0, 0.98), at(0.65, 0.3), at(0.7, -0.2)], 1.4, L.coat2);
  if (L.helmet) { // kurtka zapięta pod szyję, pasy odblaskowe
    poly([at(-0.2, 1), at(0.85, 1), at(1.05, 0.5), at(1, -0.2), at(-0.2, -0.2)], L.coat);
    for (const v of [0.62, 0.12]) { line([at(-1, v), at(1, v)], 5, '#50503c'); line([at(-1, v), at(1, v)], 3, '#e8f060'); }
    line([at(0.5, 0.95), at(0.55, -0.15)], 1.5, '#704808');
  }
  if (L.boss && L.sash !== false) { line([at(-0.7, 0.95), at(0.95, 0.1)], 6, '#f0ece0'); line([at(-0.75, 0.86), at(0.95, 0.01)], 3, '#d02838'); } // szarfa

  const hx = Math.round(neck[0] + Math.sin(p.lean) * 8 + 1), hy = Math.round(neck[1] + 5);
  if (L.weapon === 'gasnica') {
    c.imageSmoothingEnabled = false;
    c.drawImage(headImg, hx - 14, hy - 42);
    if (L.helmet) drawHelmet(c, hx - 14, hy - 42);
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
    if (L.tall) { r(-14, -38, 25, 12, L.hair); r(-10, -42, 17, 6, L.hair); r(-15, -30, 7, 14, L.hair); }
    if (L.wasy) { // łysina z siwym wieńcem, wąsy, goła broda
      r(-12, -19, 5, 10, L.wasy); r(-7, -21, 3, 3, L.wasy); r(-2, -28, 7, 2, '#f8d4b4'); r(4, -19, 8, 2, L.wasy);
      r(2, -11, 13, 4, L.wasy); r(1, -9, 4, 4, L.wasy); r(12, -9, 4, 3, L.wasy); r(3, -8, 11, 1, '#b8b0a4');
    }
    if (L.pucka) { // okrągła, gładko ogolona twarz: zakola, pucołowaty policzek, podbródek, uśmiech
      c.fillStyle = L.skin; c.beginPath(); c.roundRect(hx - 14, hy - 17, 30, 21, [8, 8, 10, 10]); c.fill();
      r(-12, -28, 6, 14, L.pucka); r(-9, -31, 9, 4, L.pucka); r(-1, -31, 6, 1, L.pucka); r(1, -28, 7, 2, '#fcd0b8'); // zaczesane na boki, wysokie czoło
      r(-7, -19, 5, 8, '#c87858'); r(-6, -18, 3, 6, L.skin);
      r(4, -20, 8, 2, '#a07858'); r(5, -17, 7, 2, '#fff'); r(8, -17, 2, 2, '#5878a0'); r(4, -15, 8, 1, '#c87858'); // zmrużone oko
      r(12, -15, 5, 5, L.skin); r(13, -16, 3, 7, L.skin); r(12, -9, 4, 1, '#c87858'); r(5, -12, 5, 3, '#f09078');
      r(4, -6, 9, 2, '#8c3830'); r(3, -8, 2, 2, '#8c3830'); r(-2, 0, 13, 1, '#c87858');
    }
    if (L.beard) {
      const col = L.beardCol || L.hair;
      if (L.beard === 'full') { r(-11, -12, 9, 12, col); r(-4, -9, 18, 15, col); r(-1, 4, 12, 6, col); r(3, -11, 12, 4, col); r(5, -6, 6, 2, '#5c1a18'); r(-14, -36, 25, 9, col); r(-16, -30, 8, 19, col); }
      else { r(3, -11, 11, 3, col); r(5, -4, 9, 5, col); r(7, 0, 6, 4, col); }
    }
    if (L.hat) { r(-10, -36, 19, 11, L.hat); r(-16, -27, 32, 4, L.hat); r(-10, -29, 19, 2, '#111'); r(9, -8, 6, 3, '#4a2a1c'); }
    if (L.beret) { r(-17, -37, 33, 9, '#1c1a20'); r(-13, -41, 24, 6, '#1c1a20'); r(-13, -40, 20, 2, '#4c4854'); r(-15, -28, 7, 16, L.hair); }
    if (L.cap) { r(-15, -36, 28, 9, L.cap); r(-12, -42, 20, 7, L.cap); r(-16, -41, 9, 9, L.cap); r(-15, -29, 28, 3, '#8c1018'); if (!L.star) { r(6, -36, 6, 6, '#f4f4f4'); r(8, -34, 2, 2, '#2840a0'); } }
    if (L.crown) { r(-9, -50, 16, 9, '#f2c230'); for (const k of [-9, -2, 5]) r(k, -54, 3, 5, '#f2c230'); r(-3, -47, 4, 4, '#d02030'); }
    if (L.pikielhauba) { r(-14, -37, 28, 11, '#1c1a20'); r(-10, -41, 20, 5, '#1c1a20'); r(-16, -28, 33, 3, '#d8a830'); r(-2, -50, 4, 10, '#d8a830'); r(-4, -42, 8, 3, '#d8a830'); r(3, -36, 8, 7, '#d8a830'); r(1, -11, 15, 4, '#c8c4bc'); r(13, -14, 4, 4, '#c8c4bc'); r(-1, -9, 5, 4, '#c8c4bc'); }
    if (L.star) { c.fillStyle = '#f03038'; c.beginPath(); for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5 - Math.PI / 2, l = i % 2 ? 2.4 : 6; c.lineTo(hx + 4 + Math.cos(q) * l, hy - 33 + Math.sin(q) * l); } c.fill(); }
    if (L.phones) { r(-13, -38, 24, 3, '#26242b'); r(-9, -22, 9, 12, '#26242b'); r(-7, -20, 5, 8, '#e04040'); r(0, -8, 12, 2, '#26242b'); r(11, -9, 4, 4, '#e04040'); }
    if (L.mask) { r(-2, -11, 17, 11, '#78c8e0'); r(-2, -11, 17, 2, '#c8f0fc'); r(-11, -8, 10, 1, '#fff'); }
    if (L.shades) { r(1, -19, 14, 6, '#111'); r(3, -18, 4, 2, '#6c7c9c'); r(-8, -18, 10, 2, '#111'); }
    if (L.glasses) { r(3, -18, 9, 7, '#111'); r(4, -17, 7, 5, '#a8d8f0'); r(7, -16, 2, 3, '#111'); r(-4, -17, 7, 1, '#111'); }
    if (L.wig) { // peruka z lokami
      r(-15, -36, 27, 9, '#e8e4d8'); r(-17, -30, 13, 28, '#e8e4d8');
      for (let y = -28; y < 0; y += 6) r(-17, y, 12, 2, '#a8a498');
      for (let x = -12; x < 10; x += 6) r(x, -35, 2, 7, '#b8b4a8');
      r(3, -10, 13, 3, '#e8e4d8'); r(12, -9, 5, 4, '#e8e4d8');
    }
  }

  const hand = arm(p.arm, -0.35, false);
  if (L.muszka) { // na wierzchu, żeby ręka jej nie zasłaniała
    const mx = hx + 4, my = hy + 5;
    for (const [w, h, col] of [[10.4, 6.4, '#111'], [8.8, 4.8, L.muszka]]) for (const d of [-1, 1]) poly([[mx, my - 1], [mx + d * w, my - h], [mx + d * w, my + h], [mx, my + 1]], col);
    c.fillStyle = '#ff7068'; for (const [x, y] of [[-7, -2], [-5, 1], [5, -2], [7, 1]]) c.fillRect(mx + x - 1, my + y, 2, 2);
    c.fillStyle = '#701018'; c.fillRect(mx - 2, my - 3, 4, 6);
  }
  if (L.weapon && !L.bare) {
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
      line([[0, -5], [0, 32]], 3, '#c89c5c'); const [fa, fb] = L.flag || [L.coat, L.coat2]; r(0, 15, 17, 14, fb); r(0, 20, 17, 4, fa); r(13, 15, 4, 3, fa);
    } else if (L.weapon === 'karabela') { // szabla Korwina: zakrzywiona klinga, złota garda
      line([[0, 3], [1, 18], [5, 33], [13, 47]], 5.5, '#8c98a8'); line([[1, 4], [2, 18], [6, 32], [13, 45]], 2.2, '#f4f8fc');
      r(-7, 1, 15, 3, '#f2c230'); line([[7, 2], [8, -6], [2, -9]], 2, '#d8a830'); r(-2, -9, 5, 10, '#3c2014'); r(-3, -11, 7, 3, '#f2c230');
    } else if (L.weapon === 'lupa') {
      line([[0, -5], [0, 14]], 4, '#4a2c18'); c.fillStyle = '#d8b040'; c.beginPath(); c.arc(0, 22, 10, 0, 7); c.fill();
      c.fillStyle = '#b8e4f4'; c.beginPath(); c.arc(0, 22, 7, 0, 7); c.fill(); r(-4, 18, 3, 4, '#fff');
    } else if (L.weapon === 'ksiega') {
      r(-9, -1, 19, 24, '#8c1018'); r(-9, -1, 4, 24, '#5c0810'); r(8, 1, 3, 20, '#f0ece0'); r(-2, 5, 8, 2, '#f2c230'); r(-2, 9, 8, 2, '#f2c230');
    } else if (L.weapon === 'mlotek') {
      line([[0, -6], [0, 26]], 4, '#a8743c'); r(-10, 22, 20, 10, '#70747c'); r(-10, 22, 20, 3, '#b0b4bc'); r(8, 21, 4, 12, '#50545c');
    } else if (L.weapon === 'stempel') {
      r(-4, -4, 8, 14, '#8c5c34'); r(-4, -4, 3, 14, '#b88050'); r(-9, 10, 18, 8, '#3c3c44'); r(-9, 16, 18, 4, '#c02030');
    } else if (L.weapon === 'skarbonka') {
      r(-3, -3, 6, 8, '#888'); r(-12, 4, 24, 18, '#3c7c48'); r(-12, 4, 24, 3, '#70b47c'); r(-5, 6, 10, 2, '#111'); r(-4, 11, 8, 8, '#f2c230'); r(-1, 12, 2, 6, '#8c6c10');
    } else if (L.weapon === 'szabla') {
      r(-5, 3, 10, 3, '#c89c30'); line([[0, 5], [3, 20], [9, 34]], 4, '#a8b0bc'); line([[1, 6], [4, 20], [9, 32]], 1.5, '#fff');
    } else if (L.weapon === 'tarcza') {
      c.rotate(p.wpn); r(-4, -24, 14, 46, '#111'); r(-3, -23, 12, 44, '#24489c'); r(-3, -23, 3, 44, '#6c9ce8'); for (const y of [-16, -4, 8]) r(3, y, 4, 4, '#ffd830');
    } else if (L.weapon === 'lizak') {
      line([[0, -4], [0, 18]], 4, '#e8e8f0'); c.fillStyle = '#d82838'; c.beginPath(); c.arc(0, 27, 12, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 27, 9, 0, 7); c.fill(); r(-7, 25, 14, 4, '#d82838');
    } else if (L.weapon === 'walizka') {
      r(-3, -2, 6, 5, '#26242b'); r(-13, 3, 26, 17, '#26242b'); r(-12, 4, 24, 3, '#54505c'); r(-9, 1, 7, 5, '#58b060'); r(1, 0, 8, 6, '#78d080'); r(-2, 10, 4, 4, '#f2c230');
    } else if (L.weapon === 'pika') {
      line([[0, -26], [0, 40]], 3, '#a8743c'); r(-4, 38, 8, 4, '#70747c'); r(-3, 42, 6, 7, '#c8ccd4'); r(-1, 49, 2, 5, '#fff'); r(1, 30, 9, 7, '#d02030');
    } else if (L.weapon === 'ulotki') {
      r(-9, 0, 17, 21, '#a09070'); r(-7, -2, 17, 21, '#f4ecd0'); for (let y = 2; y < 16; y += 4) r(-4, y, 11, 1, '#706850'); r(-4, -1, 11, 2, '#d02030');
    } else if (L.weapon === 'widly') {
      line([[0, -14], [0, 24]], 4, '#a8743c'); r(-9, 22, 19, 3, '#888c94'); for (const x of [-9, -1, 7]) r(x, 22, 3, 15, '#b8bcc4');
    } else if (L.weapon === 'czapka') {
      r(-9, 2, 19, 8, L.coat); r(-9, 2, 19, 2, L.coat2); r(8, 7, 7, 3, L.shoe);
    } else if (L.weapon === 'waga') {
      c.rotate(p.wpn); line([[0, 4], [0, -24]], 3, '#d8a830'); line([[-13, -22], [13, -22]], 3, '#f2c230'); for (const d of [-13, 13]) { line([[d, -22], [d, -12]], 1.5, '#a87c20'); r(d - 7, -13, 14, 4, '#f2c230'); }
    } else if (L.weapon === 'slownik') {
      r(-10, -1, 21, 25, '#e078a4'); r(-10, -1, 4, 25, '#8c2c50'); r(9, 1, 3, 21, '#f0ece0'); r(-4, 5, 11, 7, '#fff'); r(-2, 8, 7, 1, '#8c2c50');
    } else if (L.weapon === 'megafon') {
      r(-3, 0, 6, 10, '#888890'); c.fillStyle = '#c8c8d0'; c.beginPath(); c.moveTo(-4, 8); c.lineTo(4, 8); c.lineTo(11, 25); c.lineTo(-11, 25); c.fill(); r(-12, 24, 24, 4, '#c81c24');
    } else if (L.weapon === 'zwoj') {
      r(-10, 0, 20, 26, '#f4ecd0'); r(-12, -3, 24, 5, '#c8b080'); r(-12, 24, 24, 5, '#c8b080'); for (const [x, y] of [[-1, 5], [4, 8], [4, 13], [-1, 16], [-6, 13], [-6, 8]]) r(x, y, 3, 3, '#2c50b0');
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
  if (p.hose && L.weapon === 'gasnica') {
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

// Potwory z afer i ustaw: rysowane wokół (0,0) między stopami, przodem w prawo.
const MONSTERS = {
  geremek(c, r, ball, hit) { // poglądy jako chodzący segregator z tezami, bez podobizny
    r(-18, -10, 13, 10, '#1c1a20'); r(6, -10, 13, 10, '#1c1a20');
    r(-26, -84, 52, 76, '#080808'); r(-24, -82, 48, 72, '#2848a0'); r(-24, -82, 8, 72, '#1c3070'); r(18, -80, 5, 68, '#f4f0e0');
    r(-12, -40, 26, 20, '#f4f0e0'); for (let i = 0; i < 4; i++) r(-9, -36 + i * 4, 20 - i * 3, 1, '#606070');
    r(-11, -68, 11, 10, '#fff'); r(4, -68, 11, 10, '#fff'); r(-5, -65, 4, 5, '#111'); r(10, -65, 4, 5, '#111'); r(-12, -72, 13, 3, '#f2c230'); r(3, -72, 13, 3, '#f2c230');
    r(-4, -52, 15, hit ? 8 : 4, '#14121a'); r(hit ? 24 : 20, -50, 16, 7, '#2848a0'); r(hit ? 38 : 34, -58, 14, 18, '#f4f0e0'); r(hit ? 41 : 37, -54, 8, 1, '#606070'); r(hit ? 41 : 37, -50, 8, 1, '#606070');
  },
  zycinski(c, r, ball, hit) { // poglądy jako chodząca gazeta z felietonem, bez podobizny
    r(-16, -10, 12, 10, '#1c1a20'); r(6, -10, 12, 10, '#1c1a20');
    r(-27, -86, 54, 78, '#080808'); r(-25, -84, 50, 74, '#ece8dc'); r(-25, -84, 50, 9, '#7c3c90'); r(-20, -81, 28, 3, '#fff');
    for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) r(-20 + k * 22, -40 + i * 4, 18 - (i % 3) * 3, 1, '#706c64');
    r(-11, -69, 11, 10, '#fff'); r(4, -69, 11, 10, '#fff'); r(-5, -66, 4, 5, '#111'); r(10, -66, 4, 5, '#111'); r(-12, -73, 13, 3, '#4c2458'); r(3, -73, 13, 3, '#4c2458');
    r(-4, -54, 15, hit ? 8 : 4, '#8c1428'); r(22, -50, hit ? 24 : 12, 6, '#7c3c90'); r(hit ? 44 : 32, -54, 5, 14, '#f2c230'); r(hit ? 48 : 36, -50, 10, 5, '#26262c');
  },
  ksef(c, r, ball, hit) { // monitor systemu faktur na taborecie z drukarki
    r(-16, -6, 10, 6, '#26262c'); r(6, -6, 10, 6, '#26262c');
    r(-20, -30, 40, 25, '#c8ccd0'); r(-20, -30, 40, 4, '#e8ecf0'); r(-14, -22, 30, 4, '#26262c'); r(-14, -12, 6, 3, '#50e070');
    r(-5, -38, 12, 9, '#70767e');
    r(-25, -82, 51, 45, '#30343c'); r(-22, -79, 45, 38, '#b01828'); r(-22, -79, 45, 7, '#f0f0f0');
    for (const x of [-19, -14, -9]) r(x, -77, 3, 3, '#b01828');
    r(-12, -68, 9, 9, '#fff'); r(6, -68, 9, 9, '#fff'); r(-7, -65, 4, 5, '#111'); r(11, -65, 4, 5, '#111');
    r(-13, -71, 11, 3, '#500810'); r(5, -71, 11, 3, '#500810');
    r(-8, -53, 22, 7, '#500810'); for (let x = -7; x < 13; x += 5) r(x, -53, 3, 3, '#fff');
    const l = hit ? 42 : 14; // faktura wysuwana jak język
    r(14, -23, l, 12, '#fff'); for (let x = 17; x < l + 10; x += 7) { r(x, -20, 5, 1, '#888'); r(x, -16, 4, 1, '#888'); } r(l + 8, -21, 5, 8, '#b01828');
  },
  ets(c, r, ball, hit) { // komin z chmurą, która liczy opłaty
    r(-13, -6, 9, 6, '#3c2420'); r(5, -6, 9, 6, '#3c2420');
    for (let i = 0; i < 9; i++) r(-15 + i * 0.5, -12 - i * 6, 31 - i, 6, i % 2 ? '#a84c38' : '#c05c44');
    r(-15, -44, 30, 6, '#f0ece0'); r(-15, -28, 30, 5, '#f0ece0');
    for (const [x, y, rad] of [[-16, -66, 12], [14, -66, 13], [0, -74, 16], [-8, -60, 12], [8, -60, 12], [22, -74, 8]]) ball(x, y, rad, '#686c78');
    for (const [x, y, rad] of [[-16, -69, 9], [13, -70, 10], [0, -78, 12]]) ball(x, y, rad, '#8c92a0');
    r(-6, -72, 8, 8, '#fff'); r(9, -72, 8, 8, '#fff'); r(-2, -70, 4, 5, '#111'); r(13, -70, 4, 5, '#111');
    r(-7, -76, 10, 3, '#282c34'); r(8, -76, 10, 3, '#282c34'); r(-2, -59, 17, 4, '#282c34');
    const n = hit ? 5 : 2; for (let i = 0; i < n; i++) ball(18 + i * 9, -40 + (i % 2) * 3, 7, i % 2 ? '#686c78' : '#8c92a0');
    ball(hit ? 58 : 32, -39, 7, '#f2c230'); r(hit ? 56 : 30, -42, 4, 7, '#a87c10');
  },
  zus(c, r, ball, hit, v) { // gmach z okienkiem: 0 zamknięte, 1 otwarte
    r(-30, -8, 20, 8, '#3c4438'); r(12, -8, 20, 8, '#3c4438');
    r(-44, -14, 90, 7, '#8c9880'); r(-40, -92, 82, 79, '#c8d0b8'); r(-40, -92, 8, 79, '#98a488');
    r(-46, -100, 94, 9, '#e4ead8'); c.fillStyle = '#b0bca0'; c.beginPath(); c.moveTo(-44, -100); c.lineTo(1, -126); c.lineTo(46, -100); c.fill();
    for (const x of [-36, 32]) { r(x, -90, 8, 76, '#eef2e4'); r(x + 5, -90, 3, 76, '#a8b498'); }
    r(-25, -74, 54, 42, '#2c5c3c');
    if (v) { // urzędnik w okienku
      r(-22, -71, 48, 36, '#183020'); r(-12, -64, 11, 10, '#fff'); r(8, -64, 11, 10, '#fff'); r(-6, -61, 5, 6, '#c01820'); r(14, -61, 5, 6, '#c01820');
      r(-13, -68, 13, 3, '#58a070'); r(7, -68, 13, 3, '#58a070'); r(-8, -47, 26, 8, '#601018'); for (let x = -7; x < 17; x += 6) r(x, -47, 4, 3, '#fff');
    } else { for (let y = -72; y < -34; y += 5) { r(-22, y, 48, 4, '#788470'); r(-22, y, 48, 1, '#a8b498'); } r(-3, -46, 11, 10, '#d8b030'); r(0, -42, 5, 3, '#604808'); }
    r(-28, -33, 60, 5, '#e4ead8');
    const l = hit ? 52 : 12; // ramię z pieczęcią
    r(36, -40, l, 9, '#58a070'); r(36, -33, l, 2, '#2c5c3c'); r(34 + l, -48, 9, 24, '#6c4020'); r(43 + l, -50, 6, 28, '#c01820');
  },
  zielony(c, r, ball, hit) { // roślina, która rośnie, jeśli jej nie przycinać
    r(-24, -14, 48, 14, '#a05830'); r(-28, -20, 56, 8, '#c07040');
    for (let i = 0; i < 9; i++) ball(Math.sin(i / 2) * 7, -22 - i * 6, 8, i % 2 ? '#2c8038' : '#38984a');
    for (const [x, y, d] of [[-10, -34, -1], [10, -44, 1], [-8, -58, -1]]) { c.fillStyle = '#58b848'; c.beginPath(); c.ellipse(x + d * 15, y, 17, 7, d * 0.4, 0, 7); c.fill(); r(x + (d > 0 ? 2 : -28), y, 26, 1, '#2c8038'); }
    const x = hit ? 26 : 4, y = hit ? -62 : -94;
    if (hit) for (let i = 0; i < 5; i++) ball(i * 5, -70 + i * 2, 8, '#38984a');
    ball(x, y, 29, '#2c8038'); ball(x + 1, y - 2, 25, '#58b848');
    for (let i = 0; i < 12; i++) ball(x + Math.sin(i * 0.52) * 31, y + Math.cos(i * 0.52) * 31, 5, '#ffd830');
    r(x - 8, y - 16, 11, 11, '#fff'); r(x + 11, y - 16, 11, 11, '#fff'); r(x - 2, y - 13, 5, 6, '#111'); r(x + 17, y - 13, 5, 6, '#111');
    r(x - 9, y - 20, 13, 3, '#184820'); r(x + 10, y - 20, 13, 3, '#184820');
    r(x - 10, y + 2, 35, hit ? 16 : 11, '#701828'); for (let t = -9; t < 24; t += 7) { r(x + t, y + 2, 4, 5, '#fff'); r(x + t + 3, y + (hit ? 13 : 9), 4, 5, '#fff'); }
  },
  fiskus(c, r, ball, hit) { // szafa pancerna z trzema szufladami i mackami z paragonów
    r(-32, -10, 22, 10, '#22262e'); r(12, -10, 22, 10, '#22262e');
    r(-42, -118, 86, 110, '#48505e'); r(-42, -118, 8, 110, '#2e343e'); r(36, -118, 8, 110, '#687284');
    for (const y of [-78, -56, -34]) { r(-32, y, 66, 19, '#687284'); r(-32, y, 66, 2, '#98a4b8'); r(-32, y + 17, 66, 2, '#2e343e'); }
    r(-24, -110, 20, 16, '#1a0c10'); r(10, -110, 20, 16, '#1a0c10'); r(-15, -106, 9, 9, '#ff3828'); r(19, -106, 9, 9, '#ff3828'); r(-12, -103, 4, 4, '#fff0a0'); r(22, -103, 4, 4, '#fff0a0');
    r(-26, -114, 24, 4, '#1a0c10'); r(8, -114, 24, 4, '#1a0c10');
    r(-16, -90, 40, 9, '#1a0c10'); for (let x = -15; x < 22; x += 6) r(x, -90, 4, 4, '#f2c230');
    r(-34, -126, 70, 8, '#f2c230'); for (const x of [-34, -8, 18]) { c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(x, -126); c.lineTo(x + 9, -140); c.lineTo(x + 18, -126); c.fill(); ball(x + 9, -138, 3, '#d02838'); }
    const l = hit ? 44 : 14;
    for (const [y, len] of [[-62, l], [-40, hit ? 30 : 20]]) { r(42, y, len, 9, '#f4f0e0'); for (let x = 46; x < 40 + len; x += 6) r(x, y + 3, 4, 1, '#888'); ball(44 + len, y + 4, 7, '#d8c8a0'); }
    r(-54, -60, 14, 8, '#f4f0e0'); ball(-55, -54, 6, '#d8c8a0');
  },
  lad(c, r, ball, hit, v) {
    const tint = ['#f4f0e0', '#f8e8b0', '#f8c8c0'][v];
    r(-16, -8, 12, 8, '#8c8470'); r(6, -8, 14, 8, '#8c8470');
    for (let i = 0; i < 11; i++) { // sterta ustaw
      const w = 50 - Math.abs(i - 4) * 2, x = -w / 2 + [0, 3, -2, 4, -3, 2, -1, 3, -4, 1, 0][i], y = -15 - i * 7;
      r(x, y, w, 7, i % 3 ? tint : '#fff'); r(x, y + 6, w, 1, '#8c8470'); r(x + 4, y + 2, w * 0.55, 1, '#a8a088');
    }
    r(-4, -72, 11, 9, '#fff'); r(11, -72, 10, 9, '#fff'); r(2, -69, 4, 5, '#111'); r(16, -69, 4, 5, '#111');
    r(-6, -76, 13, 3, '#5c1a18'); r(10, -75, 12, 3, '#5c1a18');
    r(-2, -56, 24, 10, '#3c1014'); for (let x = -1; x < 21; x += 5) { r(x, -56, 3, 3, '#fff'); r(x + 1, -49, 3, 3, '#fff'); }
    r(-18, -44, 11, 11, '#c02030'); r(-16, -42, 7, 7, '#f0e8d0'); // pieczęć
    if (hit) { const l = v === 1 ? 78 : 42; r(14, -42, l, 11, '#fff'); r(14, -33, l, 2, '#a8a088'); for (let x = 18; x < l + 8; x += 8) r(x, -38, 5, 1, '#888'); ball(l + 12, -37, 7, tint); }
    else { r(16, -40, 18, 9, '#fff'); ball(33, -36, 7, tint); }
  },
  rys(c, r, ball, hit, v, pose) { // ryś w owczej skórze; v 0: kaptur na głowie, 1: zsunięty na grzbiet
    const fur = '#c8894c', dark = '#8c5828', wool = '#f4f0e4', shade = '#c8c0b0', k = Math.round(pose.front[0] * 11), up = hit ? -12 : 0;
    const tri = (x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w / 2, y - h); c.fill(); };
    r(-41, -42 + up, 12, 8, fur); r(-44, -43 + up, 6, 9, '#1c1410'); // krótki ogon
    if (hit) { r(-46, -26, 24, 7, dark); r(-48, -19, 24, 7, fur); r(16, -40, 30, 7, dark); r(18, -32, 32, 8, fur); for (const y of [-39, -35, -31]) r(49, y, 6, 2, '#fff'); }
    else for (const [x, col] of [[-24 - k, dark], [8 + k, dark], [-18 + k, fur], [15 - k, fur]]) { r(x, -22, 8, 20, col); r(x, -5, 11, 5, col); }
    ball(-18, -31 + up, 14, fur); ball(12, -32 + up, 13, fur); r(-18, -45 + up, 30, 27, fur); r(-14, -22 + up, 26, 5, '#f0dcb8');
    for (const [x, y] of [[-26, -30], [-18, -25], [-8, -29], [2, -25], [12, -28], [18, -34]]) r(x, y + up, 4, 3, '#4c2c14');
    const deep = v ? 0 : 9; // przebranie zakrywa boki
    for (let i = 0; i < 7; i++) ball(-27 + i * 7, -40 + up + deep + (i % 2) * 3, 8, shade);
    for (let i = 0; i < 7; i++) ball(-28 + i * 7, -45 + up + (i % 2) * 2, 8, wool);
    if (!v) for (let i = 0; i < 6; i++) ball(-24 + i * 7, -37 + up + (i % 2) * 2, 7, wool);
    for (let i = 0; i < 5; i++) r(-25 + i * 9, -47 + up + (i % 2) * 5, 5, 2, shade);
    const x = 27, y = -50 + up;
    ball(x - 9, y + 7, 7, '#f0dcb8'); ball(x + 7, y + 9, 6, '#f0dcb8'); // bokobrody
    tri(x - 13, y - 8, 10, 13, dark); tri(x + 2, y - 9, 10, 13, dark); r(x - 9, y - 28, 2, 9, '#1c1410'); r(x + 6, y - 29, 2, 9, '#1c1410'); // pędzelki
    ball(x, y, 13, fur); r(x - 1, y - 11, 2, 5, '#4c2c14'); r(x + 5, y - 11, 2, 5, '#4c2c14');
    r(x - 4, y - 4, 7, 6, '#ffe040'); r(x + 7, y - 4, 6, 6, '#ffe040'); r(x, y - 4, 2, 6, '#111'); r(x + 10, y - 4, 2, 6, '#111');
    r(x - 5, y - 6, 8, 2, '#4c2c14'); r(x + 7, y - 6, 7, 2, '#4c2c14');
    ball(x + 7, y + 7, 6, '#fff4e0'); r(x + 7, y + 3, 5, 3, '#a03c3c');
    if (v) { r(x + 2, y + 8, 11, hit ? 7 : 4, '#601018'); r(x + 3, y + 8, 2, 4, '#fff'); r(x + 10, y + 8, 2, 4, '#fff'); for (let i = 0; i < 3; i++) ball(x - 15 - i * 5, y + 5 - i * 2, 7, i % 2 ? shade : wool); }
    else { r(x + 4, y + 9, 7, 1, '#601018'); for (const [a, b] of [[-12, 2], [-12, -6], [-7, -12], [1, -13], [8, -11]]) ball(x + a, y + b, 6, wool); r(x - 21, y - 6, 11, 6, shade); r(x - 20, y - 5, 8, 3, '#e8a8a0'); } // kaptur z owczym uchem
  },
  babel(c, r, ball, hit, v) { // wieża: parter z twarzą, wyżej tyle pięter, ile zostało
    const arch = (x, y, w, h) => { r(x, y, w, h, '#3c2814'); ball(x + w / 2, y, w / 2, '#3c2814'); };
    r(-44, -8, 24, 8, '#6c5030'); r(20, -8, 24, 8, '#6c5030');
    for (let i = (v || FLOORS_UP) - 1; i > 0; i--) {
      const w = 88 - i * 12, x = -w / 2, y = -42 - i * 20; r(x, y, w, 21, i % 2 ? '#c8a068' : '#d8b47c'); r(x, y, w, 3, '#f0d8a4'); r(x + w - 7, y, 7, 21, '#9c7848');
      for (let a = x + 6; a < x + w - 11; a += 13) arch(a, y + 10, 7, 9);
    }
    r(-46, -42, 92, 36, '#d8b47c'); r(-46, -42, 92, 4, '#f0d8a4'); r(38, -42, 8, 36, '#9c7848'); r(-46, -42, 6, 36, '#e8c890');
    r(-16, -34, 15, 12, '#fff'); r(12, -34, 15, 12, '#fff'); r(-8, -31, 6, 7, '#1c3490'); r(20, -31, 6, 7, '#1c3490'); r(-18, -38, 18, 4, '#5c3c1c'); r(11, -38, 18, 4, '#5c3c1c');
    r(-14, -18, 40, hit ? 14 : 9, '#50141c'); for (let x = -13; x < 24; x += 7) r(x, -18, 4, 3, '#fff');
    const top = -42 - ((v || FLOORS_UP) - 1) * 20; r(-1, top - 20, 2, 20, '#e8e8f0'); r(1, top - 20, 20, 13, '#1c3490'); for (let a = 0; a < 6; a++) r(Math.round(10 + Math.sin(a * Math.PI / 3) * 4), Math.round(top - 14 + Math.cos(a * Math.PI / 3) * 4), 2, 2, '#ffd830');
    const l = hit ? 46 : 14; r(44, -30, l, 8, '#c8a068'); r(44, -24, l, 2, '#9c7848'); r(42 + l, -38, 12, 24, '#a84c38'); r(42 + l, -27, 12, 2, '#e8c0a0'); // cegła w garści
  },
  sanitaryzm(c, r, ball, hit) { // budka dezynfekcyjna w maseczce, z termometrem
    r(-30, -10, 18, 10, '#26343c'); r(12, -10, 18, 10, '#26343c');
    r(-36, -112, 72, 104, '#e4eef0'); r(-36, -112, 8, 104, '#b0c4cc'); r(28, -112, 8, 104, '#fff');
    for (let y = -112; y < -8; y += 104 - 8) for (let x = -36; x < 36; x += 16) { r(x, y, 8, 8, '#d82838'); r(x + 8, y, 8, 8, '#fff'); }
    r(-12, -136, 26, 24, '#48a8a0'); r(-16, -124, 34, 5, '#2c7c78'); r(-2, -134, 6, 12, '#fff'); r(-5, -131, 12, 6, '#fff'); // czepek z krzyżykiem
    r(-20, -94, 17, 13, '#fff'); r(8, -94, 17, 13, '#fff'); r(-10, -91, 7, 8, '#102830'); r(18, -91, 7, 8, '#102830'); r(-22, -99, 19, 4, '#26343c'); r(8, -99, 19, 4, '#26343c');
    r(-26, -76, 54, 26, '#78c8e0'); r(-26, -76, 54, 3, '#b8ecf8'); r(-26, -66, 54, 2, '#58a8c0'); r(-26, -58, 54, 2, '#58a8c0'); r(-36, -74, 10, 3, '#fff'); r(28, -74, 8, 3, '#fff'); // maseczka
    r(-22, -40, 46, 20, '#f2c230'); for (let x = -20; x < 22; x += 12) r(x, -40, 6, 20, '#26242b');
    const l = hit ? 44 : 16; r(34, -58, l, 9, '#48a8a0'); r(32 + l, -76, 9, 44, '#fff'); r(34 + l, -72, 5, 26, '#d82838'); ball(36 + l, -32, 7, '#d82838');
    r(-50, -58, 16, 9, '#48a8a0'); r(-58, -70, 12, 24, '#c8e8f0'); r(-56, -76, 8, 7, '#2c7c78'); // spryskiwacz
  },
  reset(c, r, ball, hit) { // pulpit z wielkim guzikiem, ośnieżony i w szaliku
    r(-34, -12, 18, 12, '#26242b'); r(16, -12, 18, 12, '#26242b');
    r(-44, -78, 88, 68, '#54606c'); r(-44, -78, 88, 5, '#8c9cac'); r(36, -78, 8, 68, '#38424c'); r(-44, -14, 88, 4, '#38424c');
    r(-34, -92, 68, 14, '#26303a'); ball(0, -92, 31, '#8c1018'); ball(0, -95, 29, '#e02030'); ball(-9, -106, 8, '#ff8078'); r(-34, -90, 68, 12, '#38424c');
    for (const [x, rad] of [[-38, 7], [-24, 5], [26, 6], [39, 7]]) ball(x, -79, rad, '#fff');
    r(-27, -68, 20, 15, '#fff'); r(10, -68, 20, 15, '#fff'); r(-15, -65, 8, 9, '#111'); r(22, -65, 8, 9, '#111'); r(-30, -74, 22, 5, '#26242b'); r(9, -74, 22, 5, '#26242b');
    r(-18, -46, 42, hit ? 15 : 8, '#200c10'); for (let x = -16; x < 22; x += 8) r(x, -46, 5, 3, '#fff');
    r(-46, -32, 92, 9, '#2c64b0'); for (let x = -40; x < 44; x += 14) r(x, -32, 7, 9, '#f0f4f8'); r(-34, -24, 11, 20, '#2c64b0'); r(-34, -12, 11, 4, '#f0f4f8'); // szalik
    const l = hit ? 42 : 14; r(42, -56, l, 9, '#8c9cac'); ball(44 + l, -52, 10, '#26303a'); r(-56, -56, 14, 9, '#8c9cac'); ball(-58, -52, 9, '#26303a');
  },
  drzwi(c, r, ball) { // kościelne drzwi z tezami
    ball(0, -66, 25, '#4c5864'); r(-25, -66, 50, 66, '#4c5864'); ball(0, -65, 20, '#8c5830'); r(-20, -65, 40, 65, '#8c5830');
    for (const x of [-11, -1, 9]) r(x, -82, 2, 82, '#5c3818'); for (const y of [-62, -14]) r(-20, y, 40, 4, '#30343c'); ball(15, -34, 3, '#f2c230');
    r(-13, -56, 25, 34, '#f4ecd0'); r(-2, -57, 4, 4, '#30343c'); for (let y = -49; y < -25; y += 4) r(-10, y, 19 - (y % 3) * -3, 1, '#706850');
  },
  swierszcz(c, r, ball, hit, v, pose) { // świerszcz w muszce kelnera, z tackiem na czułkach
    const k = Math.round(pose.front[0] * 9), leg = (x, a) => { c.strokeStyle = '#6c7c20'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, -18); c.lineTo(x - 15 - a, -44); c.lineTo(x - 21 - a, -2); c.stroke(); };
    leg(-8, k); leg(0, -k); r(12 + k / 2, -16, 4, 16, '#6c7c20'); r(20 - k / 2, -16, 4, 16, '#6c7c20');
    c.fillStyle = '#8ca030'; c.beginPath(); c.ellipse(-4, -24, 31, 11, -0.1, 0, 7); c.fill(); c.fillStyle = '#b4cc50'; c.beginPath(); c.ellipse(-8, -29, 24, 5, -0.1, 0, 7); c.fill(); for (let x = -26; x < 12; x += 8) r(x, -24, 2, 9, '#6c7c20');
    ball(25, -35, 13, '#9cb438'); r(22, -42, 9, 9, '#fff'); r(27, -40, 4, 6, '#111'); r(20, -45, 13, 3, '#4c5814'); r(24, -28, hit ? 13 : 9, hit ? 7 : 3, '#3c1810');
    r(13, -24, 7, 7, '#111'); r(21, -24, 7, 7, '#111'); r(19, -22, 3, 3, '#d02030');
    c.strokeStyle = '#4c5814'; c.lineWidth = 2; for (const a of [0, 8]) { c.beginPath(); c.moveTo(25 + a / 2, -46); c.lineTo(34 + a, -66); c.stroke(); } r(24, -70, 28, 3, '#c8ccd4'); r(32, -75, 10, 5, '#a86c38');
  },
  granatnik(c, r, ball, hit, v, pose) {
    const k = Math.round(pose.front[0] * 8);
    r(-9 + k, -7, 8, 7, '#2c2420'); r(3 - k, -7, 8, 7, '#2c2420');
    r(-11, -52, 23, 46, '#5c6c34'); r(-11, -52, 5, 46, '#44502a'); r(7, -50, 3, 42, '#84984c');
    r(-13, -56, 27, 6, '#3c4624'); r(-13, -10, 27, 4, '#3c4624');
    r(-11, -24, 23, 6, '#d83048'); r(-2, -52, 6, 46, '#d83048'); // wstążka prezentowa
    ball(-7, -59, 6, '#f05068'); ball(9, -59, 6, '#f05068'); ball(1, -58, 4, '#a81c30');
    r(-6, -44, 7, 7, '#fff'); r(5, -44, 7, 7, '#fff'); r(-2, -42, 3, 4, '#111'); r(9, -42, 3, 4, '#111');
    r(-7, -47, 8, 2, '#1c2010'); r(5, -46, 8, 2, '#1c2010'); r(0, -33, 9, 3, '#1c2010');
  },
};
function drawMonster(c, f, name, pose) {
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const ball = (x, y, rad, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill(); };
  c.translate(FX, FY - 1); c.rotate(pose.lean * 0.6);
  MONSTERS[f.kind](c, r, ball, name === 'foe1', f.variant, pose);
  const ox = f.kind === 'rys' ? 24 : 0, top = ox ? -62 : f.kind === 'babel' ? -42 : f.kind === 'granatnik' ? -52 : f.kind === 'swierszcz' ? -46 : KINDS[f.kind].boss ? -104 : -82;
  if (pose.blobs) for (const [x, y, rad] of [[-12, 0, 8], [0, -3, 9], [12, 2, 8], [-5, 14, 7], [9, 16, 8], [1, 30, 6]]) { ball(x + ox, top + y + 1, rad, '#c4d4e0'); ball(x + ox - 1, top + y - 1, rad - 1, '#fff'); }
}

const suitShown = () => g.hot > 120 || g.hot % 12 > 5; // pod koniec mruga
const spriteCache = new Map();
function sprite(f) {
  const lull = f.state === 'foamed' && !!g?.player.variant, [name, full] = poseOf(f), pose = lull ? { ...full, blobs: false } : full, white = f.flash > 3 || (f.kind === 'granatnik' && f.state === 'attack' && f.t % 15 < 5), suit = f.kind === 'hero' && suitShown(), key = (f.bare ? 'bez' : '') + f.kind + f.variant + name + white + suit + lull;
  if (!spriteCache.has(key)) {
    const cv = canvas(SW, SH);
    const c = cv.getContext('2d', { willReadFrequently: true });
    if (MONSTERS[f.kind]) drawMonster(c, f, name, pose);
    else drawBody(c, { ...LOOKS[f.kind], ...VARIANTS[f.kind]?.[f.variant], ...(suit && SUIT), bare: f.bare }, pose);
    spriteCache.set(key, harden(cv, white));
  }
  return spriteCache.get(key);
}

const textCache = new Map();
function text(c, s, x, y, col = '#fff', size = 10, align = 'left') {
  s = tr(s);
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

const LEVEL = levelLength(STAGES[0]);
function sign(c, s, x, y, bg, col, size = 9) {
  s = tr(s);
  const w = s.length * size * 0.86 + 10;
  c.fillStyle = '#111'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, size + 11);
  c.fillStyle = bg; c.fillRect(x - w / 2, y, w, size + 9);
  text(c, s, x, y + 1, col, size, 'center');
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
  block(0, 340, '#8d8579', '#5f7f6c'); door(150);
  sign(c, 'URZĄD DO SPRAW URZĘDÓW', 170, G - 72, '#a01828', '#fff', 9);
  text(c, 'PRZERWA 8-16', 215, G - 34, '#fff', 9);
  // szklane Biuro Dyrektyw
  r(420, 0, 420, G, '#28407c');
  for (let y = 4; y < G - 34; y += 22) for (let x = 424; x < 836; x += 26) { r(x, y, 23, 19, (x * 3 + y) % 5 ? '#4c74b4' : '#7ca4d4'); r(x + 2, y + 2, 5, 12, '#90b8e0'); }
  r(556, 28, 104, 88, '#1c3490'); stars(607, 71, 34, 5);
  r(420, G - 34, 420, 34, '#1c2848'); door(620);
  sign(c, 'BIURO DYREKTYW', 520, G - 28, '#1c3490', '#ffd830', 10);
  text(c, 'NORMA BANANA: 14 CM', 740, G - 30, '#ffd830', 8, 'center');
  // garaże na limuzyny
  for (let i = 0; i < 6; i++) { const x = 850 + i * 62; r(x, G - 64, 62, 64, '#6a6462'); r(x + 5, G - 54, 52, 54, '#34343c'); for (let y = G - 50; y < G; y += 6) r(x + 5, y, 52, 1, '#00000070'); r(x + 28, G - 26, 7, 3, '#c8c4bc'); r(x, G - 68, 62, 4, '#3c3838'); }
  sign(c, 'TYLKO LIMUZYNY SŁUŻBOWE', 1035, G - 88, '#f0ece0', '#ffd840', 9);
  block(1290, 380, '#7f8488', '#4c6488'); door(1450);
  sign(c, 'MINISTERSTWO ZAKAZÓW', 1467, G - 72, '#2c2c34', '#fff', 10);
  text(c, 'ZAKAZ ZAKAZYWANIA', 1510, G - 34, '#ff8070', 9);
  // gmach obrad: kolumny, schody, fryz
  r(1740, 24, 520, G - 24, '#b8ac94'); r(1730, 14, 540, 12, '#d8ccb0'); r(1740, 26, 520, 22, '#c8bca0'); r(1740, 48, 520, 3, '#786c5c');
  sign(c, 'IZBA WIECZNYCH OBRAD', 2100, 28, '#5e1c34', '#f2c230', 10);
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
