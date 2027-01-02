// node test.js [numery etapów od 0]: bez numerów boty grają we wszystkie; etapy można puszczać równolegle
const assert = require('node:assert');
const fs = require('node:fs');
// Pliki gry to zwykłe skrypty przeglądarki ze wspólnym zakresem, więc sklejam je tak samo.
const src = ['logic.js', 'ride.js', 'plat.js', 'zamek.js', 'kontra.js', 'maze.js', 'arcade.js', 'czolgi.js', 'kaczki.js', 'ring.js', 'lemingi.js', 'boty/czolgi.js', 'boty/kaczki.js', 'boty/ring.js', 'boty/lemingi.js'].map(f => fs.readFileSync(`${__dirname}/${f}`, 'utf8')).join('\n'); // boty/: bot i testy małej gry, we wspólnym zakresie z grą
const NONE = { x: 0, y: 0, hit: false, laser: false, jump: false, foam: false };
const run = (g, n, inp = NONE) => { while (n--) update(g, inp); };
const { MINI_TESTY, czolgiBot, kaczkiBot, ringBot, lemingiBot, newGame, addFoe, hitFoe, guards, update, fighter, LASER_COST, STAGES, ENDLESS, CAMPAIGN, parseRoute, routeOf, clearLevel, LEVELS, FLOORS, buildFloor, WALLS, OFFICES, RIDE_BOSS, KINDS, GAMES, queueBlocked, hitBrick, addBox, mazeGuide, COMBO_WAVE, hitRideBoss, addThing, starsFor, ROWS, TILE, W, CRITTERS, tileAt, isSolid, stepPlat, H, nextGate, damage, CASTLE, MOCE, roomOf, roomAt, enterRoom, loadCastle, snapshot, doorOpen, useDoor, able, WALKERS, brain, hurtHero, hurtArcade } = new Function('assert', 'NONE', 'run', `${src}; return { MINI_TESTY: [czolgiTesty, kaczkiTesty, ringTesty, lemingiTesty], czolgiBot, kaczkiBot, ringBot, lemingiBot, newGame, addFoe, hitFoe, guards, update, fighter, LASER_COST, STAGES, ENDLESS, CAMPAIGN, parseRoute, routeOf, clearLevel, LEVELS, FLOORS, buildFloor, WALLS, OFFICES, RIDE_BOSS, KINDS, GAMES, queueBlocked, hitBrick, addBox, mazeGuide, COMBO_WAVE, hitRideBoss, addThing, starsFor, ROWS, TILE, W, CRITTERS, tileAt, isSolid, stepPlat, H, nextGate, damage, CASTLE, MOCE, roomOf, roomAt, enterRoom, loadCastle, snapshot, doorOpen, useDoor, able, WALKERS, brain, hurtHero, hurtArcade };`)(assert, NONE, run);
for (const t of MINI_TESTY) t();
const arena = (...foes) => { const g = newGame(); g.locked = true; g.foes = foes; return g; };

