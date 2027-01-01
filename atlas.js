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
const types = [
  "Hunian",
  "Kuliner",
  "Kuliner",
  "Rekreasi",
  "Jasa",
  "Kuliner",
  "Belanja",
  "Jasa",
  "Belanja",
  "Belanja",
  "Kuliner",
  "Pendidikan",
  "Pendidikan",
  "Kuliner",
  "Belanja",
  "Kuliner",
  "Jasa",
];
export function showMap(g, modal) {
  const x = g.room == null ? g.x : places[g.room][1],
    z = g.room == null ? g.z : places[g.room][2] + 3;
  const X = (a) => 50 + (100 * a) / circuit,
    Y = (b) => 31 + 2.625 * (b - 2);
  modal(
    "Peta Kenanga",
    `<div id=fullmap><div id=directory><input type=search id=search placeholder="Cari lokasi" aria-label="Cari lokasi"><div id=filters>${["Semua", ...new Set(types)].map((n) => "<button>" + n + "</button>").join("")}</div><div id=locations></div></div><div id=viewport><div id=route></div><div id=scrollMap><div id=illustration><svg viewBox="0 0 100 100" preserveAspectRatio=none><polyline id=pathline fill=none stroke="#00b58d" stroke-width="5" vector-effect="non-scaling-stroke"/></svg><b id=you style="left:${X(x)}%;top:${Y(z)}%"></b>${places.map(([name, a, b], i) => '<button data-pin="' + i + '" style="left:' + X(a) + "%;top:" + (b === -3 ? (Math.abs(a / 7) % 2 ? 11 : 23) : b === 7 ? 44 : 62) + '%">' + name + "</button>").join("")}</div></div><div id=maptools><button id=less>−</button><button id=centerMap>Posisi saya</button><button id=more>+</button></div></div></div>`,
  );
  const el = (id) => document.getElementById(id),
    scroll = el("scrollMap"),
    art = el("illustration");
  let type = "Semua",
    zoom = 1;
  function focus(a, b) {
    scroll.scrollTo({
      left: (art.offsetWidth * X(a)) / 100 - scroll.clientWidth / 2,
      top: (art.offsetHeight * Y(b)) / 100 - scroll.clientHeight / 2,
    });
  }
  function resize(follow = false) {
    art.style.width =
      Math.round(Math.max(scroll.clientWidth, 760) * zoom) + "px";
    if (follow && target >= 0) focus(...places[target].slice(1, 3));
    else focus(x, z);
  }
  function select(i) {
    target = target === i ? -1 : i;
    render();
    resize(true);
  }
  function render() {
    const query = el("search").value.trim().toLowerCase();
    const list = el("locations");
    list.replaceChildren();
    places.forEach(([name, a, b], i) => {
      const match =
        (type === "Semua" || types[i] === type) &&
        name.toLowerCase().includes(query);
      const pin = art.querySelector('[data-pin="' + i + '"]');
      pin.hidden = !match;
      pin.onclick = () => select(i);
      pin.setAttribute("aria-pressed", target === i);
      if (!match) return;
      const btn = document.createElement("button");
      btn.innerHTML =
        badge(buildings[i]) +
        "<div>" +
        name +
        "<small>" +
        types[i] +
        " · " +
        (b === 14 ? "Jl. Kenanga" : b === 7 ? "Taman" : "Jl. Melati") +
        "</small></div>";
      btn.setAttribute("aria-pressed", target === i);
      btn.onclick = () => select(i);
      list.append(btn);
    });
    if (!list.children.length) list.textContent = "Lokasi tidak ditemukan";
    for (const b of el("filters").children) {
      b.setAttribute("aria-pressed", type === b.textContent);
      b.onclick = () => {
        type = b.textContent;
        render();
      };
    }
    const points = [[x, z]];
    if (target >= 0) {
      const [, a, b] = places[target],
        start = z > 10 ? 18 : 2,
        end = b === 14 ? 18 : 2;
      points.push([x, start]);
      if (start !== end) {
        const [u, v] = [-31, -11, 11, 31]
          .map((k) => [k, k + Math.sign(k) * 3])
          .map((pair) => (start === 18 ? pair.reverse() : pair))
          .sort(
            ([p, q], [r, s]) =>
              Math.abs(p - x) +
              Math.abs(q - a) -
              Math.abs(r - x) -
              Math.abs(s - a),
          )[0];
        points.push([u, start], [v, end]);
      }
      points.push([a, end], [a, b === 7 ? 6 : b + 3]);
    }
    el("pathline").setAttribute(
      "points",
      points.map(([a, b]) => X(a) + "," + Y(b)).join(" "),
    );
    el("route").textContent =
      target < 0
        ? "Pilih lokasi untuk melihat rute"
        : "Tujuan · " + places[target][0] + "   —   pilih lagi untuk hapus";
  }
  el("search").oninput = render;
  let pan;
  scroll.onpointerdown = (e) => {
    if (e.pointerType === "mouse" && e.target.tagName !== "BUTTON") {
      scroll.setPointerCapture(e.pointerId);
      pan = [e.clientX, e.clientY, scroll.scrollLeft, scroll.scrollTop];
    }
  };
  scroll.onpointermove = (e) => {
    if (pan)
      scroll.scrollTo(pan[2] + pan[0] - e.clientX, pan[3] + pan[1] - e.clientY);
  };
  scroll.onlostpointercapture = () => (pan = null);
  el("centerMap").onclick = () => focus(x, z);
  el("more").onclick = () => {
    zoom = Math.min(2, zoom + 0.25);
    resize(true);
  };
  el("less").onclick = () => {
    zoom = Math.max(1, zoom - 0.25);
    resize(true);
  };
  render();
  resize(true);
}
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
export const artURL = (name) => files["./art/" + name + ".webp"];
