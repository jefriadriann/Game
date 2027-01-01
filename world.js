import { driveable } from "./drive.js";
import { artURL } from "./atlas.js";
const materials = new Map();
function surface(name, u, v, tint = "#ffffff") {
  const key = [name, u, v, tint].join();
  if (!materials.has(key)) {
    const map = new T.TextureLoader().load(artURL(name));
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(u, v);
    map.anisotropy = 4;
    materials.set(
      key,
      new T.MeshStandardMaterial({ map, color: tint, roughness: 0.94 }),
    );
  }
  return materials.get(key);
}
import * as T from "three";
import { box, ball, group, avatar } from "./model.js";
import { places, circuit } from "./sim.js";
export function lights(scene) {
  scene.add(new T.HemisphereLight(0xfffaff, 0xffddcd, 1.94));
  const sun = new T.DirectionalLight(0xfff1da, 2.17);
  sun.position.set(-6, 11, 6);
  scene.add(sun);
  const rim = new T.DirectionalLight(0xfff5cc, 2);
  rim.position.set(3, 4, -6);
  scene.add(rim);
  return sun;
}
const white = "#fff1cd",
  wood = "#864832",
  glass = "#386273";
function sign(p, name, x, y, z) {
  let canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 112;
  let ctx = canvas.getContext("2d");
  ctx.fillStyle = "#193b44";
  ctx.fillRect(0, 0, 512, 112);
  ctx.fillStyle = white;
  ctx.font = "bold 62px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(name, 256, 78);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  let m = new T.Mesh(
    new T.PlaneGeometry(3.6, 0.79),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
  );
  p.add(m);
  m.position.set(x, y, z);
}
function tree(p, x, z) {
  box(p, wood, x, 1.5, z, 0.36, 3, 0.36);
  for (let i = -1; i <= 1; i++)
    ball(
      p,
      ["#488865", "#77ae50", "#99c751"][i + 1],
      x + i * 0.73,
      3.46 - Math.abs(i) * 0.77,
      z + i * 0.25,
      1.29,
      1.43,
      1.23,
    );
}
export function town() {
  let p = new T.Scene();
  p.background = new T.Color("#aee3fa");
  p.fog = new T.FogExp2("#bce8fe", 0.033);
  let sun = lights(p);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -19,
    right: 19,
    top: 16,
    bottom: -16,
    far: 60,
  });
  sun.position.multiplyScalar(2);
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.025;
  box(p, surface("rumput_tanah", 50, 32), 0, -0.18, 0, 200, 0.3, 130);
  box(p, surface("aspal_gang", 45, 1), 0, -0.047, 2, 200, 0.1, 4.4);
  for (let x = -90; x < 91; x += 3) box(p, white, x, 0.01, 2, 1.5, 0.014, 0.09);
  for (let z of [-1, 5])
    box(p, surface("paving_bata", 70, 1), 0, -0.06, z, 200, 0.22, 1.77);
  for (let x = -90; x <= 90; x += 2)
    for (let z of [-0.28, 4.28])
      box(p, x % 4 ? white : glass, x, 0.07, z, 2, 0.14, 0.21);
  for (let i = 0; i < 7; i++)
    box(p, white, 0, 0.021, 0.4 + i * 0.53, 2, 0.02, 0.29);
  for (let i = -6; i <= 6; i++) {
    let a = group(p, i * 7, 0, -5.94),
      c = ["#6abda7", "#ffbf52", "#e97254"][Math.abs(i + 1) % 3];
    a.userData.facade = true;
    a.userData.origin = i * 7;
    if (i === -1) {
      for (let k = -5; k < 6; k++)
        if (Math.abs(k) > 1)
          box(a, white, k * 0.565, 0.49, 4.27, 0.44, 0.91, 0.14, 0.06);
      for (let j of [-1, 1]) box(a, wood, j * 2, 0.49, 4.2, 2.14, 0.12, 0.13);
    } else if (i === 0 || i === 1) {
      const counter = group(a, -1.94, 0, 3.83);
      box(counter, wood, 0, 0.59, 0, 1.92, 1.07, 0.73);
      box(counter, white, 0, 1.15, 0, 2.06, 0.12, 0.84);
      for (let k = -2; k <= 2; k++) {
        if (i === 0) {
          ball(counter, "white", k * 0.344, 1.24, 0, 0.17, 0.05, 0.17);
          ball(
            counter,
            k % 2 ? "#e55218" : "#95be34",
            k * 0.344,
            1.31,
            0,
            0.141,
            0.105,
            0.133,
          );
        } else {
          box(counter, white, k * 0.31, 1.37, 0, 0.19, 0.31, 0.19, 0.045);
          box(counter, wood, k * 0.31, 1.51, 0, 0.214, 0.066, 0.214, 0.028);
        }
      }
    }
    box(a, surface("plester_krem", 2, 1, c), 0, 1.9, 0, 6.34, 3.8, 5.8);
    for (let j of [-1, 1]) {
      box(a, white, j * 1.97, 1.55, 2.92, 1.65, 1.85, 0.14);
      box(a, glass, j * 1.97, 1.55, 3, 1.45, 1.66, 0.06);
      box(a, white, j * 1.97, 1.55, 3.06, 0.07, 1.68, 0.06);
      box(a, wood, j * 2.68, 0.324, 3.44, 0.56, 0.62, 0.59, 0.08);
      ball(a, "#569748", j * 2.68, 0.84, 3.44, 0.435, 0.49, 0.445);
      box(
        a,
        surface("genteng_terakota", 3, 2),
        0,
        4.32,
        j * 1.61,
        6.97,
        0.28,
        3.93,
      ).rotation.x = j * 0.39;
      for (let k = -7; k <= 7; k++)
        box(
          a,
          "#db6646",
          k * 0.46,
          4.445,
          j * 1.61,
          0.135,
          0.137,
          3.94,
        ).rotation.x = j * 0.39;
    }
    box(a, wood, 0, 1.32, 2.96, 1.59, 2.64, 0.15);
    box(a, glass, 0, 1.74, 3.05, 1.23, 1.36, 0.05);
    ball(a, white, 0.54, 1.1, 3.11, 0.086);
    for (let j = -6; j <= 6; j++) {
      let f = j % 2 ? white : c;
      box(a, f, j * 0.48, 2.96, 3.54, 0.48, 0.11, 1.49).rotation.x = 0.26;
      box(a, f, j * 0.48, 2.69, 4.24, 0.48, 0.31, 0.1, 0.048);
    }
    sign(
      a,
      places.find(([, x, z]) => x === i * 7 && z === -3)?.[0] || "Tutup",
      0,
      3.69,
      3.63,
    );
    tree(a, 3.56, 3.03);
    for (let z of [-16, 39])
      box(
        p,
        i % 2 ? "#eac49a" : "#89adc7",
        i * 7,
        0,
        z,
        6,
        14 + 10 * Math.cos(i * 7),
        6,
      );

    if (Math.abs(i) > 2 && Math.abs(i) <= 4) tree(p, i * 5, 6);
  }
  crossroads(p);
  sign(p, "Taman", 0, 1.6, 8);
  box(p, wood, 0, 0.8, 7.9, 0.18, 1.6, 0.2);
  for (let i of [-1, 1]) {
    box(p, wood, i * 4, 0.53, 7, 3, 0.16, 0.78);
    box(p, wood, i * 4, 0.98, 7.38, 3, 0.62, 0.14);
    for (let x of [-1, 1]) box(p, glass, i * 4 + x, 0.26, 7, 0.15, 0.52, 0.55);
  }
  for (let i of [-1, 1]) {
    let bike = group(p, i * 7, 0.055, 5.17);
    for (let j of [-1, 1]) {
      ball(bike, "#282737", j * 0.66, 0.29, 0, 0.29, 0.29, 0.119);
      ball(bike, "#abbbc5", j * 0.66, 0.29, 0, 0.166, 0.166, 0.126);
    }
    box(bike, "#bf3921", -0.367, 0.615, 0, 1.03, 0.44, 0.49, 0.19);
    box(bike, glass, -0.32, 0.874, 0, 0.99, 0.17, 0.475, 0.081);
    box(bike, "#ef593a", 0.545, 0.734, 0, 0.27, 0.81, 0.45, 0.12).rotation.z =
      0.33;
    box(bike, glass, 0.44, 1.137, 0, 0.093, 0.08, 0.788);
    ball(bike, white, 0.555, 1.081, 0, 0.152);
    let pole = group(p, i * 10.86, 0, -1.7);
    box(pole, glass, 0, 2.49, 0, 0.124, 5, 0.124);
    box(pole, glass, 0, 5, 0.52, 0.144, 0.145, 1.232);
    box(pole, white, 0, 4.94, 1, 0.44, 0.182, 0.63);
  }
  const npc = avatar(p, {
    hair: 3,
    dye: 0,
    skin: 1,
    face: 1,
    extra: 1,
    build: 1,
    color: 2,
    top: 3,
    bottom: 1,
  });
  npc.root.scale.setScalar(0.47);
  npc.root.position.set(1.6, 0.06, -1.86);
  npc.root.rotation.y = -0.56;
  const van = group(p, 0, 0, 2.95);
  box(van, "#43abb6", 0, 0.88, 0, 3.79, 1.44, 1.45, 0.23);
  box(van, glass, 0, 1.197, 0, 3.8, 0.571, 1.46, 0.148);
  for (let i of [-1, 1]) {
    box(van, white, 0, 0.817, i * 0.737, 3.57, 0.103, 0.023);
    for (let j of [-1, 1]) {
      ball(van, "#343440", 1.24 * i, 0.339, 0.674 * j, 0.34, 0.339, 0.153);
      box(van, "#ffb84f", 1.881 * i, 0.662, 0.49 * j, 0.06, 0.235, 0.245);
      box(van, "#43abb6", i * 0.755, 1.236, 0.73 * j, 0.118, 0.636, 0.051);
    }
  }
  for (const [x, label] of [
    [-24.5, "← Pasar"],
    [24.5, "Kampus →"],
  ]) {
    box(p, wood, x, 1, -1.9, 0.12, 2, 0.12);
    sign(p, label, x, 1.42, -1.45);
  }
  p.userData.sari = npc.root;
  p.userData.van = van;
  return p;
}
export function move(g, x, z) {
  if (g.room != null) {
    const dx = Math.abs(x - (g.room ? 80 : 40));
    if (
      dx < 4.05 &&
      Math.abs(z) < 3.05 &&
      !(dx < 2.45 && z < 0.05 && z > -2.05) &&
      !(g.room && dx < 1.5 && z <= -2.05)
    ) {
      g.x = x;
      g.z = z;
    }
    return;
  }
  if (z < -1.15 || z > 22.8) return;
  if (g.ride && !driveable(x, z, g.ride)) return;
  if (x >= circuit / 2) x -= circuit;
  else if (x < -circuit / 2) x += circuit;
  if (
    z > 9.2 &&
    z < 14.5 &&
    Math.abs(x - 21 * Math.round(x / 21)) < 3.5 &&
    Math.abs(x) < 26
  )
    return;
  if (Math.abs(z - 5.17) < 0.81 && Math.abs(Math.abs(x) - 7) < 1.43) return;
  if (
    Math.hypot(Math.abs(x) - 15, z - 6) < 0.6 ||
    Math.hypot(Math.abs(x) - 20, z - 6) < 0.6
  )
    return;
  if (
    (z > 6.11 && z < 8.06 && Math.abs(Math.abs(x) - 4) < 2.04) ||
    Math.hypot(z - 8, x) < 0.65
  )
    return;
  g.x = x;
  g.z = z;
}

