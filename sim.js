export const places = [
  [
    "Rumah",
    -7,
    -3,
    [
      ["Sleep", 480, 0, 0, 86],
      ["Shower", 20, 0, 0, 4, 0, 80],
      ["Drink water", 5, 0, 0, 0, 75],
      ["Family breakfast", 30, 0, 42],
    ],
  ],
  [
    "Warung Sari",
    0,
    -3,
    [
      ["Nasi ayam", 25, 15000, 55],
      ["Es teh", 10, 5000, 0, 0, 45],
      ["Bantu Bu Sari", 120, -40000, 0, -12],
    ],
  ],
  [
    "Kopi Sore",
    7,
    -3,
    [
      ["Barista shift", 240, -95000, 0, -24],
      ["Kopi susu", 15, 18000, 4, 15, 18],
      ["Chat with Aji", 30, 0],
    ],
  ],
  [
    "Taman",
    0,
    7,
    [
      ["Jog", 45, 0, -5, -13],
      ["Meet neighbors", 30, 0],
    ],
  ],
];
export function fresh(o) {
  return {
    version: 1,
    o,
    x: -6,
    z: 0,
    time: 480,
    cash: 1000000,
    stats: {
      Hunger: 52,
      Energy: 85,
      Water: 70,
      Hygiene: 80,
      Social: 60,
      Mood: 78,
      Fitness: 50,
      Health: 95,
      Stress: 10,
    },
    ledger: [],
    done: {},
    friends: 0,
  };
}
export function age(g) {
  let date = new Date(Date.UTC(2026, 6, 1) + g.time * 60000);
  return (
    date.getUTCFullYear() -
    Number(g.o.birth.slice(0, 4)) -
    (date.toISOString().slice(5, 10) < g.o.birth.slice(5))
  );
}
function limit(s) {
  for (const k in s) s[k] = Math.max(0, Math.min(100, s[k]));
}
export function tick(g, minutes) {
  let s = g.stats;
  for (let j = 0; j < minutes; j++) {
    g.time++;
    s.Hunger -= 0.061;
    s.Water -= 0.079;
    s.Energy -= 0.059;
    s.Hygiene -= 0.038;
    s.Social -= 0.022;
    if (Math.min(s.Hunger, s.Water, s.Energy) < 15) {
      s.Health -= 0.028;
      s.Mood -= 0.037;
      s.Stress += 0.028;
    } else if (s.Hygiene > 35) s.Health += 0.004;
    limit(s);
  }
}
export function act(g, [name, m, c, f = 0, e = 0, w = 0, h = 0]) {
  let s = g.stats,
    day = Math.floor(g.time / 1440),
    hour = (g.time % 1440) / 60;
  if (c > g.cash) return "Not enough money";
  if ((c < 0 || name === "Family breakfast") && g.done[name] === day)
    return "Come back tomorrow";
  if (c < 0 && (hour < 7 || hour + m / 60 > 21))
    return "Shifts must fit between 07:00 and 21:00";
  if (e < 0 && s.Energy < 10 - e) return "Rest first";
  if (name === "Family breakfast" && hour >= 11)
    return "Breakfast ends at 11:00";
  if (c < 0 || name === "Family breakfast") g.done[name] = day;
  tick(g, m);
  g.cash -= c;
  s.Hunger += f;
  s.Energy += e;
  s.Water += w;
  s.Hygiene += h;
  if (name === "Sleep") {
    s.Stress -= 35;
    s.Health += 8;
  }
  if (c < 0) {
    s.Stress += 12;
    s.Social += 8;
  }
  if (name === "Jog") {
    s.Fitness += 5;
    s.Stress -= 10;
  }
  if (/Chat|Meet/.test(name)) {
    s.Social += 35;
    s.Mood += 15;
    g.friends++;
  }
  limit(s);
  g.ledger.unshift([g.time, name, -c]);
  g.ledger.length = Math.min(80, g.ledger.length);
}
