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
import { upgrade, activities, agenda, due } from "./sim.js";
const play = (g, name, at = 1) => {
  const a = activities(g, due(g) ? null : at).find((a) =>
    a.label.startsWith(name),
  );
  assert.ok(a, name);
  assert.equal(a.run(), undefined);
};
for (const choice of ["Tetap", "Batalkan", "Tukar"])
  test("Konflik " + choice, () => {
    let g = upgrade(newLife());
    g.sari = 2;
    for (const n of ["Ambil", "Belajar", "Daftar Bisnis"]) play(g, n);
    tick(g, 3000);
    assert.equal(g.time, 1920);
    g = upgrade(structuredClone(g));
    play(g, choice);
    if (choice !== "Tetap") {
      play(g, "Margin");
      assert.ok(g.pass);
    }
    if (choice !== "Batalkan") {
      tick(g, 500);
      play(g, "Siapkan");
    }
    tick(g, 200);
    assert.equal(g.cash, choice === "Batalkan" ? 1000000 : 1060000);
    assert.equal(agenda(g), undefined);
  });
for (const route of ["Kirim", "Masak", "Tolak"])
  test("RW " + route, () => {
    let g = upgrade(newLife());
    Object.assign(g, { skill: 1, sari: 2 });
    for (const n of ["Pelajari", "Buka"]) play(g, n);
    if (route === "Tolak") play(g, route);
    else {
      play(g, "Terima");
      play(g, "Belanja");
      g = upgrade(structuredClone(g));
      play(g, route);
    }
    assert.equal(g.stock, 0);
    assert.equal(g.deadline, undefined);
    assert.equal(
      g.cash,
      { Kirim: 890000, Masak: 950000, Tolak: 800000 }[route],
    );
  });
test("energi rendah dan batas meja", () => {
  const g = upgrade(newLife());
  g.stats.Energy = 0;
  assert.ok(activities(g, 0)[0].run());
  Object.assign(g, { room: 0, x: 40, z: 1 });
  move(g, 40, -1);
  assert.equal(g.z, 1);
});
test("migrasi slot lama dan penolakan agenda rusak", () => {
  const legacy = newLife();
  act(legacy, places[1][3][0]);
  const g = upgrade(legacy);
  assert.equal(g.version, 2);
  assert.equal(g.cash, 985000);
  assert.equal(g.ledger.length, 1);
  assert.throws(() => upgrade({ ...g, exam: 10 }));
});
test("trotoar dari Kopi Sore sampai kedua ujung jalan", () => {
  const g = { x: 7, z: 0 };
  for (const target of [21, -21, 24, -24]) {
    const step = Math.sign(target - g.x) * 0.125;
    while (g.x !== target) {
      const x = g.x + step;
      move(g, x, 0);
      assert.equal(g.x, x);
    }
    assert.ok(
      places.some(([, x, z]) => x === target && z === -3) ||
        Math.abs(target) === 24,
    );
  }
  move(g, -24.1, 0);
  assert.equal(g.x, -24.1);
});

test("dua putaran dari palang Laundry ke dua arah", () => {
  for (const d of [-1, 1]) {
    const g = { x: -24, z: 2 };
    const seen = new Set();
    for (let i = 0; i < 91 * 8 * 2; i++) {
      move(g, g.x + d / 8, g.z);
      seen.add(g.x);
    }
    assert.equal(g.x, -24);
    for (const [, x] of places) assert.ok(seen.has(x));
  }
});
test("semua interior bisa dimuat ulang dan meja tidak tembus", () => {
  for (const [id] of places.entries()) {
    if (id === 3) continue;
    const g = upgrade(newLife());
    Object.assign(g, { room: id, x: id ? 80 : 40, z: 2.35 });
    const saved = upgrade(structuredClone(g));
    move(saved, g.x, 1);
    move(saved, g.x, -1);
    assert.equal(saved.z, 1);
  }
});
test("empat simpang menghubungkan kedua jalan", () => {
  for (const x of [-31, -11, 11, 31]) {
    const g = { x, z: 2 };
    for (let i = 1; i <= 64; i++) {
      move(g, x + (Math.sign(x) * 3 * i) / 64, 2 + i / 4);
      assert.equal(g.z, 2 + i / 4);
    }
  }
});
import { mount } from "./drive.js";
test("kendaraan hanya di jalan dan bisa diparkir", () => {
  for (const id of [1, 2, 3]) {
    const g = upgrade(newLife());
    assert.ok(mount(g, id));
    assert.equal(g.z, 2);
    move(g, 0, 2);
    assert.equal(g.x, 0);
    move(g, 0, 7);
    assert.equal(g.z, 2);
    assert.equal(upgrade(structuredClone(g)).ride, id);
    assert.ok(mount(g, 0));
    move(g, 0, 7);
    assert.equal(g.z, 7);
    assert.ok(!mount(g, id));
    g.room = 1;
    g.z = 1;
    assert.ok(!mount(g, id));
  }
});
test("kendaraan bisa melintasi keempat simpang", () => {
  for (const id of [1, 2, 3])
    for (const x of [-31, -11, 11, 31]) {
      const g = { x, z: 2, ride: id };
      for (let i = 1; i <= 128; i++) {
        move(g, x + (Math.sign(x) * 3 * i) / 128, g.z);
        move(g, g.x, 2 + i / 8);
        assert.equal(g.z, 2 + i / 8);
      }
    }
});
