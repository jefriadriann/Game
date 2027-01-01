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
  ["Bengkel", 14, -3, [["Bantu servis motor", 150, -70000, 0, -16]]],
  [
    "Bakso Mas",
    21,
    -3,
    [
      ["Bakso urat", 25, 18000, 60],
      ["Es jeruk", 10, 7000, 0, 0, 50],
    ],
  ],
  ["Toko Roti", -14, -3, [["Roti kelapa", 10, 8000, 30]]],
  ["Laundry", -21, -3, [["Setrika baju", 120, -50000, 0, -10]]],
  [
    "Pasar",
    -28,
    -3,
    [
      ["Bantu bongkar sayur", 90, -45000, 0, -10],
      ["Bubur ayam", 15, 10000, 42],
    ],
  ],
  ["Kios Buah", -35, -3, [["Jus jambu", 10, 9000, 12, 0, 45]]],
  [
    "Pujasera",
    -42,
    -3,
    [
      ["Soto Betawi", 25, 22000, 65],
      ["Cuci piring", 90, -40000, 0, -8],
    ],
  ],
  ["Kampus", 28, -3, [["Bantu acara kampus", 120, -55000, 0, -9]]],
  ["Pustaka", 35, -3, [["Jaga perpustakaan", 150, -60000, 0, -8]]],
  [
    "Kantin",
    42,
    -3,
    [
      ["Nasi uduk", 20, 13000, 50],
      ["Teh tawar", 5, 3000, 0, 0, 35],
    ],
  ],
  ["Florist", -21, 14, [["Rangkai buket", 90, -55000, 0, -7]]],
  [
    "Kedai Teh",
    0,
    14,
    [
      ["Teh melati", 10, 6000, 0, 5, 40],
      ["Pisang goreng", 15, 8000, 25],
    ],
  ],
  ["Studio", 21, 14, [["Foto produk", 90, -65000, 0, -8]]],
];
export const circuit = 91;
export function district(x, z = 0) {
  if (z > 14.5) return "Jl. Kenanga";
  if (z > 5) return "Taman Kota";
  return x < -24.5 ? "Pasar Pagi" : x > 24.5 ? "Area Kampus" : "Jl. Melati";
}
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
    if (due(g)) break;
    g.time++;
    s.Hunger -= 0.061;
    s.Water -= 0.048;
    s.Energy -= 0.035;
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
  if (g.time + m > agenda(g)) return "Ada agenda lebih dulu. Buka jurnal.";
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

export function upgrade(g) {
  if (
    ![1, 2].includes(g?.version) ||
    !g.o ||
    typeof g.o.birth !== "string" ||
    !Array.isArray(g.ledger) ||
    g.ledger.some(
      (row) =>
        !Array.isArray(row) ||
        typeof row[1] !== "string" ||
        !Number.isFinite(row[2]),
    ) ||
    (g.version === 2 &&
      ((g.room !== null &&
        (!Number.isInteger(g.room) || !places[g.room] || g.room === 3)) ||
        ![g.study, g.skill, g.stock, g.sari].every(Number.isFinite) ||
        [g.exam, g.shift, g.deadline].some(
          (t) => t != null && (!Number.isInteger(t) || t < g.time),
        ))) ||
    !g.done ||
    ![
      g.x,
      g.z,
      g.cash,
      g.time,
      ...Object.keys(fresh({}).stats).map((k) => g.stats?.[k]),
    ].every(Number.isFinite)
  )
    throw Error("Save rusak");
  if (g.version === 1)
    Object.assign(g, {
      version: 2,
      sari: 0,
      study: 0,
      skill: 0,
      stock: 0,
      room: null,
    });
  return g;
}
export const day = (g) => Math.floor(g.time / 1440);
export const open = (g) => g.time % 1440 >= 420 && g.time % 1440 < 1260;
export const agenda = (g) =>
  [g.exam, g.shift, g.deadline].filter(Boolean).sort((a, b) => a - b)[0];
export const due = (g) => agenda(g) <= g.time;
export const stamp = (t) =>
  "Hari " +
  (1 + Math.floor(t / 1440)) +
  " · " +
  String(Math.floor((t % 1440) / 60)).padStart(2, "0") +
  ":" +
  String(t % 60).padStart(2, "0");
