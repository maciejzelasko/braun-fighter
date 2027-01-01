// node test.js
const assert = require('node:assert');
const fs = require('node:fs');
// Pliki gry to zwykłe skrypty przeglądarki ze wspólnym zakresem, więc sklejam je tak samo.
const src = ['logic.js', 'ride.js'].map(f => fs.readFileSync(`${__dirname}/${f}`, 'utf8')).join('\n');
const { newGame, update, fighter, LASER_COST, STAGES, ENDLESS } = new Function(`${src}; return { newGame, update, fighter, LASER_COST, STAGES, ENDLESS };`)();
const NONE = { x: 0, y: 0, hit: false, laser: false, jump: false, foam: false };
const run = (g, n, inp = NONE) => { while (n--) update(g, inp); };
const arena = (...foes) => { const g = newGame(); g.locked = true; g.foes = foes; return g; };

// Język: polski tylko dla polskiej przeglądarki, a każdy napis w grze ma tłumaczenie.
{
  const read = f => fs.readFileSync(`${__dirname}/${f}`, 'utf8');
  const lang = language => new Function('navigator', `${read('lang.js')}; return { LANG, EN, tr };`)({ language });
  for (const [l, want] of [['pl', 'pl'], ['pl-PL', 'pl'], ['en-US', 'en'], ['de', 'en'], [undefined, 'en']]) assert.equal(lang(l).LANG, want);
  assert.equal(lang('pl').tr('PAUZA'), 'PAUZA');
  const { EN } = lang('en'), same = ['BRAUN', 'FIGHTER', 'LASER', 'ESC - MENU', 'ETS', 'ZUS', 'PIT', 'CIT', 'VAT'];
  const used = ['logic.js', 'ride.js', 'sprites.js', 'scenes.js', 'game.js'].flatMap(f => read(f).match(/'[^'\n]*'/g)).map(s => s.slice(1, -1)).filter(s => /\p{Lu}{2,}/u.test(s) && !/\p{Ll}{3}/u.test(s));
  assert.deepEqual([...new Set(used)].filter(s => !(s in EN) && !same.includes(s)), []);
  assert.deepEqual(Object.keys(EN).filter(s => !used.includes(s)), [], 'zbędne tłumaczenia');
}
// Laser przebija cały rząd z przodu, kosztuje energię, nie rusza tych z tyłu ani z innego rzędu.
{
  const a = fighter('marszalek', 200, 222), b = fighter('marszalek', 400, 222), back = fighter('marszalek', 20, 222), off = fighter('marszalek', 300, 260);
  const g = arena(a, b, back, off);
  update(g, { ...NONE, laser: true });
  assert(g.energy < 100 - LASER_COST + 1);
  run(g, 12);
  assert(a.hp < a.maxHp && b.hp < b.maxHp);
  assert(back.hp === back.maxHp && off.hp === off.maxHp);
}
// Bez energii laser nie odpala.
{ const g = arena(fighter('marszalek', 400, 222)); g.energy = 5; update(g, { ...NONE, laser: true }); assert.notEqual(g.player.state, 'laser'); }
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
  const f = fighter('marszalek', 120, 222), g = arena(f);
  update(g, { ...NONE, jump: true, x: 1 });
  run(g, 8);
  update(g, { ...NONE, hit: true });
  run(g, 25);
  assert.equal(f.hp, f.maxHp - 14);
}
// Piana: oślepia grupę i przerywa cios, nie zabija, nie działa za plecami, kończy się i odnawia.
{
  const a = fighter('eurokrata', 130, 222), b = fighter('komisarz', 170, 226), back = fighter('marszalek', 20, 222), g = arena(a, b, back);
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
// Granatnik: wybuch rani gracza i wrogów obok, skok ratuje, piana przerywa odliczanie.
for (const save of ['nic', 'skok', 'piana']) {
  const f = fighter('granatnik', 100, 222), o = fighter('marszalek', 140, 230), g = arena(f, o);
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
// Ulepszenia się sumują.
{ const g = newGame(2, [2, 2, 0]); assert(g.player.maxHp === 150 && g.perks.gasnica === 1); }
// Płonący budżet: bez gaszenia przepada.
{ const g = newGame(3); g.player.safe = 1e9; run(g, 3600); assert(g.state === 'over' && g.budget === 0); }

// --- boty: każdy etap da się przejść, żaden się nie zacina ---
function brawlBot(g, i) {
  const p = g.player, inp = { ...NONE };
  const fire = STAGES[g.stage].budget && g.foam > 40 && g.bins.filter(b => b.fire).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  if (p.state === 'foam' && g.foam > 0 && g.bins.some(b => b.fire && (b.x - p.x) * p.face > 0 && Math.abs(b.x - p.x) < 150 && Math.abs(b.y - p.y) < 18)) return { ...NONE, foam: true };
  const f = g.foes.filter(f => f.hp > 0).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  const goal = fire || f || g.items[0];
  if (g.shots.some(s => Math.abs(s.x - p.x) < 50 && (p.x - s.x) * s.vx > 0)) inp.jump = true;
  if (!goal) { inp.x = g.locked ? 0 : 1; return inp; }
  const dx = goal.x - p.x, dy = goal.y - p.y;
  if (Math.abs(dy) > 5) inp.y = Math.sign(dy);
  if (goal === fire) {
    if (Math.abs(dx) > 120 || Math.sign(dx) !== p.face) inp.x = Math.sign(dx) || 1;
    else if (Math.abs(dx) < 15) inp.x = -Math.sign(dx) || 1;
    else if (Math.abs(dy) < 14) inp.foam = true;
    return inp;
  }
  if (!f || Math.abs(dx) > 52 || Math.sign(dx) !== p.face) inp.x = Math.sign(dx);
  else if (Math.abs(dy) < 14) inp.hit = i % 8 === 0;
  if (f && Math.abs(dy) < 8 && Math.sign(dx) === p.face) inp.laser = g.energy > 60;
  return inp;
}
function chaseBot(g) {
  const p = g.player, r = g.ride, inp = { ...NONE, x: r.boss ? Math.sign(Math.round((80 - p.x) / 4)) : 0 };
  for (const o of r.objs) {
    const d = o.x - p.x;
    if (!o.hp && o.dmg && d > 0 && d < 62) inp.jump = true;
    if (o.hp && !o.back && d > 0 && d < 92 && o.y > GROUND_Y - 90) inp.hit = true;
  }
  if (r.boss && r.boss.x < 210) inp.hit = true;
  inp.laser = !!r.boss && g.energy > 50;
  return inp;
}
const GROUND_Y = 232;
function flightBot(g) {
  const p = g.player, r = g.ride, inp = { ...NONE, hitHeld: true };
  const threat = r.objs.filter(o => o.dmg && o.x > p.x - 20 && o.x < p.x + 90 && Math.abs(o.y - o.h / 2 - p.y) < o.h / 2 + 24).sort((a, b) => a.x - b.x)[0];
  const target = r.boss || r.objs.find(o => o.hp && o.kind !== 'kula' && o.x > p.x + 60);
  if (threat) inp.y = threat.y - threat.h / 2 > p.y ? -1 : 1;
  else if (target) inp.y = Math.abs(target.y - target.h / 2 - p.y) > 6 ? Math.sign(target.y - target.h / 2 - p.y) : 0;
  inp.laser = !!r.boss && g.energy > 50;
  return inp;
}
const BOTS = { walka: brawlBot, poscig: chaseBot, lot: flightBot };
const picks = [2, 0, 2, 0, 2];
STAGES.forEach((s, stage) => {
  let wins = 0, ticks = 0, waves = 0;
  for (let n = 0; n < 40; n++) {
    const g = newGame(stage, picks.slice(0, stage));
    for (let i = 0; i < 60000 && g.state === 'play'; i++) {
      update(g, BOTS[s.mode](g, i));
      for (const it of g.items) assert(it.x > g.cam || g.locked, 'jedzenie uciekło za kamerę');
    }
    assert.notEqual(g.state, 'play', `${s.name}: gra utknęła w fali ${g.wave}`);
    wins += g.state === 'win'; ticks += g.t; waves += g.wave;
  }
  if (stage === ENDLESS) assert(wins === 0 && waves > 40);
  else assert(wins > 0, `${s.name}: nie da się przejść`);
  console.log(`${s.name}: bot wygrał ${wins}/40, średnio ${Math.round(ticks / 40 / 60)} s, fal ${(waves / 40).toFixed(1)}`);
});
