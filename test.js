// node test.js
const assert = require('node:assert');
const { newGame, update, fighter, LASER_COST, WAVES } = require('./logic.js');
const NONE = { x: 0, y: 0, hit: false, laser: false, jump: false, foam: false };
const run = (g, n, inp = NONE) => { while (n--) update(g, inp); };
const arena = (...foes) => { const g = newGame(); g.locked = true; g.foes = foes; return g; };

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
// Bierny gracz przegrywa, prosty bot przechodzi całą grę.
{
  const g = newGame();
  for (let i = 0; i < 20000 && g.state === 'play'; i++) update(g, { ...NONE, x: g.locked ? 0 : 1 });
  assert.equal(g.state, 'over');
}
let wins = 0, ticks = 0;
for (let n = 0; n < 40; n++) {
  const g = newGame();
  for (let i = 0; i < 60000 && g.state === 'play'; i++) {
    const p = g.player, inp = { ...NONE };
    const f = g.foes.filter(f => f.hp > 0).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    const goal = f || g.items[0];
    if (!goal) inp.x = 1;
    else {
      const dx = goal.x - p.x, dy = goal.y - p.y;
      if (Math.abs(dy) > 5) inp.y = Math.sign(dy);
      if (!f || Math.abs(dx) > 52 || Math.sign(dx) !== p.face) inp.x = Math.sign(dx);
      else if (Math.abs(dy) < 14) inp.hit = i % 8 === 0;
      if (f && Math.abs(dy) < 8 && Math.sign(dx) === p.face) inp.laser = g.energy > 60;
    }
    update(g, inp);
    for (const it of g.items) assert(it.x > g.cam || g.wave && g.locked, 'jedzenie uciekło za kamerę');
  }
  assert.notEqual(g.state, 'play', `gra utknęła w fali ${g.wave}`);
  if (g.state === 'win') { wins++; assert.equal(g.wave, WAVES.length); }
  ticks += g.t;
}
assert(wins > 0, 'gry nie da się przejść');
console.log(`OK, bot wygrał ${wins}/40, średnio ${Math.round(ticks / 40 / 60)} s`);
