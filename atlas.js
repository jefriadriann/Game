import { places, circuit } from "./sim.js";
const files = import.meta.env
  ? import.meta.glob("./art/*.webp", {
      eager: true,
      import: "default",
      query: "?inline",
    })
  : {};
const sheets =
  typeof Image === "undefined"
    ? []
    : Object.entries(files)
        .filter(([k]) => /\/\d\d_/.test(k))
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([, url]) => {
          const img = new Image();
          img.src = url;
          return img;
        });
const buildings = [
  [1, 1],
  [2, 2],
  [2, 3],
  [3, 15],
  [2, 6],
  [4, 3],
  [2, 15],
  [2, 4],
  [4, 12],
  [2, 13],
  [4, 16],
  [3, 1],
  [3, 2],
  [3, 3],
  [7, 7],
  [4, 15],
  [3, 16],
];
const detail = [
  [8, 1],
  [11, 2],
  [11, 7],
  [6, 8],
  [5, 2],
  [11, 3],
  [11, 6],
  [8, 9],
  [4, 12],
  [11, 12],
  [11, 1],
  [9, 1],
  [9, 3],
  [11, 4],
  [7, 7],
  [11, 8],
  [12, 1],
];
export function badge([sheet, n]) {
  return (
    '<i class="asset a' +
    sheet +
    '" style="background-position:' +
    (((n - 1) % 4) * 100) / 3 +
    "% " +
    (Math.floor((n - 1) / 4) * 100) / 3 +
    '%"></i>'
  );
}
export function artwork(i) {
  return (
    "<div class=artrow>" +
    [buildings[i], detail[i], [10, 1 + (i % 16)]].map(badge).join("") +
    "</div>"
  );
}
let last = "",
  target = -1;
