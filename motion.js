import * as T from "three";
import { group, box, ball } from "./model.js";
const dark = "#263341",
  steel = "#bbd3cd",
  cream = "#fff1bf";
function rod(p, a, b, width, color) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b),
    mid = start.clone().lerp(end, 0.5);
  const m = box(
    p,
    color,
    mid.x,
    mid.y,
    mid.z,
    width,
    start.distanceTo(end),
    width,
  );
  m.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    end.sub(start).normalize(),
  );
}
function vehicle(scene, id) {
  const root = group(scene),
    wheels = [],
    car = id === 3,
    bike = id === 1,
    color = bike ? "#ef973a" : car ? "#11a697" : "#db4638";
  root.visible = false;
  const r = bike ? 0.34 : 0.29;
  for (const side of [-1, 1])
    for (const x of car ? [-0.72, 0.72] : [0]) {
      const w = group(root, x, r, side * (car ? 0.93 : 0.68));
      wheels.push(w);
      const tire = new T.Mesh(
        new T.TorusGeometry(
          r - (bike ? 0.035 : 0.08),
          bike ? 0.035 : 0.08,
          10,
          32,
        ),
        new T.MeshStandardMaterial({ color: dark }),
      );
      tire.rotation.y = Math.PI / 2;
      w.add(tire);
      for (let i = 0; i < 5; i++)
        box(
          w,
          steel,
          0,
          0,
          0,
          bike ? 0.018 : 0.12,
          bike ? 0.018 : 0.045,
          r * 1.8,
        ).rotation.x = (i * Math.PI) / 5;
      ball(w, dark, 0, 0, 0, 0.12, 0.07, 0.07);
    }
  if (car) {
    box(root, color, 0, 0.49, 0, 1.57, 0.48, 2.92, 0.16);
    box(root, color, 0, 0.79, 0.97, 1.51, 0.31, 0.97, 0.1);
    box(root, color, 0, 0.8, -1, 1.51, 0.36, 0.87, 0.09);
    box(root, dark, 0, 0.83, -0.43, 1.24, 0.71, 0.19, 0.09);
    for (const s of [-1, 1]) {
      box(root, color, s * 0.72, 0.86, 0, 0.13, 0.46, 1.32, 0.05);
      box(root, cream, s * 0.51, 0.69, 1.45, 0.34, 0.18, 0.06, 0.025);
      box(root, "#fb5042", s * 0.53, 0.71, -1.45, 0.33, 0.15, 0.055);
      rod(root, [s * 0.7, 0.93, 0.58], [s * 0.7, 1.41, 0.34], 0.06, steel);
    }
    box(root, steel, 0, 1.41, 0.34, 1.44, 0.05, 0.06);
    box(root, dark, 0, 0.57, 1.47, 0.58, 0.21, 0.04);
  } else {
    const frame = [
      [0, 0.37, -0.68],
      [0, 0.4, 0],
      [0, 0.89, -0.14],
      [0, 0.83, 0.48],
    ];
    for (const [a, b] of [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
      [1, 3],
    ])
      rod(root, frame[a], frame[b], bike ? 0.047 : 0.11, color);
    rod(root, [0, 0.3, 0.68], [0, 1.13, 0.4], 0.063, steel);
    box(root, dark, 0, 1.12, 0.4, 0.78, 0.068, 0.069, 0.025);
    box(root, dark, 0, 0.88, -0.15, 0.32, 0.11, bike ? 0.34 : 0.75, 0.05);
    if (!bike) {
      box(root, color, 0, 0.65, -0.12, 0.48, 0.37, 0.95, 0.14);
      box(root, color, 0, 0.86, 0.56, 0.45, 0.6, 0.28, 0.1);
      ball(root, cream, 0, 1.02, 0.73, 0.16, 0.13, 0.07);
      box(root, dark, 0.24, 0.36, -0.44, 0.16, 0.14, 0.65, 0.055);
    }
  }
  return { root, wheels, r };
}
export function motion(scene, p) {
  const fleet = [null, ...[1, 2, 3].map((id) => vehicle(scene, id))];
  const bowl = group(p.body, -0.55, 1.98, 0.79);
  ball(bowl, cream, 0, 0, 0, 0.42, 0.22, 0.42);
  ball(bowl, "white", 0, 0.16, 0, 0.35, 0.13, 0.35);
  for (let i = -1; i < 2; i++)
    ball(bowl, i ? "#c66b2c" : "#5f9542", i * 0.16, 0.26, 0, 0.11, 0.09, 0.13);
  const spoon = group(p.arms[1], 0, -0.85, 0);
  box(spoon, steel, -0.21, 0, 0, 0.56, 0.05, 0.06);
  ball(spoon, steel, -0.5, 0, 0, 0.16, 0.08, 0.12);
  const bite = ball(spoon, cream, -0.51, -0.06, 0, 0.13, 0.09, 0.1);
  const cup = group(p.arms[1], -0.16, -0.89, 0);
  box(cup, "#ef9f32", 0, 0, 0, 0.33, 0.5, 0.33, 0.1);
  box(cup, cream, 0, 0.25, 0, 0.37, 0.06, 0.37, 0.03);
  const book = group(p.body, 0, 1.96, 0.8);
  for (const s of [-1, 1])
    box(book, cream, s * 0.35, 0, 0, 0.72, 0.09, 0.82).rotation.z = s * 0.23;
  const limbs = [-1, 1].map((s) => {
    const hip = group(p.body, s * 0.31, 1.36, 0),
      knee = group(hip, 0, -0.62, 0);
    box(hip, dark, 0, -0.31, 0, 0.39, 0.75, 0.39, 0.13);
    box(knee, dark, 0, -0.29, 0, 0.35, 0.69, 0.36, 0.12);
    box(knee, cream, 0, -0.62, 0.09, 0.39, 0.21, 0.58, 0.09);
    return { hip, knee };
  });
  let action = "",
    elapsed = 0;
  return {
    get busy() {
      return !!action;
    },
    play(label) {
      action = /^Es |^Kopi susu|^Jus |^Teh |Drink/.test(label)
        ? "drink"
        : /Nasi |Bakso urat|Roti kelapa|Bubur|Soto|Pisang|breakfast/.test(label)
          ? "eat"
          : /Belajar|kursus|Margin|Desain/.test(label)
            ? "read"
            : /Sleep/.test(label)
              ? "sleep"
              : /Jog/.test(label)
                ? "jog"
                : "work";
      elapsed = 0;
    },
    pose(dt, id, walk) {
      if (action && (elapsed += dt) > (action === "eat" ? 3.2 : 2.2))
        action = "";
      const wave = (1 - Math.cos((elapsed * Math.PI * 2) / 1.6)) / 2;
      const eat = action === "eat",
        drink = action === "drink",
        sleep = action === "sleep";
      bowl.visible = spoon.visible = eat;
      cup.visible = drink;
      book.visible = action === "read";
      bite.visible = wave < 0.95;
      cup.rotation.x = 1.5 + 0.12 * wave;
      p.head.rotation.x = action ? (drink ? -0.19 * wave : 0.13 * wave) : 0;
      p.body.rotation.x = sleep ? -Math.PI / 2 : 0;
      if (action) p.root.rotation.y = 0.38;
      if (sleep) {
        p.root.position.y = 0.41;
        p.root.position.z += 1.2;
      }
      fleet.forEach((v, i) => {
        if (!v) return;
        v.root.visible = id === i;
        if (!v.root.visible) return;
        v.root.position.copy(p.root.position);
        v.root.position.y = 0.08;
        v.root.rotation.y = p.root.rotation.y;
        v.wheels.forEach((w) => (w.rotation.x = walk / (3 * v.r)));
      });
      if (id) p.root.position.y = id === 3 ? 0.08 : 0.32;
      p.legs.forEach((leg, i) => {
        const s = i ? 1 : -1,
          arm = p.arms[i],
          { hip, knee } = limbs[i];
        leg.visible = !id;
        hip.visible = !!id;
        const pedal = id === 1 ? s * Math.sin(walk * 1.4) : 0;
        hip.rotation.x = 1.35 + 0.42 * pedal;
        knee.rotation.x = -1.46 - 0.18 * pedal;
        arm.rotation.z = s * 0.212;
        if (id) {
          arm.rotation.x = -1.27;
          arm.rotation.z = -s * 0.18;
        }
        if (eat || drink) {
          arm.rotation.x = i ? -1.05 - wave * 1.28 : eat ? -1.41 : 0;
          arm.rotation.z = i ? -0.17 : 0.05;
        }
        if (action === "read") arm.rotation.x = -1.4;
        if (action === "work")
          arm.rotation.x = -1 + s * 0.55 * Math.sin(elapsed * 9);
        if (action === "jog") {
          leg.rotation.x = s * 0.77 * Math.sin(elapsed * 10);
          arm.rotation.x = -leg.rotation.x;
        }
      });
    },
  };
}