export function activities(g, at) {
  const rows = [];
  function add(label, m, c, apply, energy = 0) {
    rows.push({
      label,
      m,
      c,
      run() {
        if (c > g.cash) return "Uang belum cukup.";
        if (energy > g.stats.Energy) return "Istirahat dulu di rumah.";
        if (!due(g) && g.time + m > agenda(g))
          return "Agenda lebih dulu. Buka jurnal untuk maju.";
        if (at === 1 && m && (g.time % 1440) + m > 1260)
          return "Warung tutup pukul 21.00.";
        const note = apply() || label;
        tick(g, m);
        g.cash -= c;
        g.stats.Energy -= energy;
        limit(g.stats);
        g.ledger.unshift([g.time, note, -c]);
        g.ledger.length = Math.min(100, g.ledger.length);
      },
    });
  }
  if (due(g)) {
    if (g.deadline === g.time) {
      add("Pesanan lewat tenggat", 0, 0, () => {
        delete g.deadline;
        g.sari--;
        return "Pesanan RW batal. Stok tersisa bisa dipakai lagi.";
      });
    } else if (g.exam === g.shift) {
      add("Batalkan shift · ikut ujian", 0, 0, () => {
        delete g.shift;
        g.sari--;
        return (g.memory = "Kamu batal jaga. Bu Sari minta kabar lebih awal.");
      });
      if (g.sari >= 2)
        add("Tukar shift ke 13.00", 0, 0, () => {
          g.shift += 300;
          return (g.memory = "Bu Sari menggantikanmu sampai siang.");
        });
      add("Tetap kerja · lewatkan ujian", 0, 0, () => {
        delete g.exam;
        return (g.memory = "Kamu menepati janji. Daftar ujian lagi di warung.");
      });
    } else if (g.exam === g.time) {
      for (const answer of [75000, 90000])
        add(
          "Margin 15 kotak @Rp5.000 = Rp" + answer.toLocaleString("id-ID"),
          90,
          0,
          () => {
            delete g.exam;
            g.pass =
              answer === 75000 && g.study >= (g.major === "Teknik" ? 2 : 1);
            return g.pass
              ? "Lulus seleksi " + g.major + "!"
              : "Belum lulus. Belajar lagi dan daftar ulang gratis.";
          },
        );
    } else {
      for (const fast of [false, true]) {
        const pay = fast ? 40000 + Math.min(2, g.skill) * 10000 : 60000;
        add(
          fast
            ? "Ringkas shift sesuai pengalaman"
            : g.skill
              ? "Layani antrean sarapan"
              : "Siapkan meja dan layani pembeli",
          120,
          -pay,
          () => {
            delete g.shift;
            g.skill++;
            g.sari++;
            return (g.memory =
              "Bu Sari ingat bantuanmu. Keahlian layanan naik.");
          },
          15,
        );
        if (!g.skill) break;
      }
      add("Izin tidak masuk", 0, 0, () => {
        delete g.shift;
        g.sari--;
        return (g.memory = "Bu Sari harus mencari pengganti.");
      });
    }
    return rows;
  }
  if (at === 0 || at === 1 || ["Kampus", "Pustaka"].includes(places[at]?.[0])) {
    add(
      "Belajar soal margin",
      60,
      0,
      () => {
        g.study++;
        return "Margin total = jumlah × laba per kotak. Latihan ke-" + g.study;
      },
      5,
    );
    if (!g.pass && !g.exam)
      for (const major of ["Bisnis", "Teknik"])
        add(
          "Daftar " + major + " · " + (major === "Teknik" ? 2 : 1) + " latihan",
          0,
          0,
          () => {
            g.major = major;
            g.exam = (day(g) + 1) * 1440 + 480;
            return "Ujian " + major + " besok pukul 08.00.";
          },
        );
    if (!g.gap)
      add("Gap year · kursus desain", 90, 30000, () => {
        g.gap = true;
        return "Portofolio siap. Cari proyek di Kopi Sore.";
      });
  }
  if (at === 2 && g.gap && g.project !== day(g))
    add(
      "Desain poster kopi",
      90,
      -80000,
      () => {
        g.project = day(g);
      },
      10,
    );
  if (at === 1) {
    if (!g.shift)
      add("Ambil shift besok 08.00 · Rp60.000", 0, 0, () => {
        g.shift = (day(g) + 1) * 1440 + 480;
      });
    if (g.chat !== day(g))
      add("Ngobrol dengan Bu Sari", 15, 0, () => {
        g.chat = day(g);
        g.sari++;
        return "Bu Sari cerita soal arisan RW. Relasi naik.";
      });
    if (g.skill && g.sari >= 2 && !g.recipe)
      add("Pelajari resep nasi kotak", 45, 0, () => {
        g.recipe = true;
      });
    if (g.recipe && !g.shop)
      add("Buka Warung Kenanga", 60, 200000, () => {
        g.shop = true;
      });
    if (g.shop && !g.deadline && g.order !== day(g)) {
      for (const accept of [true, false])
        add(
          accept ? "Terima 30 kotak · besok 18.00" : "Tolak pesanan RW",
          0,
          0,
          () => {
            g.order = day(g);
            if (accept) g.deadline = (day(g) + 1) * 1440 + 1080;
          },
        );
    }
    if (g.deadline) {
      if (g.stock < 30)
        add(
          "Belanja " + (30 - g.stock) + " porsi",
          45,
          10000 * (30 - g.stock),
          () => {
            g.stock = 30;
          },
        );
      else
        for (const help of [false, true])
          add(
            help ? "Kirim bersama Bu Sari" : "Masak dan kirim sendiri",
            help ? 60 : 150,
            help ? -390000 : -450000,
            () => {
              g.stock -= 30;
              delete g.deadline;
              if (help) g.sari++;
            },
            help ? 5 : 20,
          );
    }
  }
  return rows;
}
