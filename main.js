import { connectMusic, settings as musicSettings } from "./music.js";
import logo from "./dayfolk.png";
import { motion } from "./motion.js";
import { mount, names } from "./drive.js";
let animator;
function rides() {
  if (g.room != null || dlg.open || animator.busy) return;
  if (g.ride) {
    mount(g, 0);
    persist();
    hud();
    notice("Turun · berjalan ke pintu untuk masuk");
    return;
  }
  modal(
    "Kendaraan",
    "<p>Naik dari tepi jalan. Gunakan WASD, panah atau joystick. Tekan V untuk turun.</p>" +
      names
        .slice(1)
        .map(
          (n, i) =>
            "<button class=action>" +
            n +
            "<span>" +
            ["Santai", "Cepat", "Paling cepat"][i] +
            "</span></button>",
        )
        .join("") +
      "<p id=roadHint></p>",
  );
  dlg.querySelectorAll(".action").forEach(
    (btn, i) =>
      (btn.onclick = () => {
        if (!mount(g, i + 1)) {
          $("#roadHint").textContent = "Dekati jalan dulu.";
          return;
        }
        player.root.rotation.y = Math.PI / 2;
        dlg.close();
        persist();
        hud();
        notice(names[g.ride] + " · V untuk turun");
      }),
  );
}
import { gallery, artwork, initArt, drawMap, showMap } from "./atlas.js";
import { upgrade, open, agenda, due, stamp, activities } from "./sim.js";
import { interiors } from "./world.js";
import "./style.css";
import * as T from "three";
import {
  Dices,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Scissors,
  Smile,
  PersonStanding,
  Shirt,
  Glasses,
  Check,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
  Settings2,
  X,
  Pause,
  Play,
  Smartphone,
  MapPin,
  CircleUserRound,
  Sun,
  RotateCcw,
  Wallet,
  NotebookText,
} from "lucide";
import { avatar, skin, dyes, colors, box } from "./model.js";
import { lights, town, move } from "./world.js";
import { fresh, tick, act, places, age, circuit, district } from "./sim.js";
import { openSave, save } from "./save.js";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dlg = $("dialog"),
  canvas = $("canvas");
const icon = (i, w = 22) =>
  '<svg width="' +
  w +
  '" height="' +
  w +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">' +
  i
    .map(
      ([t, a]) =>
        "<" +
        t +
        " " +
        Object.entries(a)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("") +
  "</svg>";
let timer,
  audio,
  sound = true;
function notice(s) {
  $("#notice").textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#notice").textContent = ""), 2800);
}
const bindMusic = connectMusic(notice);
function clickTone() {
  if (!sound) return;
  audio ??= new AudioContext();
  let osc = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime;
  osc.frequency.value = 550;
  osc.frequency.exponentialRampToValueAtTime(840, t + 0.085);
  gain.gain.value = 0.045;
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(t + 0.13);
}
document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest("button")) clickTone();
  },
  true,
);
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
const studio = new T.Scene(),
  cam = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 60),
  gameCam = new T.PerspectiveCamera(48, 1, 0.1, 100);
lights(studio);
const stand = new T.Mesh(
  new T.CylinderGeometry(1.92, 1.88, 0.139, 80),
  new T.MeshStandardMaterial({ color: "#ffefcf" }),
);
studio.add(stand);
stand.position.y = -0.074;
const shade = document.createElement("canvas");
shade.width = shade.height = 128;
let ctx = shade.getContext("2d"),
  grad = ctx.createRadialGradient(64, 64, 1, 64, 64, 64);
grad.addColorStop(0, "#532913aa");
grad.addColorStop(1, "#71301800");
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 128, 128);
let shadow = new T.Mesh(
  new T.PlaneGeometry(2.55, 1.59),
  new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shade),
    transparent: true,
  }),
);
shadow.rotation.x = -Math.PI / 2;
studio.add(shadow);
let o = {
  hair: 0,
  dye: 1,
  skin: 2,
  face: 0,
  build: 0,
  top: 0,
  color: 0,
  bottom: 0,
  extra: 0,
  name: "Raka",
  birth: "2009-03-17",
  path: "Explore",
};
let player,
  tab = 0,
  zoom = false,
  angle = -0.16,
  world,
  g,
  stored,
  speed = 1,
  near,
  walk = 0,
  drag,
  joy = [0, 0],
  keys = {},
  elapsed = 0;