export function initArt() {
  const style = document.createElement("style");
  style.textContent = sheets
    .map((s, i) => ".a" + (i + 1) + "{background-image:url(" + s.src + ")}")
    .join("");
  document.head.append(style);
}
export function drawMap(canvas, g, large = false) {
  const [x, z] =
    g.room == null ? [g.x, g.z] : [places[g.room][1], places[g.room][2] + 2];
  const key = [
    x.toFixed(1),
    z.toFixed(1),
    target,
    sheets.filter((s) => s.complete).length,
  ].join();
  if (!large && key === last) return;
  if (!large) last = key;
  const ctx = canvas.getContext("2d"),
    w = canvas.width,
    h = canvas.height,
    scale = large ? 10 : 12;
  const X = (a) => w / 2 + scale * (a - (large ? 0 : x)),
    Y = (b) => h / 2 + scale * (b - (large ? 10 : z));
  ctx.fillStyle = "#bdd8a3";
  ctx.fillRect(0, 0, w, h);
  for (const width of [6, 4]) {
    ctx.lineWidth = width * scale;
    ctx.strokeStyle = width === 6 ? "#fff2d1" : "#e6cba1";
    ctx.beginPath();
    for (const row of [2, 18]) {
      ctx.moveTo(0, Y(row));
      ctx.lineTo(w, Y(row));
    }
    for (const offset of [-circuit, 0, circuit])
      for (const a of [-31, -11, 11, 31]) {
        ctx.moveTo(X(a + offset), Y(2));
        ctx.lineTo(X(a + offset + Math.sign(a) * 3), Y(18));
      }
    ctx.stroke();
  }
  function tile([sheet, n], a, b, size) {
    const img = sheets[sheet - 1],
      d = img.naturalWidth / 4;
    if (!d) return;
    ctx.drawImage(
      img,
      ((n - 1) % 4) * d,
      Math.floor((n - 1) / 4) * d,
      d,
      d,
      X(a) - size / 2,
      Y(b) - size / 2,
      size,
      size,
    );
  }
  for (const off of large ? [0] : [-circuit, 0, circuit]) {
    for (const a of [-40, -26, -6, 6, 26, 40]) tile([7, 2], a + off, 10, 36);
    places.forEach(([, a, b], i) => {
      if (X(a + off) < -45 || X(a + off) > w + 45) return;
      tile(
        buildings[i],
        a + off,
        b === 14 ? 12 : b,
        i === 3 ? 32 : large ? 58 : 64,
      );
      if (large || target === i) {
        ctx.fillStyle = target === i ? "#bb451d" : "#174f41";
        ctx.beginPath();
        ctx.arc(X(a + off), Y(b === 14 ? 14 : b - 2.7), 13, 0, 7);
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.font = "bold 16px sans-serif";
        ctx.fillText(i + 1, X(a + off), Y(b === 14 ? 14 : b - 2.7) + 5);
      }
    });
  }
  if (!large && target >= 0) {
    const [, tx, tz] = places[target];
    const dx = ((tx - x + circuit * 1.5) % circuit) - circuit / 2,
      dz = tz - z;
    const ratio = Math.max(
      Math.abs(dx * scale) / (w / 2 - 28),
      Math.abs(dz * scale) / (h / 2 - 28),
    );
    if (ratio > 1) {
      ctx.save();
      ctx.translate(w / 2 + (dx * scale) / ratio, h / 2 + (dz * scale) / ratio);
      ctx.rotate(Math.atan2(dz, dx));
      ctx.fillStyle = "#bd431b";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "white";
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(-16, 16);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-16, -16);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.fillStyle = "#186ce9";
  ctx.strokeStyle = "white";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(X(x), Y(z), 12, 0, 7);
  ctx.fill();
  ctx.stroke();
}
export function showMap(g, modal) {
  modal(
    "Peta Kenanga",
    "<canvas id=fullmap width=980 height=400></canvas><p id=route></p><div id=locations>" +
      places
        .map(
          ([name], i) =>
            "<button>" +
            badge(buildings[i]) +
            (i + 1) +
            ". " +
            name +
            "</button>",
        )
        .join("") +
      "</div>",
  );
  const c = document.querySelector("#fullmap");
  c.closest("dialog").scrollTop = 0;
  function refresh() {
    drawMap(c, g, true);
    document.querySelector("#route").textContent =
      "● Posisi kamu   ·   " +
      (target < 0
        ? "Pilih lokasi untuk menandai peta"
        : places[target][0] +
          " · " +
          (places[target][2] === 14
            ? "Jl. Kenanga"
            : target === 3
              ? "Taman Kota"
              : "Jl. Melati") +
          " · ketuk lagi untuk hapus");
    document.querySelectorAll("#locations button").forEach((b, i) => {
      b.setAttribute("aria-pressed", target === i);
      b.onclick = () => {
        target = target === i ? -1 : i;
        refresh();
      };
    });
  }
  refresh();
  Promise.allSettled(sheets.map((s) => s.decode())).then(() => {
    if (c.isConnected) refresh();
  });
}
export const artURL = (name) => files["./art/" + name + ".webp"];
export function gallery(modal) {
  const labels = [
    "Rumah",
    "Toko",
    "Kampus dan fasilitas umum",
    "Gerobak",
    "Kendaraan",
    "Jalan",
    "Tanaman",
    "Interior rumah",
    "Interior usaha",
    "Warga",
    "Makanan",
    "Perlengkapan",
  ];
  const images = [
    ...sheets.map((s) => s.src),
    ...[
      "rumah_keluarga_hero",
      "swizzle_cart_hero",
      "pemain_pria_hero",
      "pemain_wanita_hero",
    ].map(artURL),
  ];
  labels.push(
    "Rumah keluarga",
    "Gerobak Swizzle",
    "Karakter pria",
    "Karakter wanita",
  );
  modal(
    "Galeri Kenanga",
    '<select aria-label="Koleksi" id=collection>' +
      labels.map((n) => "<option>" + n + "</option>").join("") +
      "</select><img id=sheet>",
  );
  const menu = document.querySelector("#collection"),
    img = document.querySelector("#sheet");
  menu.onchange = () => {
    img.src = images[menu.selectedIndex];
    img.alt = menu.value;
  };
  menu.onchange();
  menu.closest("dialog").scrollTop = 0;
}