export function interiors(scene) {
  for (const [id, [name]] of places.entries()) {
    if (id === 3) continue;
    const x = id ? 80 : 40;
    const room = group(scene, x, 0, 100);
    room.userData.interior = id;
    room.visible = false;
    box(
      room,
      surface(id === 0 || id === 2 ? "kayu_jati" : "keramik_teras", 3, 2),
      0,
      0,
      0,
      9,
      0.12,
      7,
    );
    for (let i = -4; i <= 4; i++)
      box(room, "#be8658", i, 0.064, 0, 0.018, 0.008, 7);
    box(
      room,
      id === 2 || id === 4 || id === 15
        ? surface("bata_merah", 3, 1)
        : surface(
            "plester_krem",
            3,
            1,
            ["#f6dfb3", "#d8edd1", "#e5c6af", "#f3dac1", "#bacfdf"][id % 5],
          ),
      0,
      1.6,
      -3.5,
      9,
      3.2,
      0.15,
    );
    for (const side of [-1, 1]) {
      box(room, "#46745c", 4.45 * side, 0.65, 0, 0.1, 1.3, 7);
      box(room, wood, side * 3, 0.36, 3.45, 3, 0.72, 0.1);
      box(room, "#77afb2", side * 3, 2, -3.38, 1.8, 1.4, 0.08);
      box(room, white, side * 3, 2, -3.3, 0.08, 1.4, 0.08);
    }
    sign(
      room,
      id === 0 ? "Rumah Raka" : id === 1 ? "Bu Sari" : name,
      0,
      2.45,
      -3.35,
    );
    box(room, "#ffca50", 0, 0.08, 2.8, 2.5, 0.04, 1);
    box(room, surface("kayu_jati", 2, 1), 0, 0.45, -1, 4, 0.85, 1.2);
    box(room, x === 40 ? "#609897" : white, 0, 0.94, -1, 4.1, 0.18, 1.3, 0.06);
    if (x === 40) box(room, white, -1.3, 1.12, -1, 0.7, 0.25, 1, 0.1);
    else furnish(room, name);
  }
}
function furnish(room, name) {
  const colors = ["#de6842", "#faab41", "#487565", "#417687"];
  for (const side of [-1, 1]) {
    box(room, wood, side * 3.05, 1, -3.18, 2.1, 0.12, 0.44);
    for (let j = 0; j < 5; j++)
      box(
        room,
        colors[j % 4],
        side * 3.05 - 0.68 + j * 0.34,
        1.27,
        -3.17,
        0.26,
        0.4,
        0.28,
      );
  }
  if (name === "Laundry" || name === "Bengkel" || name === "Studio") {
    for (let i of [-1, 1]) {
      const laundry = name === "Laundry";
      if (laundry || name === "Studio")
        box(
          room,
          laundry ? white : glass,
          i,
          1.55,
          -1,
          1.1,
          laundry ? 1.15 : 0.72,
          0.7,
          0.07,
        );
      ball(room, "#26363f", i, 1.56, -0.62, 0.43, 0.43, 0.15);
      ball(
        room,
        laundry ? "#93d9e6" : "#81939d",
        i,
        1.56,
        -0.49,
        0.27,
        0.27,
        0.06,
      );
    }
  } else if (["Kampus", "Pustaka"].includes(name)) {
    for (let j = 0; j < 9; j++)
      box(
        room,
        colors[j % 4],
        -1.65 + j * 0.22,
        1.34,
        -1,
        0.19,
        0.54 + 0.15 * (j % 2),
        0.42,
      );
    box(room, glass, 1, 1.49, -1, 1.2, 0.85, 0.12);
    box(room, "#aadfdc", 1, 1.5, -0.92, 1, 0.62, 0.03);
  } else if (["Kopi Sore", "Kedai Teh"].includes(name)) {
    box(room, glass, -1.15, 1.52, -1, 1.22, 0.93, 0.7, 0.08);
    box(room, "#abbcba", -1.15, 1.5, -0.62, 1, 0.31, 0.12);
    for (let i = 0; i < 4; i++) {
      box(room, white, 0.08 + i * 0.5, 1.25, -1, 0.33, 0.42, 0.34, 0.06);
      ball(room, wood, 0.08 + i * 0.5, 1.46, -1, 0.14, 0.015, 0.14);
    }
  } else {
    for (let i = -1; i <= 1; i++) {
      box(room, wood, i * 1.28, 1.12, -1, 1.14, 0.16, 0.91);
      for (let j = 0; j < 6; j++) {
        const x = i * 1.28 + ((j % 3) - 1) * 0.34,
          z = -1.19 + Math.floor(j / 3) * 0.38;
        if (name === "Florist")
          box(room, "#46745c", x, 1.46, z, 0.05, 0.57, 0.05);
        const bread = name === "Toko Roti";
        ball(
          room,
          bread ? "#c88036" : colors[(j + 2 + i) % 3],
          x,
          name === "Florist" ? 1.77 : 1.34,
          z,
          0.16,
          bread ? 0.1 : 0.17,
          0.17,
        );
      }
    }
  }
}
function crossroads(p) {
  const asphalt = surface("aspal_gang", 40, 1);
  box(p, "#e3c7aa", 0, -0.09, 18, 180, 0.24, 7.6);
  box(p, asphalt, 0, 0.04, 18, 180, 0.06, 4.6);
  for (let i = -80; i <= 80; i += 3)
    box(p, white, i, 0.078, 18, 1.45, 0.012, 0.11);
  for (const x of [-31, -11, 11, 31]) {
    const shift = Math.sign(x) * 3;
    const lane = group(p, x + shift / 2, 0, 10);
    lane.rotation.y = Math.atan2(shift, 16);
    box(lane, "#e3c7aa", 0, 0.04, 0, 6.1, 0.08, 12);
    box(lane, surface("aspal_gang", 1, 4), 0, 0.09, 0, 4.25, 0.016, 14.8);
    for (let j = -5; j <= 5; j += 2.5)
      box(lane, white, 0, 0.104, j, 0.1, 0.012, 1.25);
    for (let j = -2; j <= 2; j++)
      box(lane, white, j * 0.71, 0.105, -5.8, 0.4, 0.012, 1.15);
    for (const side of [-1, 1]) tree(lane, side * 4, 15);
  }
  for (const [name, x, z] of places) {
    if (z !== 14) continue;
    const a = group(p, x, 0, 12);
    a.userData.facade = true;
    a.userData.origin = x;
    a.userData.south = true;
    box(
      a,
      x === 0 ? "#eaaa55" : x < 0 ? "#6ea988" : "#5585a3",
      0,
      1.6,
      0,
      6.2,
      3.2,
      4,
    );
    box(a, "#a24f39", 0, 3.32, 0, 6.6, 0.32, 4.5);
    for (const j of [-1, 1])
      box(a, glass, j * 1.93, 1.55, 2.05, 1.6, 1.5, 0.15);
    box(a, wood, 0, 1.19, 2.05, 1.42, 2.38, 0.17);
    sign(a, name, 0, 2.95, 2.2);
  }
}
