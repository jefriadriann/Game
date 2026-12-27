import test from "node:test";
import assert from "node:assert/strict";
import { fresh, act, tick, places, age } from "./sim.js";
import { move } from "./world.js";
const newLife = () => fresh({ birth: "2009-03-17" });
test("Depok origin, birthday and minute ticks", () => {
  let g = newLife();
  assert.deepEqual([age(g), g.cash, g.x, g.time], [17, 1000000, -6, 480]);
  tick(g, 60);
  assert.equal(g.time, 540);
  tick(g, 259 * 1440);
  assert.equal(age(g), 18);
});
test("meal changes fullness, elapsed time, wallet and ledger together", () => {
  let g = newLife(),
    meal = places[1][3][0];
  act(g, meal);
  assert.deepEqual(
    [g.stats.Hunger, g.cash, g.time, g.ledger.length],
    [100, 985000, 505, 1],
  );
  g.cash = 0;
  const before = structuredClone(g);
  assert.ok(act(g, meal));
  assert.deepEqual(g, before);
});
test("shift pays once and respects hours", () => {
  let g = newLife(),
    shift = places[2][3][0];
  act(g, shift);
  assert.equal(g.cash, 1095000);
  assert.ok(act(g, shift));
  tick(g, 720);
  assert.ok(act(g, shift));
  assert.equal(g.cash, 1095000);
});
test("movement stops at buildings, benches and bikes", () => {
  let g = newLife();
  move(g, 0, -3);
  move(g, 4, 7);
  move(g, 7, 5);
  assert.equal(g.x, -6);
  move(g, 0, 0);
  assert.equal(g.x, 0);
});