const tabs = [
  [
    "Hair",
    Scissors,
    "Hairstyle",
    "hair",
    ["Sweep", "Bob", "Cloud", "Buns", "Long", "Buzz cut"],
    "Hair color",
    "dye",
    dyes,
  ],
  [
    "Face",
    Smile,
    "Face shape",
    "face",
    ["Soft", "Oval", "Square"],
    "Skin tone",
    "skin",
    skin,
  ],
  [
    "Body",
    PersonStanding,
    "Body type",
    "build",
    ["Regular", "Slim", "Broad"],
    "Skin tone",
    "skin",
    skin,
  ],
  [
    "Outfit",
    Shirt,
    "Top",
    "top",
    ["Hoodie", "Tee", "Varsity", "Stripes"],
    "Fabric color",
    "color",
    colors,
  ],
  [
    "Extras",
    Glasses,
    "Accessories",
    "extra",
    ["None", "Glasses", "Studs", "Headset"],
  ],
];
function rebuild() {
  if (player) player.root.removeFromParent();
  player = avatar(g ? world : studio, o);
}
function frameCamera(c, w, h, y, tilt = 0.13) {
  Object.assign(c, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
  c.position.set(0, y + tilt * 12, 12);
  c.lookAt(0, y, 0);
  c.updateProjectionMatrix();
}
const thumbs = new Map();
function portrait(k, v) {
  const opts = { ...o, [k]: v };
  const key = k + JSON.stringify(opts);
  if (thumbs.has(key)) return thumbs.get(key);
  let model = avatar(studio, opts),
    face = ["hair", "face", "extra"].includes(k);
  model.root.rotation.y = -0.16;
  frameCamera(
    cam,
    face ? 2.59 : 4.87,
    face ? 2.22 : 4.2,
    face ? 3.17 : 2.21,
    0.046,
  );
  renderer.render(studio, cam);
  const data = canvas.toDataURL();
  model.root.removeFromParent();
  if (thumbs.size > 100) thumbs.clear();
  thumbs.set(key, data);
  return data;
}
function choices() {
  let [, , title, k, labels, label, prop, palette] = tabs[tab];
  player.root.visible = stand.visible = shadow.visible = false;
  renderer.setSize(184, 158, false);
  $("#options").innerHTML =
    "<h3>" +
    title +
    "</h3><section>" +
    labels
      .map(
        (l, i) =>
          '<button aria-label="' +
          l +
          '" title="' +
          l +
          '" data-opt="' +
          i +
          '" class="' +
          (o[k] === i ? "selected" : "") +
          '"><img src="' +
          portrait(k, i) +
          '">' +
          (o[k] === i ? "<b>" + icon(Check, 14) + "</b>" : "") +
          "</button>",
      )
      .join("") +
    "</section>" +
    (palette
      ? "<h3>" +
        label +
        '</h3><div class="row palette">' +
        palette
          .map(
            (v, i) =>
              '<button aria-label="' +
              label +
              " " +
              (i + 1) +
              '" data-color="' +
              i +
              '" style="background:' +
              v +
              '" class="' +
              (o[prop] === i ? "chosen" : "") +
              '"></button>',
          )
          .join("") +
        "</div>"
      : "") +
    (tab === 3
      ? "<h3>Bottoms</h3><div class=row>" +
        ["Cargo", "Denim", "Khaki", "Black"]
          .map(
            (l, i) =>
              '<button class="' +
              (o.bottom === i ? "active" : "") +
              '" data-pants="' +
              i +
              '">' +
              l +
              "</button>",
          )
          .join("") +
        "</div>"
      : "");
  player.root.visible = stand.visible = shadow.visible = true;
  resize();
  $("#options").onclick = (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    let d = b.dataset;
    if (d.opt != null) o[k] = +d.opt;
    if (d.color != null) o[prop] = +d.color;
    if (d.pants != null) o.bottom = +d.pants;
    rebuild();
    choices();
  };
}
function resize() {
  let w = canvas.clientWidth,
    h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  let span = zoom ? 3.05 : Math.max(5.56, (4.3 * h) / w);
  frameCamera(
    cam,
    (span * w) / h,
    span,
    zoom ? 2.93 : 2.04,
    zoom ? 0.045 : 0.155,
  );
  gameCam.aspect = w / h;
  gameCam.updateProjectionMatrix();
}
onresize = resize;
function modal(title, body) {
  dlg.innerHTML =
    '<div class="row spread"><h2>' +
    title +
    '</h2><button id=close aria-label="Close">' +
    icon(X) +
    "</button></div>" +
    body;
  if (!dlg.open) dlg.showModal();
  $("#close").onclick = () => dlg.close();
  keys = {};
  joy = [0, 0];
  drag = null;
}
function creator() {
  main.innerHTML =
    '<header><img id=brand alt="Dayfolk" src="' +
    logo +
    '"><div class=row>' +
    (stored
      ? "<button id=resume>Lanjutkan " + icon(Play, 16) + "</button>"
      : "") +
    '<button id=audio aria-label="Efek suara">' +
    icon(Volume2) +
    '</button><button id=settings aria-label="Pengaturan musik dan grafis">' +
    icon(Settings2) +
    '</button></div></header><div id=tools class=row><button aria-label="Turn left">' +
    icon(ChevronLeft) +
    '</button><button aria-label="Randomize">' +
    icon(Dices) +
    '</button><button aria-label="Zoom">' +
    icon(ZoomIn) +
    '</button><button aria-label="Turn right">' +
    icon(ChevronRight) +
    '</button></div><article><div class="row spread"><h1>Create character</h1><small>01 / 02</small></div><nav>' +
    tabs
      .map(
        ([name, i], n) =>
          '<button class="' +
          (n === tab ? "active" : "") +
          '">' +
          icon(i, 25) +
          name +
          "</button>",
      )
      .join("") +
    "</nav><div id=options></div><button id=next class=primary>Next " +
    icon(ArrowRight) +
    "</button></article>";
  rebuild();
  choices();
  document.querySelectorAll("nav button").forEach(
    (b, i) =>
      (b.onclick = () => {
        $("nav .active").className = "";
        b.className = "active";
        tab = i;
        choices();
      }),
  );
  $("#tools").onclick = (e) => {
    let i = [...$("#tools").children].indexOf(e.target.closest("button"));
    if (i === 0 || i === 3) angle += i === 0 ? -0.785 : 0.785;
    if (i === 1) {
      for (let [k, n] of Object.entries({
        hair: 6,
        dye: 8,
        skin: 6,
        face: 3,
        build: 3,
        top: 4,
        color: 8,
        bottom: 4,
        extra: 4,
      }))
        o[k] = Math.floor(Math.random() * n);
      rebuild();
      choices();
    }
    if (i === 2) {
      zoom = !zoom;
      $("#tools").children[2].innerHTML = icon(zoom ? ZoomOut : ZoomIn);
      resize();
    }
  };
  $("#audio").onclick = (e) => {
    sound = !sound;
    notice(sound ? "Efek suara aktif" : "Efek suara mati");
    e.currentTarget.innerHTML = icon(sound ? Volume2 : VolumeX);
  };
  $("#settings").onclick = () => {
    modal(
      "Settings",
      musicSettings() +
        "<p>Drag to rotate • Dice to shuffle</p><button id=quality>Switch graphics quality</button><button id=reset>Reset look</button>",
    );
    bindMusic();
    $("#quality").onclick = () => {
      renderer.setPixelRatio(
        renderer.getPixelRatio() === 0.8
          ? Math.min(devicePixelRatio, 1.7)
          : 0.8,
      );
      choices();
      dlg.close();
    };
    $("#reset").onclick = () => location.reload();
  };
  if (broken.length) notice("Slot rusak tetap disimpan. Gunakan slot baru.");
  if (stored)
    $("#resume").onclick = () => {
      modal(
        "Lanjutkan",
        saves
          .map(
            (life, i) =>
              "<button class=action>Slot " +
              (i + 1) +
              " · " +
              stamp(life.time) +
              " · " +
              money(life.cash) +
              "</button>",
          )
          .join(""),
      );
      dlg.querySelectorAll(".action").forEach(
        (b, i) =>
          (b.onclick = () => {
            dlg.close();
            start(saves[i]);
          }),
      );
    };
  $("#next").onclick = () => {
    modal(
      "Your story · 02 / 02",
      '<p>Depok · 1 July 2026 · Age 17<br>Baru lulus SMA. Tinggal di rumah keluarga dengan Rp1.000.000.</p><form><label>Name<input maxlength=20 required pattern=".*\\S.*" value="Raka"></label><label>Birthday<input type=date required min="2008-07-02" max="2009-07-01" value="2009-03-17"></label><label>First goal<select><option>Explore</option><option>Find work</option><option>Get fit</option></select></label><button class=primary>' +
        (stored ? "Mulai di slot baru" : "Mulai hidup") +
        icon(ArrowRight) +
        "</button></form>",
    );
    $("form").onsubmit = (e) => {
      e.preventDefault();
      let f = e.target.elements;
      o.name = f[0].value.trim();
      o.birth = f[1].value;
      o.path = f[2].value;
      dlg.close();
      start({
        ...upgrade(fresh(o)),
        slot: crypto.randomUUID(),
        room: 0,
        x: 40,
        z: 2.65,
      });
    };
  };
}
const money = (n) => "Rp" + n.toLocaleString("id-ID");
function persist() {
  if (g) save(g).catch(() => notice("Save failed • check browser storage"));
}
function phone() {
  const morning = Math.floor(g.time / 1440) * 1440 + 420;
  const target = agenda(g) || (morning > g.time ? morning : morning + 1440);
  const mapX = g.room == null ? g.x : places[g.room][1],
    mapZ = g.room == null ? g.z : places[g.room][2] + 2;

  modal(
    "Jurnal",
    "<p id=profile></p><p>" +
      schedule() +
      "</p><button id=skip>Maju ke " +
      stamp(target) +
      " · " +
      (target - g.time) +
      " mnt · Rp0</button><button id=manual>Simpan</button><button id=gallery>Galeri Kenanga</button><p>Menunggu mengurangi kebutuhan. Tidur dulu di rumah untuk memulihkan energi.</p><p>" +
      (g.pass ? "Lulus " + g.major : "Belajar di rumah atau warung") +
      " · Relasi Bu Sari " +
      g.sari +
      "</p><p>" +
      {
        Explore: "Kenalan sama tetangga di Taman.",
        "Find work": "Coba shift barista di Kopi Sore.",
        "Get fit": "Mulai jogging di Taman.",
      }[o.path] +
      "</p>" +
      Object.entries(g.stats)
        .map(
          ([k, v]) =>
            '<div class="row spread">' +
            k +
            '<meter value="' +
            v +
            '" max=100></meter>' +
            Math.round(v) +
            "</div>",
        )
        .join("") +
      '<h3>Peta jalan · Depok</h3><div class=map><svg aria-hidden=true viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 22H100 M0 79H100 M16 22L13 79 M38 22L35 79 M62 22L65 79 M84 22L87 79" stroke="#fff7df" stroke-width="3"/></svg><div class=road>Pasar ↔ Laundry ↔ Melati ↔ Bakso ↔ Kampus</div><b style=left:' +
      ((mapX + circuit / 2) / circuit) * 100 +
      "%;top:" +
      (mapZ + 4) * 3.6 +
      "%>●</b>Florist · Kedai Teh · Studio</div><button id=exit>Simpan & keluar</button><h3>Riwayat</h3>" +
      g.ledger
        .slice(0, 10)
        .map(
          ([t, n, c]) =>
            "<p>Hari " +
            (1 + Math.floor(t / 1440)) +
            " · " +
            String(n).replaceAll("<", "&lt;") +
            " " +
            (c ? money(c) : "") +
            "</p>",
        )
        .join(""),
  );
  $("#gallery").onclick = () => gallery(modal);
  $("#manual").onclick = () =>
    save(g)
      .then(() => ($("#manual").textContent = "Tersimpan"))
      .catch(() => notice("Gagal menyimpan"));
  $("#skip").onclick = () => {
    tick(g, target - g.time);
    persist();
    hud();
    dlg.close();
    if (due(g)) plan(null);
  };
  $("#profile").textContent =
    o.name + " · " + age(g) + " tahun · " + g.friends + " percakapan";
  $("#exit").onclick = async () => {
    try {
      await save(g);
      location.reload();
    } catch {
      notice("Save failed");
    }
  };
}
let gameZoom = 1;
const exitDoor = ["Keluar"],
  saves = [],
  broken = [];
function travel(room) {
  const old = g.room;
  g.room = room;
  g.x = room == null ? places[old][1] : room ? 80 : 40;
  g.z = room == null ? places[old][2] + 3 : 2.35;
  angle = 0;
  near = null;
  persist();
  hud();
  notice(
    room == null
      ? district(g.x, g.z) + " · Lihat simpang di peta (P)"
      : "Dekati meja · keluar lewat karpet kuning",
  );
}
function schedule() {
  return (
    [
      ["Ujian " + g.major, g.exam],
      ["Shift Rp60.000", g.shift],
      ["Pesanan RW", g.deadline],
    ]
      .filter((r) => r[1])
      .map(([n, t]) => n + " · " + stamp(t))
      .join("<br>") || "Belum ada agenda"
  );
}
function plan(at) {
  const pending = due(g);
  const rows = activities(g, at);
  const title = pending
    ? g.deadline === g.time
      ? "Tenggat RW"
      : g.shift === g.exam
        ? "Jadwal bentrok"
        : g.exam === g.time
          ? "Ujian " + g.major
          : "Shift Bu Sari"
    : at === 1
      ? "Rencana Hidup"
      : places[at][0];
  const menu = pending ? [] : places[at][3];
  const options = [
    ...rows,
    ...menu.map((a) => ({
      label: a[0],
      m: a[1],
      c: a[2],
      run: () =>
        at === 1 && (g.time % 1440) + a[1] > 1260
          ? "Tutup pukul 21.00"
          : act(g, a),
    })),
  ];
  modal(
    title,
    (pending ? "" : artwork(at)) +
      "<p>" +
      schedule() +
      "</p><p>Latihan " +
      g.study +
      " · Relasi " +
      g.sari +
      " · Layanan " +
      g.skill +
      " · Energi " +
      Math.round(g.stats.Energy) +
      "</p>" +
      (at === 1 && !pending
        ? "<p>Bu Sari · " +
          (g.memory ||
            "“Mau bantu besok pagi? Kalau sudah akrab, kita bisa tukar jam.”") +
          "</p><p>" +
          (g.shop
            ? "Warung Kenanga · Stok " +
              g.stock +
              "/30 · Modal Rp300.000 · Laba sendiri Rp150.000 atau bagi hasil Rp90.000"
            : "Resep perlu 1 shift dan 2 relasi. Modal usaha Rp200.000.") +
          "</p>"
        : "") +
      "<p id=result role=status></p>" +
      options
        .map(
          ({ label, m, c }) =>
            "<button class=action>" +
            label +
            "<span>" +
            m +
            " mnt " +
            (c ? money(-c) : "") +
            "</span></button>",
        )
        .join(""),
  );
  $("#close").hidden = pending;
  dlg.oncancel = (e) => {
    if (due(g)) e.preventDefault();
  };
  dlg.scrollTop = 0;
  dlg.querySelectorAll(".action").forEach(
    (b, i) =>
      (b.onclick = () => {
        const err = options[i].run();
        if (err) {
          $("#result").textContent = err;
          $("#result").scrollIntoView();
          return;
        }
        persist();
        hud();
        if (due(g)) plan(null);
        else {
          dlg.close();
          if (options[i].m > 0) {
            animator.play(options[i].label);
            document.body.classList.add("performing");
            angle = 0;
          }
          notice(g.ledger[0][1]);
        }
      }),
  );
}
function interact() {
  if (dlg.open || animator.busy) return;
  if (g.ride) return rides();
  if (!near) return;
  if (near === exitDoor) return travel(null);
  const i = places.indexOf(near);
  if (i === 1 && !open(g))
    return notice("Buka 07.00–21.00 · P untuk maju waktu");
  if (i !== 3 && g.room == null) return travel(i);
  plan(i);
}
function hud() {
  $("#ride").hidden = g.room != null;
  $("#ride").textContent = g.ride
    ? "V · Turun " + names[g.ride]
    : "V · Kendaraan";

  $("#loc").textContent =
    g.room == null ? district(g.x, g.z) : places[g.room][0];
  world.userData.sari.visible = open(g) && g.room === 1;
  world.userData.sari.position.set(
    g.time % 1440 < 720 ? 79.3 : 80.7,
    0.08,
    97.52,
  );

  const date = new Date(Date.UTC(2026, 6, 1) + g.time * 60000);
  $("#date").textContent = date.toLocaleString("id-ID", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  $("#cash").textContent = money(g.cash);
  $("#stats").innerHTML = ["Hunger", "Energy", "Water"]
    .map(
      (k) =>
        "<div>" +
        { Hunger: "Kenyang", Energy: "Energi", Water: "Air" }[k] +
        ' <meter value="' +
        g.stats[k] +
        '" max=100 low=25 high=65 optimum=90></meter></div>',
    )
    .join("");
  const h = (g.time % 1440) / 60;
  canvas.style.filter =
    h < 6 || h >= 19
      ? "brightness(.57) hue-rotate(16deg)"
      : h > 16
        ? "sepia(.28)"
        : "";
}
function start(data) {
  g = data;
  if (g.room != null || ![1, 2, 3].includes(g.ride)) g.ride = 0;
  if (g.room == null && g.z < -1.15) g.z = 0;
  o = g.o;
  world = town();
  interiors(world);
  angle = 0;
  rebuild();
  player.root.scale.setScalar(0.51);
  animator = motion(world, player);
  renderer.shadowMap.enabled = innerWidth > 950;
  renderer.shadowMap.type = T.PCFShadowMap;
  document.body.className = "playing";
  main.innerHTML =
    '<header><div class="pill row">' +
    icon(MapPin, 17) +
    " <span id=loc></span><span id=date></span></div><div class=row><div class=pill id=cash></div><button id=speed>1×</button><button id=pause aria-label=Pause>" +
    icon(Pause) +
    "</button><button id=phone aria-label=Jurnal>" +
    icon(Smartphone) +
    "</button></div></header><aside id=stats></aside><button id=miniBtn aria-label='Peta Kenanga (M)'><canvas id=mini width=420 height=260></canvas><span>Peta · M</span></button><button id=music aria-label='Musik' title='Musik'>♫</button><button id=ride></button><button id=gameZoom>Zoom</button><div id=stick><b></b></div><button id=use class=primary></button>";
  initArt();
  $("#music").onclick = () => {
    modal("Musik", musicSettings());
    bindMusic();
  };
  $("#ride").onclick = rides;
  $("#miniBtn").onclick = () => showMap(g, modal);
  $("#gameZoom").onclick = () =>
    (gameZoom = gameZoom === 1 ? 0.78 : gameZoom === 0.78 ? 1.2 : 1);
  $("#use").onclick = interact;
  $("#phone").onclick = phone;
  $("#speed").onclick = (e) => {
    speed = speed === 1 ? 4 : speed === 4 ? 12 : 1;
    e.currentTarget.textContent = speed + "×";
    $("#pause").innerHTML = icon(Pause);
  };
  $("#pause").onclick = (e) => {
    speed = speed ? 0 : 1;
    $("#speed").textContent = speed + "×";
    e.currentTarget.innerHTML = icon(speed ? Pause : Play);
  };
  const stick = $("#stick");
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId);
    joystick(e);
  };
  function joystick(e) {
    let r = stick.getBoundingClientRect(),
      x = e.clientX - r.x - r.width / 2,
      y = e.clientY - r.y - r.height / 2,
      len = Math.max(34, Math.hypot(x, y));
    joy = [x / len, y / len];
    stick.firstChild.style.transform =
      "translate(" + joy[0] * 34 + "px," + joy[1] * 34 + "px)";
  }
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) joystick(e);
  };
  stick.onlostpointercapture = () => {
    joy = [0, 0];
    stick.firstChild.style.transform = "";
  };
  resize();
  hud();
  persist();
  setInterval(persist, 5000);
  if (due(g)) plan(null);
  notice("WASD atau ↑ ← ↓ → untuk jalan · E untuk interaksi");
}
canvas.onpointerdown = (e) => {
  drag = e.clientX;
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (drag !== null && drag !== undefined) {
    angle += (e.clientX - drag) * (g ? -0.009 : 0.014);
    drag = e.clientX;
  }
};
canvas.onlostpointercapture = () => (drag = null);
onkeydown = (e) => {
  if (
    e.code === "KeyM" &&
    !e.repeat &&
    g &&
    dlg.open &&
    $("#fullmap") &&
    e.target.tagName !== "INPUT"
  ) {
    dlg.close();
    return;
  }
  if (!g || dlg.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code.startsWith("Arrow")) e.preventDefault();
  if (e.repeat) return;
  keys[e.code] = 1;
  if (e.code === "KeyE") interact();
  if (e.code === "KeyP") phone();
  if (e.code === "KeyV") rides();
  if (e.code === "KeyM") showMap(g, modal);
};
onkeyup = (e) => delete keys[e.code];
onblur = () => (keys = {});
onpagehide = persist;
let last = performance.now(),
  traffic = -21;