// Język: polski tylko dla polskiej przeglądarki, a każdy napis w grze ma tłumaczenie.
{
  const read = f => fs.readFileSync(`${__dirname}/${f}`, 'utf8');
  const lang = language => new Function('navigator', `${read('lang.js')}; return { LANG, EN, tr };`)({ language });
  for (const [l, want] of [['pl', 'pl'], ['pl-PL', 'pl'], ['en-US', 'en'], ['de', 'en'], [undefined, 'en']]) assert.equal(lang(l).LANG, want);
  assert.equal(lang('pl').tr('PAUZA'), 'PAUZA');
  const { EN } = lang('en'), same = ['BRAUN', 'KORWIN', 'JANUSZ KORWIN-MIKKE', 'SKALIK', 'FRITZ', 'ZZZ', 'FIGHTER', 'LASER', 'ESC - MENU', 'ETS', 'ZUS', 'PIT', 'CIT', 'VAT', 'PCC', 'NFZ', 'CO2', 'ESG', 'SUP', 'JPK', 'BDO', 'WHT', 'WAS?', 'QUOI?', 'CHE?', 'LP', ...LEVELS, 'KSEF', 'SAFE'];
  const used = ['logic.js', 'ride.js', 'plat.js', 'zamek.js', 'kontra.js', 'maze.js', 'arcade.js', 'czolgi.js', 'kaczki.js', 'ring.js', 'lemingi.js', 'views.js', 'sprites.js', 'scenes.js', 'game.js'].flatMap(f => read(f).match(/'[^'\n]*'/g) || []).map(s => s.slice(1, -1)).filter(s => /\p{Lu}{2,}/u.test(s) && !/\p{Ll}{3}/u.test(s) && !/#|^[RNX ]+$/.test(s)); // bez kafli
  assert.deepEqual([...new Set(used)].filter(s => !(s in EN) && !same.includes(s)), []);
  assert.deepEqual(Object.keys(EN).filter(s => !used.includes(s)), [], 'zbędne tłumaczenia');
}
// Router: adres wybiera grę, śmieci prowadzą do menu, zablokowany etap cofa do dostępnego.
const none = GAMES.map(() => 0), all = GAMES.map(() => 99);
assert.equal(parseRoute('', none), null);
assert.equal(parseRoute('#/nie-ma', all), null);
assert.deepEqual(parseRoute('#/platformer/3', all), { game: 1, stage: 7, level: 2 });
assert.deepEqual(parseRoute('#/campaign/3', all), { game: 0, stage: 2, level: 2 });
for (const [n, want] of [['6', 1], ['0', 0], ['-4', 1], ['abc', 1], ['', 1]]) for (const path of ['campaign', '3d']) assert.equal(parseRoute(`#/${path}/${n}`, GAMES.map(() => 1)).level, want, path + n);
for (const [i, o] of GAMES.entries()) for (let l = 0; l < Math.max(1, o.levels.length); l++) assert.deepEqual(parseRoute(routeOf(i, l), all), { game: i, stage: o.stage ?? CAMPAIGN[l], level: l });
assert.deepEqual([LEVELS, FLOORS, WALLS, OFFICES, RIDE_BOSS.poscig, RIDE_BOSS.lot].map(a => a.length), [1, 2, 3, 4, 6, 7].map(i => GAMES[i].levels.length), 'każda nazwa ma poziom');
assert(WALLS.every(w => w.rows.every(r => !r || r.length === 10)) && FLOORS.every(f => buildFloor(f).every(r => r.length === buildFloor(f)[0].length)));
// Krucha płytka spada pod nogami i wraca, taśma wiezie.
{ const g = newGame(7), pl = g.plat; pl.things = []; for (let x = 0; x < 6; x++) pl.tiles[9][x] = pl.tiles[10][x] = ' '; pl.tiles[9][1] = 'c'; run(g, 30); assert.equal(pl.tiles[9][1], ' '); g.player.x = 2000; run(g, 245); assert.equal(pl.tiles[9][1], 'c'); }
{ const g = newGame(7); g.plat.things = []; g.plat.tiles[9].fill('>'); run(g, 20); assert(g.player.x > 55); }
// RODO nie pęka i nie blokuje końca, granat zabiera sąsiada.
{ const g = newGame(9), b = (kind, x) => ({ kind, x, y: 80, w: 44, h: 13, hp: 1, flash: 0 }); g.bricks.bricks = [b('r', 300), b('x', 100), b('p', 146)]; hitBrick(g, g.bricks.bricks[0]); hitBrick(g, g.bricks.bricks[1]); run(g, 1); assert(g.cleared && g.bricks.bricks.length === 1); }
// Segregator nie zamyka przejścia: wolne jest tylko jedno pole w ścianie i róg planszy.
{ const g = newGame(10), q = g.queue; q.walls = Array.from({ length: 9 }, (_, y) => ({ x: 12, y })); for (let i = 0; i < 60; i++) addBox(g); assert(q.boxes.length > 30 && !q.boxes.some(b => b.y === 9 && b.x === 12)); }
// Ochroniarz rozrywa kolejkę.
{ const g = newGame(10, [], 0, 2, 3), q = g.queue; q.body = [8, 7, 6, 5, 4].map(x => ({ x, y: 5 })); q.wait = 99; q.guards = [{ x: 5, y: 5, x0: 0, x1: 20, d: 1 }]; g.t = 25; run(g, 1); assert.equal(q.body.length, 2); }
// Po szefie jest następny poziom, a po ostatnim wygrana.
{ const g = newGame(10, [], 0, 0, 2); clearLevel(g); run(g, 71); assert(g.level === 1 && g.state === 'play' && g.queue.need === 16); clearLevel(g); run(g, 71); assert.equal(g.state, 'win'); }
// Laser przebija cały rząd z przodu, kosztuje energię, nie rusza tych z tyłu ani z innego rzędu.
{
  const a = fighter('robespierre', 200, 222), b = fighter('robespierre', 400, 222), back = fighter('robespierre', 20, 222), off = fighter('robespierre', 300, 260);
  const g = arena(a, b, back, off);
  update(g, { ...NONE, laser: true });
  assert(g.energy < 100 - LASER_COST + 1);
  run(g, 12);
  assert(a.hp < a.maxHp && b.hp < b.maxHp);
  assert(back.hp === back.maxHp && off.hp === off.maxHp);
}
// Bez energii laser nie odpala.
{ const g = arena(fighter('robespierre', 400, 222)); g.energy = 5; update(g, { ...NONE, laser: true }); assert.notEqual(g.player.state, 'laser'); }
// Trzy ciosy gaśnicą kładą eurokratę.
{
  const f = fighter('eurokrata', 110, 222), g = arena(f, fighter('eurokrata', 460, 190));
  for (let i = 0; i < 60; i++) update(g, { ...NONE, hit: i % 6 === 0 });
  assert(f.hp <= 0);
}
// Skok: unik nad ciosem, powrót na ziemię, cios z powietrza przewraca raz.
{
  const f = fighter('eurokrata', 100, 222), g = arena(f);
  f.state = 'attack'; f.face = -1;
  update(g, { ...NONE, jump: true });
  run(g, 25);
  assert.equal(g.player.hp, 100);
  run(g, 30);
  assert(g.player.z === 0 && g.player.state === 'idle');
}
{
  const f = fighter('robespierre', 120, 222), g = arena(f);
  update(g, { ...NONE, jump: true, x: 1 });
  run(g, 8);
  update(g, { ...NONE, hit: true });
  run(g, 25);
  assert.equal(f.hp, f.maxHp - 14);
}
// Piana: oślepia grupę i przerywa cios, nie zabija, nie działa za plecami, kończy się i odnawia.
{
  const a = fighter('eurokrata', 130, 222), b = fighter('komisarz', 170, 226), back = fighter('robespierre', 20, 222), g = arena(a, b, back);
  a.state = 'attack'; a.face = -1; a.hp = 2; back.cd = 999;
  run(g, 15, { ...NONE, foam: true });
  assert(a.state === 'foamed' && b.state === 'foamed' && a.x > 130);
  assert(a.hp === 1 && back.hp === back.maxHp);
  g.foes = [fighter('eurokrata', 460, 190)];
  run(g, 90, { ...NONE, foam: true });
  assert(g.foam < 5 && g.player.state !== 'foam');
  run(g, 60);
  assert(g.foam > 5);
  run(g, 60);
  assert.notEqual(a.state, 'attack');
}
{ const f = fighter('eurokrata', 130, 222), g = arena(f); run(g, 15, { ...NONE, foam: true }); run(g, 90); assert.notEqual(f.state, 'foamed'); }
// Trudność: ta sama akcja boli bardziej i słabiej bije na trudnym, normalny to dotychczasowa gra.
{
  const taken = [], dealt = [];
  for (const diff of [0, 1, 2]) {
    const g = newGame(0, [], 0, 0, 1, diff), f = fighter('eurokrata', 110, 222); f.cd = 999; g.locked = true; g.foes = [f];
    run(g, 1, { ...NONE, hit: true }); run(g, 12); dealt.push(f.maxHp - f.hp);
    const a = newGame(9, [], 0, 0, 1, diff); hurtArcade(a, 20); taken.push(a.player.maxHp - a.player.hp);
  }
  assert(taken[0] < taken[1] && taken[1] < taken[2] && taken[1] === 20, 'obrażenia gracza ' + taken);
  assert(dealt[0] > dealt[1] && dealt[1] > dealt[2] && dealt[2] > 0, 'obrażenia wroga ' + dealt);
}
// Lot: reset w Davos przerywają trafienia podczas odliczania, bez nich szef się leczy.
for (const [hit, heals] of [[0, true], [20, false]]) {
  const g = newGame(4, [], 0, 6, 7); g.player.safe = 1e9; g.ride.objs = [];
  g.ride.boss = { ...RIDE_BOSS.lot[6], maxHp: 340, hp: 200, x: 380, y: 190, t: 239, flash: 0 };
  run(g, 20); g.ride.boss.hp -= hit; const before = g.ride.boss.hp; run(g, 170); assert.equal(g.ride.boss.hp > before, heals);
}
// Partner w Kontrze: daleko przed graczem wraca, zamiast stać i strzelać w szefa; blisko strzela.
for (const [away, x] of [[200, -1], [20, 0]]) {
  const g = newGame(23), k = g.kontra, h = k.duo[1]; k.pick = null; Object.assign(h, { ground: true, face: 1 });
  k.foes = [{ type: 'p', x: h.x + 60, y: h.y, w: 30, h: 60, hp: 50 }]; k.shots = [];
  const inp = brain(g, h, h.x - away, 110); assert.deepEqual([inp.x, inp.hitHeld], [x, !x]);
}
// Ugaszony śmietnik leczy raz.
{
  const g = arena(fighter('eurokrata', 460, 260)); g.foes[0].cd = 999; g.player.hp = 50;
  g.bins = [{ x: 140, y: 222, fire: 6 }];
  run(g, 95, { ...NONE, foam: true });
  assert(g.bins[0].fire === 0 && g.player.hp === 70);
}
// Poseł obrotowy: trafiony zmienia barwy i przechodzi na drugą stronę.
{
  const f = fighter('posel', 120, 222), g = arena(f);
  update(g, { ...NONE, hit: true });
  run(g, 12);
  assert(f.variant === 1 && f.side === -1);
  g.player.safe = 999;
  run(g, 120);
  assert(f.x < g.player.x);
}
// Komisja śledcza: trójka uderza w jednej chwili, z obu stron; sam ocalały też atakuje.
{
  const team = [fighter('sledczy', 300, 222), fighter('sledczy', 40, 200), fighter('sledczy', 330, 240)], g = arena(...team);
  g.player.x = 200;
  let i = 0;
  while (i++ < 600 && !team.some(f => f.state === 'attack')) update(g, NONE);
  update(g, NONE);
  assert(team.every(f => f.state === 'attack'));
  assert(team.some(f => f.x < 200) && team.some(f => f.x > 200));
  run(g, 40);
  assert.equal(g.player.hp, 85);
  g.foes = [team[0]];
  run(g, 400);
  assert(g.player.hp < 85);
}
// KSeF: znika, jest wtedy nietykalny i wraca za plecami.
{
  const f = fighter('ksef', 300, 222), g = arena(f);
  g.player.x = 200; f.warp = 1;
  run(g, 2);
  assert.equal(f.state, 'ghost');
  f.x = 240; update(g, { ...NONE, hit: true }); run(g, 15);
  assert.equal(f.hp, f.maxHp);
  run(g, 35);
  assert(f.state !== 'ghost' && f.x < g.player.x);
}
// Polski Ład: każde trafienie to poprawka.
{ const f = fighter('lad', 120, 222), g = arena(f); update(g, { ...NONE, hit: true }); run(g, 12); assert.equal(f.variant, 1); }
// Ryś w owczej skórze: zdradza się skokiem albo po ciosie; przed skokiem można uskoczyć.
for (const jump of [false, true]) {
  const f = fighter('rys', 175, 222), g = arena(f);
  f.state = 'attack'; f.face = -1;
  run(g, 15); assert.equal(f.variant, 0);
  update(g, { ...NONE, jump }); run(g, 24);
  assert.equal(f.variant, 1); assert.equal(g.player.hp, jump ? 100 : 90);
}
{ const f = fighter('rys', 120, 222), g = arena(f); update(g, { ...NONE, hit: true }); run(g, 12); assert.equal(f.variant, 1); }
// Wieża Babel: miesza sterowanie, piana ją ucisza; zburzone piętro nie wraca.
{
  const f = Object.assign(fighter('babel', 300, 222), { variant: 5 }), g = arena(f); g.player.safe = 9999; f.cd = 9999;
  f.clock = 159; run(g, 1); assert(g.mix > 0);
  const x = g.player.x; run(g, 5, { ...NONE, x: 1 }); assert(g.player.x < x);
  f.x = g.player.x + 100; g.player.face = 1; run(g, 14, { ...NONE, foam: true }); assert.equal(g.mix, 0);
  f.hp = 230; run(g, 400); assert(f.variant === 4 && f.hp <= 240);
}
// Zwykły wróg występuje najwyżej w dwóch etapach kampanii, a co dwa poziomy platformówki obsada jest inna.
{
  const seen = {}; for (const i of CAMPAIGN) for (const k of new Set((STAGES[i].waves || []).flatMap(w => w.foes))) (seen[k] ??= []).push(i);
  for (const k in seen) assert(KINDS[k].boss || seen[k].length <= 2, k + ' w etapach ' + seen[k]);
  const cast = l => new Set(newGame(7, [], 0, l).plat.things.map(o => o.kind).filter(k => KINDS[k] && !KINDS[k].boss && k !== 'ksef'));
  LEVELS.forEach((_, l) => LEVELS.forEach((_, m) => { if (l >> 1 !== m >> 1) for (const k of cast(l)) assert(!cast(m).has(k), `${k}: poziomy ${l + 1} i ${m + 1}`); }));
}
{ const quips = fs.readFileSync(`${__dirname}/game.js`, 'utf8').split('const QUIPS = {')[1].split('\n};')[0]; for (const k in KINDS) assert(quips.includes(`\n  ${k}: [`), 'brak kwestii: ' + k); }
// Głos: każda fraza ma plik, każdy etap z zapowiedzią istnieje.
{ const code = fs.readFileSync(`${__dirname}/game.js`, 'utf8'), part = n => new Function('return {' + code.split(`const ${n} = {`)[1].split('\n};')[0] + '}')(), names = new Set([...STAGES.map(s => s.name), ...GAMES.flatMap(o => o.levels)]);
  const v = part('VOICES'); for (const k of [...Object.keys(part('SPEAKER')), ...Object.values(part('TALKS')).flat(2)]) assert(k in v, 'nie ma frazy: ' + k);
  for (const k in v) assert(fs.existsSync(`${__dirname}/glos/${k}.mp3`), 'brak nagrania: ' + k);
  for (const [k, list] of Object.entries(part('INTRO'))) { assert(k in part('VOICES')); for (const n of list) assert(names.has(n), 'nie ma etapu: ' + n); } }
// Kontra odbija cios tylko w oknie tuż przed trafieniem.
for (const late of [false, true]) { const f = Object.assign(fighter('eurokrata', 110, 222), { face: -1, state: 'attack', t: KINDS.eurokrata.windup - (late ? 1 : 5) }), g = arena(f); const hp = f.hp; update(g, { ...NONE, hit: !late }); run(g, 5); assert.equal(f.hp < hp, !late); assert.equal(g.player.hp < 100, late); }
// Muszka Korwina trafia dwa razy (tam i z powrotem), nie karmi ETS i wraca; zwykły etap dalej ma laser.
{ const f = Object.assign(fighter('ets', 200, 222), { cd: 9999 }), g = newGame(18); assert.equal(g.player.variant, 1); g.locked = true; g.foes = [f]; g.player.x = 100; g.player.safe = 9999; let hits = 0; update(g, { ...NONE, laser: true }); for (let i = 0; i < 110; i++) { const hp = f.hp; update(g, NONE); if (f.hp < hp) hits++; assert(f.hp <= hp); f.x = 200; } assert.equal(hits, 2); assert(!g.bow); assert.equal(newGame(0).player.variant, 0); }
// Dekret: złamany boli, dotrzymany uderza w Robespierre'a; w czasie zapowiedzi jeszcze nie obowiązuje.
for (const when of ['zapowiedź', 'złamany', 'dotrzymany']) {
  const f = Object.assign(fighter('robespierre', 400, 222), { cd: 9999, clock: 119 }), g = arena(f); update(g, NONE); assert.equal(g.decree.ban, 'jump');
  if (when === 'złamany') run(g, 80); if (when !== 'dotrzymany') update(g, { ...NONE, jump: true });
  if (when === 'dotrzymany') run(g, 300);
  assert.equal(g.player.hp < 100, when === 'złamany'); assert.equal(f.hp < f.maxHp, when === 'dotrzymany'); assert.equal(!!g.decree, when === 'zapowiedź');
}
// Rozbiory zwężają arenę najwyżej trzy razy, obrażenia oddają ziemię, a porażka carycy oddaje całą.
{
  const f = Object.assign(fighter('katarzyna', 300, 222), { cd: 9999 }), g = arena(f); g.player.safe = 1e9; run(g, 1600); assert.equal(f.parts, 3); assert.equal(g.margin, 126); f.cd = 9999;
  f.hp -= 45; run(g, 1); assert.equal(f.parts, 2); run(g, 60); assert.equal(g.margin, 84); g.foes = [Object.assign(fighter('eurokrata', 300, 222), { cd: 9999 })]; run(g, 100); assert.equal(g.margin, 0);
}
// Wolter: ironia tłumi ciosy, dopóki nie wróci do niego odbity pamflet.
{
  const f = Object.assign(fighter('wolter', 300, 222), { cd: 9999 }), g = arena(f), p = g.player; p.x = 100; damage(g, f, 20, 1); assert.equal(f.hp, f.maxHp - 3);
  g.shots.push({ x: 160, y: 222, vx: -2.9, paper: true }); update(g, { ...NONE, hit: true }); run(g, 45); assert.equal(p.hp, 100); assert(f.open > 0 && f.hp === f.maxHp - 27);
}
// Kołłontaj: po QUOTA obrażeń z jednej strony liczą się tylko ciosy z drugiej; pełnomocnik wyrównuje paski w dół.
{
  const f = Object.assign(fighter('kollontaj', 300, 222), { cd: 9999 }), g = arena(f); damage(g, f, 40, 1); const hp = f.hp; assert.equal(hp, f.maxHp - 40);
  damage(g, f, 20, 1); assert.equal(f.hp, hp - 3); damage(g, f, 20, -1); assert.equal(f.hp, hp - 23); damage(g, f, 20, 1); assert.equal(f.hp, hp - 43);
  const u = Object.assign(fighter('parytet', 110, 222), { face: -1, state: 'attack', t: KINDS.parytet.windup - 1 }), h = arena(u); h.energy = 90; h.foam = 30; run(h, 2); assert(h.energy < 32 && h.player.hp < 100);
}
// Dzierżyński: w mroku odporny, laser odsłania, po czasie znika.
{
  const f = Object.assign(fighter('dzierzynski', 300, 222), { cd: 9999 }), g = arena(f); g.player.safe = 1e9; damage(g, f, 20, 1); assert.equal(f.hp, f.maxHp - 3);
  update(g, { ...NONE, laser: true }); run(g, 14); assert.equal(f.variant, 1); assert(f.hp < f.maxHp - 30); run(g, 420); assert.equal(f.variant, 0);
}
// Toczący się śmietnik przewraca wroga, płonący stoi.
for (const fire of [0, 3]) { const f = Object.assign(fighter('eurokrata', 300, 222), { cd: 9999, face: -1 }), g = arena(f); g.player.x = 100; g.player.safe = 9999; g.bins = [{ x: 140, y: 222, fire }]; update(g, { ...NONE, hit: true }); run(g, 60); assert.equal(f.hp < f.maxHp, !fire); }
// Uderzenie z góry powala wroga obok, a nie tylko pod nogami.
{ const g = newGame(7, [], 0, 0), pl = g.plat; run(g, 30); const o = pl.things.find(o => o.hp > 0 && o.h > 30 && !o.boss); pl.things = [o]; Object.assign(o, { x: g.player.x + 45, y: g.player.y }); update(g, { ...NONE, jump: true, jumpHeld: true }); run(g, 12); Object.assign(o, { x: g.player.x + 45 }); for (let i = 0; i < 40; i++) update(g, { ...NONE, y: 1 }); assert(!pl.things.some(t => t.hp > 0)); }
{ const g = newGame(7, [], 0, 0), pl = g.plat; run(g, 30); const o = pl.things.find(o => o.hp > 0 && o.h > 30 && !o.boss), p = g.player; pl.things = [0, 40].map(d => ({ ...o, x: p.x + d, y: p.y })); Object.assign(p, { y: p.y - 90, vy: 1, ground: false, coyote: 0 }); for (let i = 0; i < 12; i++) update(g, { ...NONE, y: 1 }); assert(!pl.things.some(t => t.hp > 0), 'spadnięcie na głowę też robi falę'); assert.equal(p.hp, 100); }
// Federalista zasłania się z przodu, z tyłu nie; lobbysta leczy kolegów.
for (const face of [-1, 1]) { const f = Object.assign(fighter('federalista', 115, 222), { face, cd: 999 }), g = arena(f); f.state = 'hurt'; f.vx = 0; update(g, { ...NONE, hit: true }); run(g, 12); assert.equal(f.hp > 38, face === -1); }
{ const a = fighter('lobbysta', 400, 222), b = Object.assign(fighter('swierszcz', 440, 190), { hp: 5 }), g = arena(a, b); g.player.safe = 9999; run(g, 160); assert(b.hp > 5); }
// Duet: pokonanie jednego zamienia drugiego w Kołłątaja, także gdy padają naraz.
for (const both of [false, true]) {
  const a = fighter('geremek', 115, 222), b = fighter('zycinski', both ? 118 : 400, 222), g = arena(a, b); g.player.safe = 9999;
  a.hp = 1; if (both) b.hp = 1; a.cd = b.cd = 9999;
  update(g, { ...NONE, hit: true }); run(g, 12);
  const k = g.foes.filter(f => f.hp > 0); assert(k.length === 1 && k[0].kind === 'kollataj' && k[0].hp > 200);
}
// Sanitaryzm: okrąg dystansu rani tylko bliskich, lockdown zwęża arenę.
for (const x of [150, 300]) { const f = Object.assign(fighter('sanitaryzm', x, 222), { clock: 165, cd: 9999 }), g = arena(f); run(g, 70); assert.equal(g.player.hp < 100, x === 150); f.clock = 89; run(g, 60); assert(g.margin > 40); }
// Wielki Reset: bez przerwania szef się leczy i cofa gracza, mocne lanie przerywa odliczanie.
for (const stop of [false, true]) { const f = Object.assign(fighter('reset', 330, 222), { clock: 199, cd: 9999, hp: 150 }), g = arena(f); g.player.x = 200; g.player.safe = 9999; run(g, 20); if (stop) f.hp -= 30; run(g, 145); assert.equal(f.hp > 180, !stop); assert.equal(g.player.x < 120, !stop); }
// Gwiazda śmierci: pancerz puszcza przy otwartym szybie, superlaser rani na swojej wysokości, da się uciec.
for (const dodge of [false, true]) {
  const g = newGame(4, [], 0, 4); g.ride.t = 5000; g.player.safe = 999; run(g, 62); const b = g.ride.boss;
  hitRideBoss(g, 10); assert(b.maxHp - b.hp < 4);
  while (!b.warn) { g.ride.objs = []; g.player.safe = 2; update(g, NONE); }
  g.player.safe = 0; g.player.hp = 100;
  for (let i = 0; i < 90; i++) { g.ride.objs = []; update(g, { ...NONE, y: dodge && i > 62 ? -1 : 0 }); }
  assert.equal(g.player.hp, dodge ? 100 : 80);
  const hp = b.hp; hitRideBoss(g, 10); assert.equal(b.hp, hp - 10);
}
// Sodoma: ogień dogania stojącego, oglądanie się unieruchamia, krótki krok w tył nie.
{ const g = newGame(7, [], 0, 10); g.plat.things = []; run(g, 300); assert(g.player.hp < 100 && g.plat.fire < g.player.x); }
{ const g = newGame(7, [], 0, 10); g.player.x = 200; run(g, 10, { ...NONE, x: -1 }); run(g, 1); assert.equal(g.plat.salt, 0); run(g, 16, { ...NONE, x: -1 }); assert(g.plat.salt > 0); const x = g.player.x; run(g, 20, { ...NONE, x: 1 }); assert.equal(g.player.x, x); }
// Luter: przybija drzwi z tezami, które go leczą; bez niego padają same.
{
  const f = fighter('luter', 400, 222), g = arena(f); g.player.safe = 9999; f.hp = 100;
  run(g, 95); const door = g.foes.find(o => o.kind === 'drzwi'); assert(door);
  const hp = f.hp; run(g, 60); assert(f.hp > hp + 2);
  door.hp = 0; door.t = 0; const now = f.hp; run(g, 60); assert.equal(f.hp, now);
  run(g, 420); assert(g.foes.some(o => o.kind === 'drzwi' && o.hp > 0)); f.hp = 0; f.state = 'down'; run(g, 90); assert(!g.foes.some(o => o.kind === 'drzwi'));
}
// Granatnik: wybuch rani gracza i wrogów obok, skok ratuje, piana przerywa odliczanie.
for (const save of ['nic', 'skok', 'piana']) {
  const f = fighter('granatnik', 100, 222), o = fighter('robespierre', 140, 230), g = arena(f, o);
  f.state = 'attack'; o.cd = 9999;
  run(g, 55);
  if (save === 'skok') update(g, { ...NONE, jump: true });
  run(g, 30, { ...NONE, foam: save === 'piana' });
  assert.equal(g.player.hp, save === 'nic' ? 78 : 100, save);
  assert.equal(g.foes.includes(f), save === 'piana');
  assert.equal(o.hp < o.maxHp - 10, save !== 'piana');
}
// Bierny gracz przegrywa, prosty bot przechodzi całą grę.
{
  const g = newGame();
  for (let i = 0; i < 20000 && g.state === 'play'; i++) update(g, { ...NONE, x: g.locked ? 0 : 1 });
  assert.equal(g.state, 'over');
}
// Zamknięty ZUS przyjmuje ćwierć obrażeń i zwęża arenę; fala Fiskusa rani, chyba że skoczysz.
{
  const f = fighter('zus', 120, 222), g = arena(f);
  f.cd = 999; update(g, { ...NONE, hit: true }); run(g, 12);
  assert.equal(f.hp, f.maxHp - 9 / 4);
  run(g, 120); assert(g.margin > 90);
}
for (const jump of [false, true]) {
  const g = arena(fighter('eurokrata', 460, 190)); g.foes[0].cd = 999;
  g.player.x = 200; g.shots = [{ x: 265, y: 222, vx: -3.4 }];
  run(g, 4); update(g, { ...NONE, jump }); run(g, 26);
  assert.equal(g.player.hp, jump ? 100 : 88);
}
// ETS: laser go leczy, gaśnica rani. ZUS przy trafieniu pobiera energię.
{
  const f = fighter('ets', 120, 222), g = arena(f); f.hp = 30; f.cd = 999;
  update(g, { ...NONE, laser: true }); run(g, 12); assert.equal(f.hp, 50);
  run(g, 25); f.x = 110; update(g, { ...NONE, hit: true }); run(g, 9); assert(f.hp < 50);
}
{ const f = fighter('zus', 130, 222), g = arena(f); f.face = -1; f.state = 'attack'; run(g, 40); assert(g.player.hp < 100 && g.energy < 80); }
// Pomnik Lenina: ciosy prawie nic nie robią, dopóki piana go nie skruszy; potem znów kamienieje.
{
  const f = fighter('lenin', 125, 222), g = arena(f); f.cd = 1e9; const hit = () => { const was = f.hp; g.player.state = 'idle'; f.safe = 0; update(g, { ...NONE, hit: true }); run(g, 12); return was - f.hp; };
  assert(hit() < 2); g.player.state = 'idle'; run(g, 60, { ...NONE, foam: true }); assert.equal(f.variant, 1);
  run(g, 30); f.x = g.player.x + 50; f.y = 222; assert(hit() > 5); run(g, 460); assert.equal(f.variant, 0);
}
// Trocki wraca raz. Spinellego chronią inni.
{ const f = fighter('trocki', 120, 222), g = arena(f); f.hp = 1; update(g, { ...NONE, hit: true }); run(g, 12); assert(f.hp === f.maxHp / 2 && f.again); }
for (const [pals, max] of [[['eurokrata'], 2], [[], 99]]) { const f = fighter('spinelli', 120, 222), g = arena(f, ...pals.map(k => fighter(k, 400, 222))); update(g, { ...NONE, hit: true }); run(g, 12); assert((f.maxHp - f.hp < 2) === (max === 2)); }
// Każde zdarzenie z logiki ma obsługę w grze, i to jedną.
{
  const code = fs.readFileSync(`${__dirname}/game.js`, 'utf8'), body = code.slice(code.indexOf('const EVENTS'), code.indexOf('\n};', code.indexOf('const EVENTS'))), names = [...body.matchAll(/^  (\w+)\(/gm)].map(m => m[1]);
  assert.equal(new Set(names).size, names.length, 'zdublowane zdarzenie');
  for (const [, type] of src.matchAll(/events\.push\(\{ type: '(\w+)'/g)) assert(names.includes(type), type);
}
// Gwiazdki: życie i czas liczą się osobno, czas od początku poziomu.
{ const g = newGame(7); g.t = 3600; assert.equal(starsFor(g, 60), 3); assert.equal(starsFor(g, 59), 2); g.levelT = 600; assert.equal(starsFor(g, 50), 3); g.player.hp = 10; assert.equal(starsFor(g, 10), 1); }
// Seria ciosów daje falę piany, oberwanie ją zeruje.
{
  const f = fighter('robespierre', 120, 222), far = fighter('eurokrata', 300, 222), g = arena(f, far); f.cd = 1e9; g.combo = COMBO_WAVE - 1; g.comboT = 99;
  update(g, { ...NONE, hit: true }); run(g, 12); assert(far.hp < far.maxHp && g.combo === COMBO_WAVE && g.waves === 1); run(g, 200); assert.equal(g.combo, 0);
}
// Strzałka w 3D prowadzi po wolnych polach, beczka rani pobliskich.
FLOORS.forEach((_, l) => { const m = newGame(8, [], 0, l).maze, to = mazeGuide(m); assert(to && m.map[Math.floor(to.my)][Math.floor(to.mx)] === '.'); });
{ const g = newGame(8), m = g.maze; Object.assign(m, { x: 9.5, y: 22.5, a: 0, barrels: [{ kind: 'o', mx: 13.5, my: 22.5 }], foes: [Object.assign(fighter('eurokrata', 0, 0), { mx: 14.5, my: 22.5 })] }); update(g, { ...NONE, laser: true }); assert(!m.barrels.length && m.foes[0].hp === 0); }
// Szefowie platformówki zostają na arenie, a Trocki wraca po pierwszej klęsce.
LEVELS.forEach((_, l) => { const g = newGame(7, [], 0, l), o = g.plat.things.find(o => o.boss); if (!o) return; g.plat.gates = []; g.player.x = g.plat.width - 20 * 24; for (let i = 0; i < 900; i++) { g.player.hp = 100; update(g, NONE); } assert(o.x > g.plat.arena && o.x < g.plat.width && o.y > 0 && o.y < 270, o.kind); });
LEVELS.forEach((_, l) => assert.equal(newGame(7, [], 0, l).plat.things.some(o => o.boss), l % 2 === 1, 'szef co drugi poziom'));
// Zasady platformówki: prąd, lot, lód i jego rozbijanie, brama z tezami.
{ const g = newGame(7, [], 0, 2), b = g.plat.things.find(o => o.kind === 'bezpiecznik'); g.plat.things = [b]; g.player.x = b.x; run(g, 1); assert(g.plat.light > 0); }
{ const g = newGame(7, [], 0, 4); g.plat.things = []; run(g, 40, { ...NONE, jumpHeld: true }); assert(g.player.x > 120 && g.player.y < 130); run(g, 100, { ...NONE, jumpHeld: true }); assert(g.player.y >= 52); }
{ const g = newGame(7, [], 0, 6); g.plat.things = []; run(g, 40, { ...NONE, x: 1 }); const x = g.player.x; run(g, 10); assert(g.player.x > x + 8, 'lód niesie'); g.plat.tiles[8][20] = g.plat.tiles[7][20] = '*'; Object.assign(g.player, { x: 19.4 * TILE, y: 216, vy: 0 }); run(g, 20, { ...NONE, hit: true }); assert(g.plat.tiles[8][20] === ' ' && g.plat.tiles[7][20] === ' '); }
{ const g = newGame(7, [], 0, 8), pl = g.plat, at = nextGate(pl); pl.things = pl.things.filter(o => o.kind === 'teza'); run(g, 1); assert.equal(nextGate(pl), at); for (const o of pl.things.filter(o => o.x < at * TILE)) for (let i = 0; i < 2; i++) { Object.assign(g.player, { x: o.x, y: o.y, vy: 0 }); run(g, 1); } run(g, 1); assert(nextGate(pl) > at && pl.keys); }
// Pomnik Lenina w platformówce kruszy piana, drzwi leczą Lutra.
{ const g = newGame(7, [], 0, 7), pl = g.plat, o = pl.things.find(o => o.boss); pl.things = [o]; Object.assign(g.player, { x: o.x - 60, face: 1 }); g.player.safe = 999; pl.rule = ''; run(g, 50, { ...NONE, foam: true }); assert.equal(o.variant, 1); }
{ const g = newGame(7, [], 0, 9), pl = g.plat, o = pl.things.find(o => o.boss); pl.things = [o]; pl.rule = ''; g.player.x = o.x - 200; run(g, 60); assert(pl.things.some(d => d.kind === 'drzwi')); o.hp = 100; g.player.hp = 100; run(g, 30); assert(o.hp > 100); }
// Winda wiezie pasażera.
{ const g = newGame(7, [], 0, 1), pl = g.plat, o = pl.things.find(o => o.kind === 'winda' && !o.up); pl.things = [o]; run(g, 1); Object.assign(g.player, { x: o.x, y: o.y - 20, vy: 0 }); run(g, 20); const gap = g.player.x - o.x, x = o.x; run(g, 40); assert(g.player.lift === o && o.x !== x && Math.abs(g.player.x - o.x - gap) < 1); }
// Drzwi obrotowe przenoszą kolejkę na drugą stronę.
{ const g = newGame(10, [], 0, 5), q = g.queue, d = q.gates[0]; q.ticket = { x: 20, y: 5 }; q.body = [{ x: d.x - 1, y: d.y }, { x: d.x - 2, y: d.y }]; q.wait = 1; run(g, 1); assert.deepEqual(q.body[0], d.to); }
// Spinellego w locie chronią gwiazdy.
{ const g = newGame(4, [], 0, 3); g.ride.t = 5000; run(g, 65); const b = g.ride.boss; hitRideBoss(g, 10); assert(b.maxHp - b.hp < 2); g.ride.objs = []; hitRideBoss(g, 10); assert(b.maxHp - b.hp > 10); }
// Mysz: obrót w 3D, paletka i lot idą za wskaźnikiem.
{ const g = newGame(8), a = g.maze.a; update(g, { ...NONE, look: 0.5 }); assert(Math.abs(g.maze.a - a - 0.5) < 1e-9); }
{ const g = newGame(9); run(g, 40, { ...NONE, mouse: { x: 100, y: 0 } }); assert.equal(g.player.x, 100); }
{ const g = newGame(4); g.ride.next = 1e9; run(g, 90, { ...NONE, mouse: { x: 200, y: 100 } }); assert(g.player.x === 200 && g.player.y === 100); }
// Ulepszenia się sumują.
{ const g = newGame(2, [2, 2, 0]); assert(g.player.maxHp === 150 && g.perks.gasnica === 1); }
// Superstrażak: grochówka przebiera w każdym trybie, strój bierze ciosy na siebie i się zużywa.
{
  const g = arena(), p = g.player; g.items = [{ x: p.x, y: p.y, soup: true }]; run(g, 1);
  assert(g.hot > 0 && g.events.some(e => e.type === 'hero'));
  const f = fighter('robespierre', 110, 222); f.state = 'attack'; f.face = -1; g.foes = [f]; const was = g.hot;
  run(g, 40); assert(p.hp === p.maxHp && g.hot < was - 300 && p.state !== 'down');
  g.foes = []; run(g, 900); assert.equal(g.hot, 0); assert(g.events.some(e => e.type === 'suitoff'));
}
{ const g = arena(); g.doused = 2; g.bins = [{ x: 140, y: 222, fire: 6 }]; run(g, 60, { ...NONE, foam: true }); assert(g.hot > 0, 'trzeci pożar przebiera'); }
{ const g = newGame(1); g.ride.next = 1e9; run(g, 760); assert(g.hot > 0, 'pościg'); g.ride.objs = []; g.ride.objs.push({ kind: 'barierka', x: 130, y: 232, vx: -4, vy: 0, t: 0, w: 14, h: 36, dmg: 12 }); const was = g.hot; run(g, 10); assert(g.player.hp === 100 && g.hot === was - 10 && !g.ride.objs.length); }
{ const g = newGame(7); g.plat.things = [{ kind: 'grochowka', x: 40, y: 216, w: 22, h: 20, t: 0 }]; run(g, 2); assert(g.hot > 0, 'platformówka'); }
{ const g = newGame(8), s = g.maze.picks.find(o => o.kind === 'g'); g.maze.foes = []; Object.assign(g.maze, { x: s.mx, y: s.my }); run(g, 1); assert(g.hot > 0, '3D'); }
// Podbita moneta przelatuje przez klocki; salwa w Kontrze czyści pociski i wymaga pełnego paska.
{ const g = newGame(9), m = g.bricks; m.balls = [{ x: g.player.x, y: 190, vx: 0, vy: 3 }]; run(g, 2); update(g, { ...NONE, hit: true }); run(g, 4); assert(m.balls[0].fire > 0); const n = m.bricks.length; run(g, 50); assert(n - m.bricks.length >= 3, 'przebija'); }
{ const g = newGame(23), k = g.kontra; run(g, 1, { ...NONE, hit: true }); k.shots = [{ x: 400, y: 50, vx: 0, vy: 0, dmg: 10, t: 0 }]; run(g, 1, { ...NONE, laser: true }); assert(k.shots.some(s => !s.own)); g.energy = 100; run(g, 1, { ...NONE, laser: true }); assert(!k.shots.some(s => !s.own) && g.energy < 20); }
{ const g = newGame(9), n = g.bricks.bricks.length; g.bricks.drops = [{ kind: 'grochowka', x: 240, y: 200 }]; run(g, 45); assert(g.hot > 0 && g.bricks.bricks.length < n, 'sikawka bije klocki'); }
{ const g = newGame(10), q = g.queue; q.ticket = { x: 5, y: 5, soup: true }; q.boxes = [{ x: 7, y: 5 }]; run(g, 75); assert(g.hot > 0 && !q.boxes.length && g.player.hp === 100, 'kolejka'); }
// Płonący budżet: bez gaszenia przepada.
{ const g = newGame(3); g.player.safe = 1e9; run(g, 3600); assert(g.state === 'over' && g.budget === 0); }

// Wślizg mieści się pod sufitem na jeden kafel i trwa pod nim, ściana X wpuszcza na górę odbiciami, barwy zmieniają się przy skoku, drugi skok bierze monetę.
{ const g = newGame(7), pl = g.plat, p = g.player; pl.things = []; for (let y = 0; y < 8; y++) for (let x = 5; x < 12; x++) pl.tiles[y][x] = '#'; run(g, 60, { ...NONE, x: 1 }); assert(p.x < 5 * TILE); run(g, 1); update(g, { ...NONE, x: 1, y: 1 }); run(g, 26); assert(p.h === 22 && p.x > 6 * TILE); run(g, 120, { ...NONE, x: 1 }); assert(p.x > 12 * TILE && p.h === 50); }
{ const g = newGame(7), pl = g.plat, p = g.player; pl.things = []; for (let y = 3; y < 9; y++) pl.tiles[y][5] = 'X'; for (let i = 0; i < 200 && p.x < 130; i++) update(g, { ...NONE, x: 1, jump: p.ground || (p.wall && p.vy > 0), jumpHeld: true }); assert(p.x > 120, 'wspinaczka'); }
{ const g = newGame(7, [], 0, 12), pl = g.plat; pl.things = []; const at = pl.tiles[9].indexOf('R'); assert.equal(tileAt(pl, at, 9), 'R'); run(g, 2); update(g, { ...NONE, jump: true }); assert.equal(tileAt(pl, at, 9), ' '); assert.equal(tileAt(pl, pl.tiles[9].indexOf('N'), 9), 'N'); }
for (const coins of [0, 2]) { const g = newGame(7, [], 0, 14), pl = g.plat; pl.things = []; pl.coins = coins; run(g, 2); update(g, { ...NONE, jump: true, jumpHeld: true }); run(g, 25, { ...NONE, jumpHeld: true }); const vy = g.player.vy; update(g, { ...NONE, jump: true, jumpHeld: true }); assert.equal(g.player.vy < vy, coins > 0); assert.equal(pl.coins, Math.max(0, coins - 1)); assert.equal(g.player.variant, 1); }

// Zamek: każde przejście ma drugi koniec, moce otwierają komplet komnat w kolejności, zapis wraca w całości.
{
  const ends = (r, s) => r.put.filter(([, , q]) => s.includes(q)).map(([x]) => r.x + Math.floor(x / 20));
  for (const r of CASTLE) {
    for (const [, , s] of r.put.filter(q => q[0] + q[2].length > r.w * 20)) assert.fail('poza komnatą: ' + r.id + s);
    for (const [signs, back, dy] of [['+!', '-_', -1], ['-_', '+!', 1]]) for (const col of ends(r, signs)) assert(ends(roomAt(col, r.y + dy) || { put: [] }, back).includes(col), 'drzwi donikąd: ' + r.id);
    if (r.out.includes('P')) assert(roomAt(r.x + r.w, r.y)?.out.includes('L'), 'ściana za ' + r.id);
    if (r.out.includes('L')) assert(roomAt(r.x - 1, r.y)?.out.includes('P'), 'ściana przed ' + r.id);
    for (const o of CASTLE) if (o !== r && o.y === r.y) assert(o.x >= r.x + r.w || r.x >= o.x + o.w, 'nakładają się: ' + o.id + ' ' + r.id);
  }
  assert.deepEqual(CASTLE.filter(r => r.moc).map(r => r.moc).sort(), Object.keys(MOCE).sort());
  const g = newGame(22), p = g.player; run(g, 5); run(g, 20, { ...NONE, foam: true }); assert(g.foam === 100, 'piana bez mocy nie działa');
  enterRoom(g, CASTLE.find(r => r.id === 'kotlownia'), 90); g.castle.can.foam = true; run(g, 30, { ...NONE, foam: true }); assert.equal(tileAt(g.plat, 5, 5), ' ');
  g.castle.can.slide = true; g.plat.coins = 7; p.maxHp = 145; enterRoom(g, CASTLE.find(r => r.id === 'piwnica'), 5.5 * TILE); g.plat.coins = 7; run(g, 2); const s = JSON.parse(JSON.stringify(g.castle.save));
  const h = newGame(22); loadCastle(h, s); assert(h.castle.room === 'piwnica' && h.plat.coins === 7 && h.player.hp === 145 && h.castle.can.foam && h.castle.can.slide && !h.castle.can.laser);
  enterRoom(h, CASTLE.find(r => r.id === 'kotlownia'), 90); assert.equal(tileAt(h.plat, 5, 5), ' ', 'ugaszone zostaje ugaszone');
  enterRoom(h, CASTLE.find(r => r.id === 'schody'), 11.5 * TILE); run(h, 2); update(h, { ...NONE, upTap: true }); assert.equal(h.castle.room, 'schody'); for (const k in MOCE) h.castle.can[k] = true; update(h, { ...NONE, upTap: true }); assert.equal(h.castle.room, 'przedsionek');
}

// Duet w zamku: osobne życie i moce, taśmę tnie tylko szabla, po upadku wchodzi partner, zasadzka trzyma drzwi.
{
  const g = newGame(22), p = g.player, c = g.castle, room = id => CASTLE.find(r => r.id === id); run(g, 5); p.hp = 40; update(g, { ...NONE, swap: true }); assert(p.variant === 1 && p.hp === 100 && c.hp[0] === 40);
  enterRoom(g, room('korytarz'), 10.2 * TILE); assert.equal(p.variant, 1); run(g, 45); update(g, { ...NONE, swap: true }); assert.equal(p.variant, 0); run(g, 30, { ...NONE, x: 1 }); assert.equal(c.tip.k, '/');
  p.face = 1; update(g, { ...NONE, hit: true }); run(g, 20); assert.equal(tileAt(g.plat, 11, 5), '/'); update(g, { ...NONE, swap: true }); update(g, { ...NONE, hit: true }); run(g, 20); assert(tileAt(g.plat, 11, 5) === ' ' && c.taken['korytarz,11,5']);
  c.can.foam = true; assert(!able(g, 'foam')); c.hp[0] = 60; p.hp = 0; run(g, 1); assert(p.variant === 0 && p.hp === 60 && c.hp[1] === 0 && g.state === 'play'); p.safe = 0; p.hp = 0; run(g, 1); assert.equal(g.state, 'over');
  const h = newGame(22); enterRoom(h, room('archiwum'), 7.5 * TILE); run(h, 2); assert(h.plat.locked); useDoor(h, h.plat.things.find(o => o.kind === 'przejscie')); assert.equal(h.castle.room, 'archiwum'); h.plat.things = h.plat.things.filter(o => !WALKERS.includes(o.kind)); run(h, 2); assert(!h.plat.locked);
}
// Kontra: wybór bohatera zatrzymuje czas, po upadku gra się partnerem, a gdy padną obaj, to koniec; rdzeń muru puszcza dopiero po działkach.
{
  const g = newGame(23), k = g.kontra; run(g, 50, { ...NONE, x: 1 }); assert(k.pick && k.t === 0 && g.player.variant === 1); run(g, 1, { ...NONE, hit: true }); assert(!k.pick && g.levelT === g.t);
  k.foes = []; k.next = 1e9; const [braun, korwin] = k.duo; run(g, 100); korwin.safe = 0; hurtHero(g, korwin, 999, 1); assert(g.player === braun && korwin.out > 0 && g.state === 'play');
  run(g, 901); assert(!korwin.out && korwin.hp > 0, 'wraca'); korwin.safe = braun.safe = 0; hurtHero(g, korwin, 999, 1); hurtHero(g, braun, 999, 1); assert.equal(g.state, 'over');
}
{ const g = newGame(23), k = g.kontra; k.pick = false; k.foes = []; k.spots = []; g.cam = k.width - W; g.player.x = k.width - 200; run(g, 2); const core = k.foes.find(o => o.kind === 'pieczec'); assert(k.arena && core.shut); k.foes = [core]; run(g, 55); assert(!core.shut); core.hp = 0; core.dead = true; run(g, 2); assert(g.cleared > 0); }
// Kontra, role wrogów: tarcza puszcza tylko kule w plecy, na kruczka trzeba się położyć, bezpiecznik otwiera bramę, zasadzka trzyma ekran, kruchy kafel wraca.
{
  const field = (level = 0) => { const g = newGame(23, [], 0, level, level + 1), k = g.kontra; k.pick = false; k.foes = []; k.next = 1e9; k.duo[1].out = 1e9; g.player.safe = 1e9; run(g, 5); return g; };
  const shot = (g, x, y, vx) => g.kontra.shots.push({ own: true, arm: 'zwykla', x, y, vx, vy: 0, dmg: 10, t: 0, hit: [] });
  { const g = field(), k = g.kontra; addFoe(k, 'z', 300, 216, { awake: true }); const o = k.foes[0]; shot(g, 270, 190, 6); run(g, 8); assert.equal(o.hp, 20); shot(g, 340, 190, -6); run(g, 8); assert.equal(o.hp, 10); g.player.x = o.x - 20; run(g, 3, { ...NONE, x: 1 }); assert(g.player.x < o.x - 15, 'tarcza nie przepuszcza'); }
  for (const y of [0, 1]) { const g = field(), k = g.kontra; addFoe(k, 'u', 230, 216, { awake: true }); run(g, 30, { ...NONE, y, hitHeld: true }); assert.equal(k.foes.length, y ? 0 : 1); }
  { const g = field(1), k = g.kontra, wall = k.tiles[3].map((c, x) => c === '#' && k.tiles[0][x] === '#' ? x : 0).filter(Boolean)[0]; addFoe(k, 'y', (wall - 3) * TILE, 60); hitFoe(g, k.foes[0], 99); assert(k.tiles.slice(0, 9).every(r => r[wall] === ' ') && k.tiles[9][wall] === '#'); }
  { const g = field(), k = g.kontra; g.cam = k.spots[0]; g.player.x = g.cam + 200; run(g, 60); assert(k.lock && k.foes.length === 2); for (let i = 0; i < 300 && k.lock; i++) { for (const o of k.foes) if (o.trap !== undefined) o.dead = true; const at = g.cam; run(g, 1, { ...NONE, x: 1 }); if (k.lock) assert.equal(g.cam, at); } assert(!k.lock); }
  { const g = field(2), k = g.kontra, x = k.tiles[9].indexOf('c'); k.crumble[x + ',9'] = 2; run(g, 3); assert.equal(k.tiles[9][x], ' '); run(g, 200); assert.equal(k.tiles[9][x], 'c'); }
  for (let l = 0; l < 4; l++) assert.equal(newGame(23, [], 0, l).kontra.spots.length, newGame(23, [], 0, l).kontra.traps.length);
}
// Korwin wpada raz na etap, gdy brakuje życia, bije najbliższego i odchodzi; w swojej misji nie pomaga sam sobie.
{ const f = Object.assign(fighter('sledczy', 200, 222), { cd: 1e9, hp: 500 }), g = arena(f); g.player.safe = 1e9; run(g, 5); assert(!g.ally); g.player.hp = 30; run(g, 400); assert(g.ally && f.hp < 500); f.hp = 500; run(g, 900); assert(!g.ally && g.helped); g.stage = 18; g.helped = false; run(g, 5); assert(!g.ally); }

// Pościg: przeszkoda rani tylko na swoim pasie, jedno wciśnięcie zmienia jeden pas, rampa wybija wyżej niż skok, 12 monet daje turbo.
for (const lane of [0, 1]) { const g = newGame(1); g.ride.next = 1e9; addThing(g, 'barierka', 130, 232 + [-28, 0][lane], -4, 0, { lane }); run(g, 20); assert.equal(g.player.hp < 100, lane === 1); }
{ const g = newGame(1); g.ride.next = 1e9; run(g, 30, { ...NONE, y: -1 }); assert.equal(g.player.lane, 0); run(g, 1); run(g, 5, { ...NONE, y: 1 }); assert.equal(g.player.lane, 1); }
{ const g = newGame(1); g.ride.next = 1e9; addThing(g, 'rampa', 120, 232, -4, 0, { lane: 1 }); let top = 0; for (let i = 0; i < 90; i++) { run(g, 1); top = Math.max(top, g.player.z); } assert(top > 90 && g.player.hp === 100); g.ride.coins = 11; addThing(g, 'moneta', g.player.x, 232, 0, 0, { lane: 1 }); run(g, 1); assert(g.ride.turbo > 0); }

// Skalik w Locie i Fritz w Pościgu: raz na poziom, jeden zrzut, bez walki.
for (const [stage, kind] of [[4, 'bateria'], [1, 'kielbasa']]) {
  const g = newGame(stage), r = g.ride; let drops = 0, calls = 0; r.next = 1e9; r.t = 790; g.player.safe = 1e9;
  for (let i = 0; i < 1000; i++) { r.ally = { x: -1e9, lane: 0, y: 0, t: 1000 }; const was = r.objs.length; g.events = []; run(g, 1); calls += g.events.filter(e => e.type === 'cameo').length; drops += r.objs.length > was && r.objs.at(-1).kind === kind; r.objs = []; }
  assert.equal(drops, 1); assert.equal(calls, 1); assert(r.cameo.x > W && !r.boss);
}

// Platformówka: na każdą platformę da się wejść samym skokiem (bez piany), startując z ziemi.
LEVELS.forEach((_, l) => {
  const g = newGame(7, [], 0, l), pl = g.plat, p = g.player, springs = pl.things.filter(o => o.kind === 'sprezyna'), tiles = pl.tiles.map(r => [...r]);
  if (['lot', 'barwy'].includes(pl.rule)) return; // tam się lata albo bloki znikają: sprawdza to bot
  pl.rule = ''; // bez ognia i lodu: liczy się sam zasięg skoku
  const firm = (x, y) => isSolid(tileAt(pl, x, y)), want = new Set();
  tiles[0].forEach((_, x) => { for (let y = 1; y < ROWS; y++) if (((firm(x, y) && tileAt(pl, x, y) !== 'X') || tileAt(pl, x, y) === '=') && tileAt(pl, x, y - 1) !== '^' && ![1, 2, 3].some(d => firm(x, y - d))) want.add(x + ',' + y); });
  const seen = new Set([...want].filter(k => k.split(',')[1] >= 9));
  for (const k of seen) for (const x of [-1, 0, 1]) for (const [wait, stop] of x ? [[0, 110], [10, 110], [18, 110], [64, 78]] : [[0, 0]]) { // ostatni: ze sprężyny, z puszczeniem klawisza
    const [cx, cy] = k.split(',').map(Number);
    Object.assign(pl, { tiles: tiles.map(r => [...r]), crumble: {}, things: springs.map(o => ({ ...o })), arena: null }); g.events = [];
    Object.assign(p, { x: (cx + 0.5) * TILE, y: cy * TILE, vx: 0, vy: 0, ground: true, buffer: 0, held: false, push: 0, hp: 100 });
    for (let t = 0; t < 110 && p.y < H; t++) {
      stepPlat(g, { ...NONE, x: t >= wait && t < stop ? x : 0, jump: t === 0, jumpHeld: true });
      if (t < 3 || !p.ground || p.vy < 0) continue; // sprężyna wybija dalej
      for (const d of [-8, 0, 8]) { const at = Math.floor((p.x + d) / TILE) + ',' + Math.round(p.y / TILE); if (want.has(at)) seen.add(at); }
      if (t > wait) break;
    }
  }
  assert.deepEqual([...want].filter(k => !seen.has(k)), [], 'platformy poza zasięgiem skoku, poziom ' + (l + 1));
});
// Piana w platformówce: na ziemi oślepia i nie pozwala ranić, w trakcie wybicia nie hamuje, w locie unosi.
{
  const g = newGame(7), o = { ...CRITTERS.e, maxHp: 20, x: 110, y: 216, vy: 0, t: 0 }; g.plat.things = [o];
  run(g, 10, { ...NONE, foam: true }); assert(o.foamed > 0 && g.foam < 100 && g.player.state === 'foam');
  const x = o.x; run(g, 20); assert.equal(o.x, x);
  g.player.x = o.x; run(g, 2); assert.equal(g.player.hp, 100);
}
{
  const peak = foam => { const g = newGame(7); g.plat.things = []; let top = 999; for (let i = 0; i < 60; i++) { update(g, { ...NONE, jump: i === 0, jumpHeld: true, foam }); top = Math.min(top, g.player.y); } return 216 - top; };
  assert(peak(false) > 104 && peak(true) > peak(false), 'skok z pianą nie może być niższy');
}
// Kolejka: po wpadce numerek nie leży pod bohaterem.
{ const g = newGame(10), q = g.queue; Object.assign(q, { ticket: { x: 4, y: 5 }, body: [{ x: 23, y: 5 }, { x: 22, y: 5 }], wait: 1 }); run(g, 2); assert(q.body[0].x < 6 && q.ticket.x !== 4); }
{ const g = newGame(7), pl = g.plat; pl.things = pl.things.filter(o => o.kind === 'meta'); Object.assign(g.player, { x: pl.things[0].x - 20, y: 60 }); run(g, 20, { ...NONE, x: 1 }); assert(g.cleared, 'przeskoczona meta też kończy poziom'); }
// Pościg: piana na ziemi zmiata teczki, w powietrzu wydłuża skok.
{ const g = newGame(1); addThing(g, 'teczka', 200, 232, 0); run(g, 12, { ...NONE, foam: true }); assert(!g.ride.objs.some(o => o.kind === 'teczka') && g.foam < 100); }
{
  const air = foam => { const g = newGame(1); let n = 0; for (let i = 0; i < 80; i++) { update(g, { ...NONE, jump: i === 0, foam }); n += g.player.z > 0; } return n; };
  assert(air(true) > air(false) + 10);
}

// --- boty: każdy etap da się przejść, żaden się nie zacina ---
const brawlBot = (g, i) => { const inp = brawlMoves(g, i); if (g.decree) inp[g.decree.ban] = false; return g.mix > 1 ? { ...inp, x: -inp.x } : inp; }; // zna odwrócone sterowanie
function brawlMoves(g, i) {
  const p = g.player, inp = { ...NONE };
  const fire = STAGES[g.stage].budget && g.foam > 40 && g.bins.filter(b => b.fire).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  if (p.state === 'foam' && g.foam > 0 && g.bins.some(b => b.fire && (b.x - p.x) * p.face > 0 && Math.abs(b.x - p.x) < 150 && Math.abs(b.y - p.y) < 18)) return { ...NONE, foam: true };
  const f = g.foes.filter(f => f.hp > 0).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  const goal = fire || f || g.items.find(o => o.x > g.cam + 30); // jedzenia za kamerą już się nie sięgnie
  if (g.shots.some(s => Math.abs(s.x - p.x) < 50 && (p.x - s.x) * s.vx > 0)) inp.jump = true;
  if (g.foes.some(f => f.kind === 'wolter' && f.hp > 0)) { // odbija pamflety
    const s = g.shots.find(s => s.paper && !s.mine && Math.abs(s.x - p.x) < 105 && (p.x - s.x) * s.vx > 0);
    if (s) return { ...NONE, x: Math.sign(s.x - p.x) === p.face ? 0 : Math.sign(s.x - p.x), y: Math.abs(s.y - p.y) > 6 ? Math.sign(s.y - p.y) : 0, hit: Math.abs(s.x - p.x) < 85 };
  }
  const quota = f?.kind === 'kollontaj' && Math.abs(f.bias) >= 40 && Math.sign(f.bias);
  if (quota && (f.x - p.x) * quota > -40) return { ...inp, x: quota, y: Math.abs(f.y - p.y) < 20 ? (p.y > 208 ? -1 : 1) : 0 }; // obchodzi na drugą stronę
  if (!goal) { inp.x = g.locked ? 0 : 1; return inp; }
  const dx = goal.x - p.x, dy = goal.y - p.y;
  if (Math.abs(dy) > 5) inp.y = Math.sign(dy);
  if (goal === fire) {
    if (Math.abs(dx) > 120 || Math.sign(dx) !== p.face) inp.x = Math.sign(dx) || 1;
    else if (Math.abs(dx) < 15) inp.x = -Math.sign(dx) || 1;
    else if (Math.abs(dy) < 14) inp.foam = true;
    return inp;
  }
  if (f?.pulse > 25 && Math.abs(dx) < 110) { if (f.pulse > 48) inp.jump = true; else inp.x = -Math.sign(dx) || 1; return inp; }
  if (f?.kind === 'lenin' && !f.variant && g.foam > 15 && Math.abs(dy) < 14 && Math.abs(dx) < 130 && Math.sign(dx) === p.face) return { ...NONE, foam: true };
  if (!f || Math.abs(dx) > 52 || Math.sign(dx) !== p.face) inp.x = Math.sign(dx);
  else if (Math.abs(dy) < 14) inp.hit = i % 8 === 0;
  if (f && Math.abs(dy) < 8 && Math.sign(dx) === p.face) inp.laser = f.kind === 'dzierzynski' ? !f.variant && g.energy >= 35 : g.energy > 60 && !g.foes.some(f => (f.kind === 'dzierzynski' || f.kind === 'ets') && f.hp > 0); // ETS na laserze zarabia
  return inp;
}
function chaseBot(g, i) {
  const p = g.player, r = g.ride, inp = { ...NONE, x: Math.sign(Math.round((80 - p.x) / 4)) };
  const danger = l => r.objs.filter(o => o.dmg && !o.back && o.x - o.w / 2 > p.x - 20 - o.w && o.x - o.w / 2 < p.x + 190 && (o.lane === l || (o.weave && o.x < p.x + 120))).reduce((n, o) => n + (o.hp ? 1 : o.h < 40 ? 2 : 6), 0)
    + (r.warns.some(w => w.lane === l) ? 7 : 0) + (r.closed.some(c => c.lane === l) ? 5 : 0) + (r.boss?.lane === l && (r.boss.warn || r.boss.x < 300) ? 8 : 0);
  const to = [0, 1, 2].sort((a, b) => danger(a) + Math.abs(a - p.lane) * 0.4 - danger(b) - Math.abs(b - p.lane) * 0.4)[0];
  if (to !== p.lane && i % 8 === 0) inp.y = Math.sign(to - p.lane);
  for (const o of r.objs) {
    const d = o.x - o.w / 2 - p.x;
    if (o.lane !== p.lane || !o.dmg) continue;
    if (!o.hp && o.h < 50 && d > 0 && d < 50) inp.jump = true;
    if (o.hp && !o.back && d > 0 && d < 80) inp.hit = true;
  }
  if (r.boss && r.boss.x < 210) inp.hit = true;
  inp.laser = !!r.boss && r.boss.lane === p.lane && g.energy > 50;
  return inp;
}
// Nowe ruchy: unik, naskok, muśnięcie, dysza, protekcja, długa kolejka, odbicie i podwójny cios w 3D.
{ const g = arena(fighter('eurokrata', 300, 222)), p = g.player; run(g, 2, { ...NONE, x: 1 }); run(g, 3); run(g, 1, { ...NONE, x: 1 }); const x = p.x; g.energy = 0; assert(p.dash > 0 && !damage(g, p, 10, 1, false) && p.hp === 100 && g.energy >= 20); run(g, 14); assert(p.x - x > 30 && damage(g, p, 10, 1, false)); }
{ const g = arena(fighter('eurokrata', 300, 222)); run(g, 60, { ...NONE, x: 1 }); assert(!(g.player.dash > 0), 'zwykły chód to nie unik'); }
{ const g = newGame(1), r = g.ride, p = g.player; r.next = 1e9; Object.assign(p, { z: 50, vz: -1 }); addThing(g, 'skuter', p.x, 232, 0, 0, { lane: 1 }); run(g, 2); assert(!r.objs.length && p.vz > 0 && p.hp === 100 && r.stomps === 1); Object.assign(p, { z: 0, vz: 0 }); addThing(g, 'skuter', p.x, 232, 0, 0, { lane: 1 }); run(g, 1); assert(p.hp < 100); }
{ const g = newGame(4), r = g.ride, p = g.player; r.next = 1e9; g.energy = 0; addThing(g, 'kula', p.x, p.y - 20, 0); run(g, 3); assert(p.hp === 100 && g.energy > 5 && g.energy < 6, 'muśnięcie liczy się raz'); r.objs = []; addThing(g, 'dysza', p.x, p.y, 0); run(g, 1); assert.equal(r.power, 1); run(g, 1, { ...NONE, hitHeld: true }); assert.equal(r.shots.length, 2); addThing(g, 'kula', p.x, p.y, 0); run(g, 1); assert(p.hp < 100 && r.power === 0); }
{ const g = newGame(10), q = g.queue; q.ticket = { x: 5, y: 5, vip: true }; q.guards = [{ x: 7, y: 5, x0: 7, x1: 7, d: 0 }]; run(g, 75); assert(q.vip > 0 && q.body[0].x > 7 && g.player.hp === 100, 'protekcja mija ochronę'); }
for (const n of [3, 8]) { const g = newGame(10), q = g.queue; q.boxes = [0, 1, 2, 3, 4].map(x => ({ x, y: 0 })); q.body = Array.from({ length: n + 1 }, (_, i) => ({ x: 12 - i, y: 5 })); q.desk = { x: 13, y: 5 }; q.deskT = 99; q.wait = 1; run(g, 2); assert.equal(q.boxes.length, n > 6 ? 1 : 8); }
{ const g = newGame(8), m = g.maze, f = Object.assign(fighter('eurokrata', 0, 0), { mx: 14.5, my: 22.5 }); Object.assign(m, { x: 9.5, y: 22.5, a: 0, barrels: [], foes: [f], shots: [{ mx: 11, my: 22.5, vx: -0.07, vy: 0, t: 20, dmg: 10 }] }); run(g, 1, { ...NONE, hit: true }); run(g, 50); assert(f.hp === 0 && g.player.hp === 100, 'odbity pocisk wraca'); }
{ const hit = state => { const g = newGame(8), m = g.maze, f = Object.assign(fighter('komisarz', 0, 0), { mx: 10.5, my: 22.5 }); Object.assign(m, { x: 9.5, y: 22.5, a: 0, foes: [f], shots: [] }); f.state = state; run(g, 1, { ...NONE, hit: true }); run(g, 11); return f.maxHp - f.hp; }; assert.equal(hit('foamed'), 2 * hit('idle')); }
const GROUND_Y = 232;
function flightBot(g) {
  const p = g.player, r = g.ride, inp = { ...NONE, hitHeld: true };
  const threat = r.objs.filter(o => o.dmg && o.x > p.x - 20 && o.x < p.x + 90 && Math.abs(o.y - o.h / 2 - p.y) < o.h / 2 + 24).sort((a, b) => a.x - b.x)[0];
  const target = r.objs.find(o => o.nozzle && o.x > p.x) || r.objs.filter(o => o.kind === 'gwiazda').sort((a, b) => a.x - b.x)[0] || r.boss || r.objs.find(o => o.hp && o.kind !== 'kula' && o.x > p.x + 60);
  const star = r.boss?.kind === 'czerska' && (r.boss.warn || r.boss.beam) && p.y - r.boss.y + 62;
  const flip = g.mix > 0 ? -1 : 1; // pomieszane stery
  if (star !== false && star !== undefined && Math.abs(star) < 34) inp.y = p.y < 90 ? 1 : p.y > 205 ? -1 : star < 0 ? -1 : 1; // ucieka z linii superlasera
  else if (threat) inp.y = threat.y - threat.h / 2 > p.y ? -1 : 1;
  else if (target) inp.y = Math.abs(target.y - target.h / 2 - p.y) > 6 ? Math.sign(target.y - target.h / 2 - p.y) : 0;
  inp.laser = !!r.boss && g.energy > 50; inp.y *= flip;
  return inp;
}
// Platformówka: bot sprawdza na kopii stanu kilka ruchów naprzód i wybiera najlepszy.
const MOVES = [{ x: 1 }, { x: 1, jump: true }, { x: 1, jump: true, foam: true }, { jump: true }, { x: -1, jump: true }, { x: -1 }, { x: 1, hit: true }, {}, { foam: true }, { x: 1, y: 1 }];
let plan = null;
function platBot(g, i) {
  if (i % 10 === 0) {
    let best = -Infinity;
    for (const m of MOVES) for (const then of [{ x: 1 }, { x: 1, foam: true }, {}]) {
      const c = structuredClone(g);
      for (let t = 0; t < 46 && c.state === 'play'; t++) update(c, t < 22 ? { ...NONE, ...m, jump: !!m.jump && t === 0, jumpHeld: !!m.jump, hit: !!m.hit && t % 8 === 0, foam: !!m.foam && t > 14, y: m.y && t === 0 ? 1 : 0 } : { ...NONE, ...then });
      const boss = c.plat.things.find(o => o.boss);
      const gate = c.plat.arena ? undefined : nextGate(c.plat), key = gate && c.plat.things.filter(o => o.kind === 'teza' && o.x < gate * TILE).sort((a, b) => Math.abs(a.x - c.player.x) - Math.abs(b.x - c.player.x))[0];
      if (key) { const s = c.plat.keys * 4000 - Math.abs(key.x - c.player.x) - Math.abs(key.y - c.player.y) * 1.5 + c.player.hp * 12 + Math.random() * 30; if (s > best) { best = s; plan = { m, at: i }; } continue; }
      const score = c.plat.keys * 4000 + (boss?.kind === 'lenin' ? boss.variant * 900 + boss.crack * 120 : 0) + (c.state === 'win' || c.cleared ? 1e6 : 0) + (c.plat.arena ? 5e4 - (boss?.hp || 0) * 20 - Math.abs((boss?.x || 0) - c.player.x) * 0.2 : c.player.x) + c.player.hp * 12 + Math.random() * 6 - (c.player.ground ? 0 : 15) + (c.player.wall && !c.plat.arena && [20, 44].some(d => tileAt(c.plat, Math.floor((c.player.x + c.player.face * 14) / TILE), Math.floor((c.player.y - d) / TILE)) === 'X') ? (216 - c.player.y) * 0.8 : 0); // wspinaczka
      if (score > best) { best = score; plan = { m, at: i }; }
    }
  }
  const t = i - plan.at;
  return { ...NONE, ...plan.m, jump: !!plan.m.jump && t === 0, jumpHeld: !!plan.m.jump, hit: !!plan.m.hit && t === 0, foam: !!plan.m.foam && t > 4, y: plan.m.y && t === 0 ? 1 : 0, laser: !!g.plat.arena && g.energy > 50 };
}
// Zamek: cała droga od portierni do finału. L i P to krawędzie, znaki drzwi z CASTLE, moc: pokonaj szefa i weź nagrodę, % rozbij podłogę.
const TOUR = 'P P - P moc L + P P P moc L L L - L L - P moc P + + + P P moc L L L L + P moc L - P P - - _ % P P moc + + + L L L + ! P P moc'.split(' ');
// Odcinek trasy od jednej mocy do następnej: komnata startowa, moce i hp jak po poprzednich odcinkach.
function tourStart(g, part) {
  let room = CASTLE[0], n = 0;
  for (; part > 0; n++) {
    const s = TOUR[n];
    if (s === 'moc') { g.castle.can[room.moc] = true; const [x, y] = room.put.find(q => CRITTERS[q[2]]?.boss); g.castle.taken[room.id + ',' + x + ',' + y] = true; part--; continue; }
    const col = s === '%' ? room.x : room.x + Math.floor((room.put.find(q => q[2] === s)?.[0] || 0) / 20);
    room = s === 'L' ? roomAt(room.x - 1, room.y) : s === 'P' ? roomAt(room.x + room.w, room.y) : roomAt(col, room.y + ('+!'.includes(s) ? -1 : 1));
    assert(room, 'trasa donikąd ' + n); g.castle.seen[room.id] = true; g.castle.taken[room.id + ',trap'] = true;
  }
  if (n) { enterRoom(g, room, room.w * W / 2); if (room.moc) g.plat.things = g.plat.things.filter(o => !o.boss); }
  g.tour = n; g.until = TOUR.indexOf('moc', n);
}
function castleBot(g, i) {
  const pl = g.plat, p = g.player, goal = TOUR[g.tour], room = roomOf(g);
  if (!goal) return NONE; // szef finału padł, trwa odliczanie do końca
  if (g.at === undefined) g.at = room.id;
  if (process.env.STUCK && g.shown !== g.tour) { g.shown = g.tour; console.log('stan', g.tour, goal, room.id, 'hp', Math.round(p.hp), Math.round(g.t / 60) + ' s'); }
  const boss = pl.things.find(o => o.boss), prize = pl.things.find(o => o.kind === 'moc');
  if (goal === 'moc' ? g.castle.can[room.moc] || !room.moc && g.cleared : room.id !== g.at && (!'LP'.includes(goal) || (room.x < CASTLE.find(r => r.id === g.at).x) === (goal === 'L'))) { if (g.tour === g.until && g.until < TOUR.length - 1) { g.state = 'win'; return NONE; } g.tour++; g.at = room.id; plan = null; return castleBot(g, i); }
  if (room.id !== g.at) plan = null;
  if (room.id !== g.at) return { ...NONE, x: Math.sign(CASTLE.find(r => r.id === g.at).x - room.x) }; // wypadł nie tą stroną
  const sign = { '+': [-1], '-': [1], _: [1, 'far'], '!': [-1, 'final'] }[goal];
  const door = sign && pl.things.find(o => o.kind === 'przejscie' && o.dir === sign[0] && !!o[sign[1]] === !!sign[1]);
  const to = goal === 'L' ? 0 : goal === 'P' ? pl.width : goal === '%' ? 14.5 * TILE : door ? door.x : (boss || prize).x, dir = Math.sign(to - p.x) || 1;
  if (door && !pl.locked && p.ground && Math.abs(to - p.x) < 12) return { ...NONE, upTap: true };
  if (goal === '%' && Math.abs(to - p.x) < 8) return { ...NONE, jump: p.ground && !g.cleared, jumpHeld: true, y: !p.ground && p.y < 150 ? 1 : 0 };
  if ((door || goal === '%' || prize) && !boss && !pl.locked && p.ground && Math.abs(to - p.x) < 90) return { ...NONE, x: dir }; // reszta drogi jest prosta
  // właściwy bohater do najbliższej przeszkody, a w walce ten, który ma więcej życia
  const at = d => Math.floor(p.x / TILE) + d * dir, near8 = [0, 1, 2, 3, 4, 5, 6, 7].find(d => pl.tiles.slice(1, 9).some(r => '/X&O*'.includes(r[at(d)] || '-'))), ahead = near8 !== undefined && pl.tiles.slice(1, 9).map(r => r[at(near8)]).find(ch => '/X&O*'.includes(ch)), gap = !boss && [1, 2, 3, 4, 5].some(d => !(d > near8) && tileAt(pl, at(d), 9) === ' ');
  const duo = g.castle.hp, who = g.glide || gap || goal === '%' || ahead && '&O*'.includes(ahead) ? 0 : ahead ? 1 : p.hp < 35 && duo[1 - p.variant] > p.hp + 20 ? 1 - p.variant : boss && ['lenin', 'dzierzynski'].includes(boss.kind) && duo[0] > 60 ? 0 : p.variant;
  if (who !== p.variant && duo[who] >= 25 && !g.castle.wait) { plan = null; return { ...NONE, swap: true }; }
  if (gap && p.variant && p.ground) return NONE; // czeka, aż Braun odpocznie
  const prey = pl.locked && pl.things.filter(o => WALKERS.includes(o.kind) && o.hp > 0).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  if (g.glide && !p.ground) return glide(p, g.glide); g.glide = 0;
  if ((goal === 'L' || goal === 'P') && !boss && p.ground && p.y > 200 && tileAt(pl, Math.floor((p.x + dir * 10) / TILE), 9) === ' ') { // przepaść: nabierz piany i leć
    if (g.foam < 99) return NONE;
    g.glide = dir; return { ...NONE, x: dir, jump: true, jumpHeld: true };
  }
  if (!plan || i % 12 === 0) {
    let best = -Infinity; const was = plan; plan = null;
    const pit = !boss && [1, 2, 3, 4, 5].some(k => tileAt(pl, Math.floor(p.x / TILE) + k * dir, 9) === ' ');
    for (const m of [{ x: dir }, ...(pit ? [] : [{ x: dir, jump: true }]), { jump: true }, { x: -dir, jump: true }, { x: -dir }, { x: dir, hit: true }, { foam: true }, { x: dir, foam: true }, {}, ...(tileAt(pl, Math.floor((p.x + dir * 30) / TILE), 7) === '#' ? [{ x: dir, y: 1 }] : []), { laser: true, x: dir }]) for (const then of [{ x: dir }, { x: dir, foam: true }]) {
      const c = structuredClone(g), P = c.player; let near = 1e9, sum = 0, n = 0;
      for (let t = 0; t < 44 && c.state === 'play' && c.castle.room === room.id; t++) { update(c, t < 22 ? { ...NONE, ...m, jump: !!m.jump && t === 0, jumpHeld: !!m.jump, hit: !!m.hit && t % 8 === 0, foam: !!m.foam && t > 4, y: m.y && t === 0 ? 1 : 0, laser: !!m.laser && t === 1 } : { ...NONE, ...then }); near = Math.min(near, Math.abs(to - P.x)); sum += Math.abs(to - P.x); n++; }
      const b = c.plat.things.find(o => o.boss), left = c.castle.room !== room.id;
      const fight = -(b?.hp || 0) * 20 - Math.abs((b?.x ?? P.x) - P.x) * 0.8 + (b?.kind === 'lenin' ? b.variant * 900 + b.crack * 120 : b?.kind === 'dzierzynski' ? b.variant * 400 : !b || b.again ? 5000 : 0) + P.hp * 14;
      const walk = -near - sum / n * 0.5 + P.hp * 12 - c.plat.tiles.flat().filter(q => 'O*/&'.includes(q)).length * 60 + (P.wall && g.castle.can.climb && tileAt(c.plat, Math.floor((P.x + P.face * 14) / TILE), 6) === 'X' ? (216 - P.y) * 0.8 : 0);
      const mob = prey && -c.plat.things.filter(o => WALKERS.includes(o.kind)).reduce((n, o) => n + o.hp, 0) * 20 - Math.min(...c.plat.things.filter(o => WALKERS.includes(o.kind)).map(o => Math.abs(o.x - P.x)), 999) + P.hp * 12 + (c.plat.locked ? 0 : 5000);
      const s = prey ? mob + Math.random() * 6 : left ? (goal === '%' || goal === (P.x < 100 ? 'P' : 'L') ? 3000 : -1e5) + P.hp * 6 : (boss ? fight : walk) + Math.random() * 6 - (P.ground ? 0 : 15);
      if (s > best) { best = s; plan = { m, at: i }; }
    }
  }
  const t = i - plan.at, m = plan.m;
  return { ...NONE, ...m, jump: !!m.jump && t === 0, jumpHeld: !!m.jump, hit: !!m.hit && t % 8 === 0, foam: !!m.foam && t > 4 && g.foam > 8, y: m.y && t === 0 ? 1 : 0, laser: (!!m.laser && t === 1) || (!!boss && g.energy > 60) };
}
const glide = (p, x) => ({ ...NONE, x, jumpHeld: p.vy < 0, foam: p.vy > 0, jump: p.vy > 2 && p.y > 150 });
// 3D: najkrótsza droga do celu po siatce, walka z tym, kogo widać.
function mazeBot(g, i) {
  const m = g.maze, inp = { ...NONE, turn: 0, side: 0 };
  const open = (x, y) => m.map[y]?.[x] === '.';
  const goal = m.picks.filter(o => o.kind === 's')[0] || m.foes.find(f => KINDS[f.kind].boss);
  const foe = m.foes.filter(f => f.hp > 0 && f.awake && Math.hypot(f.mx - m.x, f.my - m.y) < 5).sort((a, b) => Math.hypot(a.mx - m.x, a.my - m.y) - Math.hypot(b.mx - m.x, b.my - m.y))[0];
  const food = g.player.hp < 55 && m.picks.find(o => o.kind === 'h');
  const to = foe || food || goal, from = new Map(), q = [[Math.floor(m.x), Math.floor(m.y)]];
  from.set(q[0].join(), null);
  for (const [x, y] of q) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (open(x + a, y + b) && !from.has([x + a, y + b].join())) { from.set([x + a, y + b].join(), [x, y]); q.push([x + a, y + b]); }
  let cell = [Math.floor(to.mx), Math.floor(to.my)], next = null;
  assert(from.has(cell.join()), 'cel nieosiągalny');
  while (from.get(cell.join())) { next = cell; cell = from.get(cell.join()); }
  const d = Math.hypot(to.mx - m.x, to.my - m.y), [tx, ty] = next && d > 1.4 ? [next[0] + 0.5, next[1] + 0.5] : [to.mx, to.my];
  let da = Math.atan2(ty - m.y, tx - m.x) - m.a; da = Math.atan2(Math.sin(da), Math.cos(da));
  inp.turn = Math.abs(da) > 0.05 ? Math.sign(da) : 0;
  if (Math.abs(da) < 0.5 && !(foe && d < 1.2)) inp.y = -1;
  if (foe?.kind === 'lenin' && !foe.variant && g.foam > 5 && Math.abs(da) < 0.3 && d < 3.5) { inp.foam = true; inp.y = 0; return inp; }
  if (foe && Math.abs(da) < 0.3) { inp.hit = d < 1.6; inp.laser = d > 1.6 && foe.kind !== 'ets' && g.energy > 40; }
  return inp;
}
// Arkanoid: bot biegnie pod najniższą opadającą monetę, z małym rozrzutem.
function brickBot(g) {
  const m = g.bricks, o = m.balls.filter(b => b.vy > 0).sort((a, b) => b.y - a.y)[0], bomb = m.drops.find(d => d.kind === 'wezwanie' && d.y > 150 && Math.abs(d.x - g.player.x) < 24);
  const to = o && o.y > 110 ? o.x + Math.sin(g.t / 50) * 10 : bomb ? g.player.x + (bomb.x < g.player.x ? 40 : -40) : g.player.x;
  return { ...NONE, hit: !!o && o.y > 170 && g.t % 3 === 0, x: Math.abs(to - g.player.x) < 5 ? 0 : Math.sign(to - g.player.x), laser: g.energy > 90 && m.bricks.some(b => Math.abs(b.x - g.player.x) < 20) };
}
// Kolejka: BFS do numerka albo do okienka; bez drogi idzie w dowolne wolne pole.
function queueBot(g) {
  const q = g.queue, h = q.body[0], to = q.desk || q.ticket, from = new Map([[h.x + ',' + h.y, null]]), list = [h], D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  if (q.wait > 1.5 || q.turns.length) return NONE;
  let first = null;
  for (const c of list) {
    if (c.x === to.x && c.y === to.y) { let s = c; while (s.from && s.from !== h) s = s.from; first = s; break; }
    for (const [x, y] of D) { const raw = { x: c.x + x, y: c.y + y }, n = { ...(q.gates.find(o => o.x === raw.x && o.y === raw.y)?.to || raw), from: c, dir: [x, y] }, k = n.x + ',' + n.y; if (!from.has(k) && !queueBlocked(q, n) && !(c === h && x === -q.dir.x && y === -q.dir.y)) { from.set(k, 1); list.push(n); } }
  }
  first ??= list[1];
  return first ? { ...NONE, x: first.dir[0], y: first.dir[1] } : NONE;
}
// Kontra: bot gra tą samą głową co partner, ale zatrzymuje się, póki strzelec albo działko są blisko.
function kontraBot(g) {
  const k = g.kontra, p = g.player;
  if (k.pick) return { ...NONE, hit: true };
  const wait = k.foes.some(o => 'st'.includes(o.type) && o.x > p.x && o.x - p.x < 190 && o.t < (o.seen ??= o.t) + 400);
  const near = (t, d) => k.foes.find(o => o.type === t && o.awake && Math.abs(o.x - p.x) < d), fuse = near('y', 300), wall = k.foes.filter(o => o.type === 'z' && o.awake && Math.abs(o.x - p.x) < 200).sort((a, b) => (b.flank ? 1 : 0) - (a.flank ? 1 : 0) || Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  if (!wall || (wall.flank && (p.x - wall.x) * wall.flank > 80)) { if (wall) wall.flank = 0; } else if ((!wall.flank || p.ground) && guards(wall, p.x, p.arm)) wall.flank = -wall.face; // raz wybrana strona obejścia
  if (wall && p.ground && wall.y - p.y > 40 && Math.abs(wall.x - p.x) > 30 && Math.abs(wall.x - p.x) < 120) return { ...NONE, y: 1, jump: true }; // zeskakuje z platformy do tarczy
  const goal = k.arena ? g.cam + 130 + Math.sin(k.t / 60) * 50 : wall?.flank ? wall.x + wall.flank * 100 : fuse ? fuse.x : k.lock ? g.cam + W / 2 : wait ? p.x : p.x + 100;
  return { ...NONE, laser: g.energy >= 100 && (k.arena || k.lock || k.shots.filter(s => !s.own && Math.hypot(s.x - p.x, s.y - p.y) < 130).length > 2), ...brain(g, p, goal) };
}
const BOTS = { kontra: kontraBot, zamek: castleBot, cegly: brickBot, kolejka: queueBot, walka: brawlBot, poscig: chaseBot, lot: flightBot, platforma: platBot, labirynt: mazeBot, czolgi: czolgiBot, kaczki: kaczkiBot, ring: ringBot, lemingi: lemingiBot };
const picks = [2, 0, 2, 0, 2, 0, 2];
// Argument: numer etapu (wszystkie jego poziomy) albo etap.poziom, np. 7.2
const only = process.argv.slice(2);
STAGES.forEach((s, stage) => {
  const names = GAMES.find(o => o.stage === stage && o.levels.length)?.levels || [s.name];
  names.forEach((name, level) => {
    if (only.length && !only.includes(String(stage)) && !only.includes(stage + '.' + level)) return;
    let wins = 0, ticks = 0, waves = 0; const stuck = [];
    const games = +process.env.GAMES || (s.mode === 'platforma' ? 3 : s.mode === 'zamek' ? 7 : 30); // bot platformówki symuluje przyszłość, więc jest wolny; bywa też, że sam utknie pod wieżą
    for (let n = 0; n < games; n++) {
      if (s.mode === 'zamek' && process.env.PART && n !== +process.env.PART) { wins++; continue; } // odcinki można puszczać równolegle
      let tries = s.mode === 'zamek' ? 3 : 1, g; while (tries--) { // po porażce w zamku wraca się do hydrantu
      g = newGame(stage, CAMPAIGN.includes(stage) && !level ? picks.slice(0, CAMPAIGN.indexOf(stage)) : [], 0, level, level + 1, +(process.env.TRUD ?? 1)); // TRUD=0..2: poziom trudności
      if (g.castle) tourStart(g, n);
      const late = []; // LAG: tyle klatek spóźnia się gracz; 12 to ludzki refleks
      for (let i = 0; i < (s.mode === 'platforma' ? 15000 : s.mode === 'zamek' ? 9000 : 60000) && g.state === 'play'; i++) {
        late.push(BOTS[s.mode](g, i)); update(g, late.length > (+process.env.LAG || 0) ? late.shift() : { ...NONE, hit: !!g.kontra?.pick });
        for (const it of g.items) assert(it.x > g.cam || g.locked, 'jedzenie uciekło za kamerę');
      }
      if (g.state === 'win') break;
      }
      if (!g.plat && !(stage === ENDLESS && g.wave > 40)) assert.notEqual(g.state, 'play', `${name}: gra utknęła w fali ${g.wave}`);
      if (g.plat && g.state !== 'win') stuck.push([g.castle ? g.castle.room + ' ' + g.tour : '', g.state, Math.round(g.player.x / TILE), Math.round(g.player.y / TILE), Math.round(g.player.hp)].join());
      wins += g.state === 'win'; ticks += g.t; waves += g.wave;
    }
    if (wins < games && process.env.STUCK) console.log('stanął w kaflu', stuck);
    console.log(`${stage}.${level} ${name}: bot wygrał ${wins}/${games}, średnio ${Math.round(ticks / games / 60)} s` + (waves ? `, fal ${(waves / games).toFixed(1)}` : ''));
    if (process.env.LAG) return;
    if (stage === ENDLESS) assert(wins === 0 && waves > 30);
    else assert(s.mode === 'zamek' ? wins === games : wins > 0, `${name}: nie da się przejść`);
  });
});