document.onvisibilitychange = () => {
  last = performance.now();
  keys = {};
  persist();
};
function draw(now) {
  const delta = Math.max(0, (now - last) / 1000),
    dt = Math.min(0.16, delta);
  last = now;
  if (!g) {
    player.root.rotation.y = angle;
    player.head.rotation.z = 0.026 * Math.sin(now * 0.0017);
    player.body.position.y = 0.012 * Math.sin(now * 0.002);
    renderer.render(studio, cam);
  } else {
    let moving = false;
    if (!animator.busy && speed && !dlg.open && !document.hidden) {
      traffic = ((traffic + dt * 4 + 22) % 44) - 22;
      elapsed += delta * speed;
      if (elapsed >= 1) {
        tick(g, Math.floor(elapsed));
        elapsed %= 1;
        if (due(g)) {
          persist();
          plan(null);
        }
        hud();
      }
      let x =
          joy[0] +
          (keys.KeyD || keys.ArrowRight || 0) -
          (keys.KeyA || keys.ArrowLeft || 0),
        z =
          joy[1] +
          (keys.KeyS || keys.ArrowDown || 0) -
          (keys.KeyW || keys.ArrowUp || 0);
      if (Math.hypot(x, z) > 0.1) {
        const startX = g.x,
          startZ = g.z;
        let a = Math.atan2(x, z) + angle,
          run = !g.ride && keys.ShiftLeft && g.stats.Energy > 10,
          d = dt * (g.ride ? [0, 6.5, 9, 12][g.ride] : run ? 6 : 3.5);

        if (g.ride && Math.abs(Math.sin(a)) < 0.08 && g.z >= 2 && g.z <= 18) {
          const lane = [11, 31].find(
            (n) => Math.abs(Math.abs(g.x) - n - ((g.z - 2) * 3) / 16) < 1.85,
          );
          if (lane) a += Math.sign(g.x) * Math.atan2(3, 16);
        }
        for (let n = 0; n < 12; n++) {
          move(g, g.x + (Math.sin(a) * d) / 12, g.z);
          move(g, g.x, g.z + (Math.cos(a) * d) / 12);
        }
        player.root.rotation.y = a;
        const dx = Math.abs(g.x - startX);
        const traveled = Math.hypot(Math.min(dx, circuit - dx), g.z - startZ);
        if (g.room == null && district(startX, startZ) !== district(g.x, g.z)) {
          hud();
          persist();
          notice(district(g.x, g.z));
        }
        moving = traveled > 0.0001;
        if (run) g.stats.Energy = Math.max(0, g.stats.Energy - traveled / 6);
        walk += traveled * 3;
      }
    }
    let stride = moving && !g.ride ? Math.sin(walk) * 0.47 : 0;
    player.legs.forEach((l, i) => {
      l.rotation.x = i ? stride : -stride;
      player.arms[i].rotation.x = -l.rotation.x;
    });
    const renderZ = g.room == null ? g.z : g.z + 100;
    player.root.position.set(g.x, 0.08 + Math.abs(stride) * 0.11, renderZ);
    animator.pose(
      !dlg.open && !document.hidden && speed ? dt : 0,
      g.ride,
      walk,
    );
    document.body.classList.toggle("performing", animator.busy);
    world.userData.van.position.x = traffic;
    world.userData.van.visible =
      Math.abs(traffic - g.x) > 2.6 || Math.abs(g.z - 2.95) > 1.3;
    const outside = g.room == null;
    const distance =
      (animator.busy ? 0.55 : g.ride ? 1.56 : outside ? 1.32 : 1) *
      (animator.busy ? 1 : gameZoom) *
      (gameCam.aspect < 1 ? 9 : 7.5);
    gameCam.position.set(
      g.x + Math.sin(angle) * distance,
      animator.busy ? 2.45 : g.ride ? 11 : outside ? 9 : 5.45,
      renderZ + Math.cos(angle) * distance,
    );
    gameCam.lookAt(g.x, animator.busy ? 1.04 : outside ? 0.75 : 1.37, renderZ);
    for (const node of world.children)
      if (node.userData.interior != null)
        node.visible = node.userData.interior === g.room;
      else if (node.userData.facade) {
        const origin = node.userData.origin;
        node.position.x =
          origin + circuit * Math.round((g.x - origin) / circuit);
        node.visible =
          outside &&
          Math.abs(node.position.x - g.x) < 30 &&
          (Math.abs(node.position.x - g.x) > 7.6 ||
            (node.userData.south
              ? g.z >= 14.5
                ? gameCam.position.z > 14
                : gameCam.position.z < 9.5
              : gameCam.position.z > -2.75));
      }
    const place =
      g.room != null
        ? Math.abs(g.x - (g.room ? 80 : 40)) < 1.8
          ? g.z > 2
            ? exitDoor
            : g.z < 1.65
              ? places[g.room]
              : null
          : null
        : places.find(
            ([, x, z]) =>
              (z !== 14 || g.z > 14.4) &&
              Math.hypot(g.x - x, g.z - z) < (z === 14 ? 4.65 : 3.55),
          );
    if (
      place !== near ||
      !$("#use").textContent ||
      $("#use").dataset.ride !== String(g.ride)
    ) {
      $("#use").dataset.ride = String(g.ride);
      near = place;
      $("#use").textContent = g.ride
        ? "E · Turun"
        : near
          ? "E · " + (outside && near !== places[3] ? "Masuk " : "") + near[0]
          : "Dekati meja / pintu";
      $("#use").disabled = !g.ride && !near;
    }
    if (!dlg.open) {
      drawMap($("#mini"), g);
      renderer.render(world, gameCam);
    }
  }
  requestAnimationFrame(draw);
}
openSave()
  .then((data) => {
    for (const life of data) {
      try {
        saves.push(upgrade(life));
      } catch {
        broken.push(life);
      }
    }
    stored = saves.length;
  })
  .catch(() => notice("Storage unavailable"))
  .finally(() => {
    creator();
    requestAnimationFrame(draw);
  });
