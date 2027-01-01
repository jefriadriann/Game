import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const sphere = new T.SphereGeometry(1, 24, 16),
  boxes = new Map(),
  mats = new Map();
export function group(p, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
}
function mesh(p, geo, c, x, y, z) {
  if (!c.isMaterial && !mats.has(c))
    mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.85 }));
  const m = new T.Mesh(geo, c.isMaterial ? c : mats.get(c));
  m.position.set(x, y, z);
  p.add(m);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function ball(p, c, x, y, z, a, b = a, d = a) {
  const m = mesh(p, sphere, c, x, y, z);
  m.scale.set(a, b, d);
  return m;
}
export function box(p, c, x, y, z, a, b, d, r = 0) {
  let k = [a, b, d, r].join();
  if (!boxes.has(k))
    boxes.set(
      k,
      r ? new RoundedBoxGeometry(a, b, d, 3, r) : new T.BoxGeometry(a, b, d),
    );
  return mesh(p, boxes.get(k), c, x, y, z);
}
function line(p, c, r, ...pts) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))),
      16,
      r,
      8,
    ),
    c,
    0,
    0,
    0,
  );
}
export const skin = [
  "#ffe0bd",
  "#ffc697",
  "#e8a273",
  "#c17b51",
  "#945336",
  "#643927",
];
export const dyes = [
  "#27202b",
  "#573529",
  "#984634",
  "#edac58",
  "#f3d9ac",
  "#bfc7d7",
  "#ec8591",
  "#6960ad",
];
export const colors = [
  "#ff6928",
  "#ffc446",
  "#55ad9e",
  "#406bc6",
  "#b891ed",
  "#f27883",
  "#fff5de",
  "#28283c",
];
export function avatar(p, o) {
  const root = group(p),
    s = skin[o.skin],
    h = dyes[o.dye],
    c = colors[o.color],
    ink = "#291d28",
    white = "#fff6e6",
    pants = ["#28354d", "#6083aa", "#ad7954", "#313038"][o.bottom];
  const body = group(root),
    head = group(body, 0, 3.12, 0),
    legs = [],
    arms = [];
  body.scale.x = [1, 0.86, 1.17][o.build];
  head.scale.x = [1, 0.92, 1.06][o.face] / body.scale.x;
  box(head, s, 0, 0, 0, 1.55, 1.46, 1.34, [0.64, 0.53, 0.39][o.face]);
  for (let i of [-1, 1]) {
    ball(head, s, i * 0.766, -0.115, 0, 0.155, 0.196, 0.118);
    ball(head, "#da7959", i * 0.803, -0.12, 0.091, 0.075, 0.098, 0.04);
    ball(head, ink, i * 0.309, -0.074, 0.658, 0.079, 0.125, 0.035);
    ball(head, "white", i * 0.309 - 0.022, -0.027, 0.69, 0.023);
    ball(
      head,
      "#f68c76",
      i * 0.48,
      -0.22,
      0.565,
      0.113,
      0.047,
      0.039,
    ).rotation.y = i * 0.54;
    ball(head, h, i * 0.313, 0.132, 0.653, 0.127, 0.034, 0.028).rotation.z =
      i * (o.face - 1) * 0.18;
    if (o.extra === 1) {
      const ring = mesh(
        head,
        new T.TorusGeometry(0.236, 0.022, 8, 36),
        ink,
        i * 0.305,
        -0.062,
        0.73,
      );
      box(head, ink, i * 0.595, -0.05, 0.41, 0.033, 0.032, 0.65).rotation.y =
        -i * 0.3;
    }
    if (o.extra === 2) ball(head, "#ffc044", i * 0.822, -0.29, 0.08, 0.054);
    if (o.extra === 3) {
      box(head, "#344056", i * 0.873, -0.084, 0, 0.235, 0.506, 0.451, 0.11);
      ball(head, c, i * 0.987, -0.08, 0, 0.043, 0.148, 0.148);
    }
  }
  if (o.extra === 3)
    line(
      head,
      "#344056",
      0.07,
      [-0.91, 0, 0],
      [-0.76, 0.72, 0],
      [0, 1.02, 0],
      [0.76, 0.72, 0],
      [0.91, 0, 0],
    );
  if (o.extra === 1) box(head, ink, 0, -0.047, 0.73, 0.15, 0.033, 0.03);
  ball(head, s, 0, -0.187, 0.665, 0.068, 0.054, 0.05);
  line(
    head,
    ink,
    0.018,
    [-0.115, -0.302, 0.64],
    [0, -0.343, 0.634],
    [0.115, -0.302, 0.64],
  );
  const style = o.hair;
  if (style !== 5) {
    box(head, h, 0, 0.289, -0.145, 1.715, 1.31, 1.355, 0.56);
    for (let i of [-1, 1])
      ball(head, h, i * 0.702, 0.315, 0.233, 0.166, 0.46, 0.305);
    if (style === 0 || style === 3) {
      for (let [x, y, a, r] of [
        [-0.57, 0.44, 0.31, -0.48],
        [-0.24, 0.59, 0.49, 0.51],
        [0.14, 0.623, 0.51, 0.53],
        [0.509, 0.571, 0.352, -0.84],
        [0.71, 0.36, 0.245, -1],
      ]) {
        ball(head, h, x, y, 0.508, a, 0.261, 0.299).rotation.z = r;
      }
      ball(head, h, -0.15, 0.858, 0.08, 0.53, 0.193, 0.4).rotation.z = -0.26;
    } else if (style === 1) {
      box(head, h, 0, 0.036, -0.234, 1.85, 1.77, 1.33, 0.48);
      for (let i of [-1, 1])
        box(head, h, i * 0.768, 0.02, 0.355, 0.299, 1.32, 0.445, 0.14);
      box(head, h, 0, 0.54, 0.524, 1.45, 0.56, 0.526, 0.251);
    } else if (style === 2) {
      for (let j = 0; j < 16; j++) {
        let t = (j * Math.PI) / 8;
        ball(
          head,
          h,
          0.693 * Math.cos(t),
          0.478 + 0.076 * Math.cos(5 * t),
          0.56 * Math.sin(t),
          0.288,
        );
      }
      for (let j = -1; j <= 1; j++)
        ball(head, h, 0.405 * j, 0.82 - Math.abs(j) * 0.066, 0.18, 0.347);
    } else {
      for (let i of [-1, 1])
        ball(head, h, i * 0.357, 0.6, 0.464, 0.55, 0.28, 0.323).rotation.z =
          -i * 0.52;
    }
    if (style === 3)
      for (let i of [-1, 1]) ball(head, h, i * 0.685, 0.895, -0.232, 0.365);
    if (style === 4) box(head, h, 0, -0.447, -0.516, 1.855, 2.29, 0.802, 0.4);
  }
  ball(body, s, 0, 2.38, 0, 0.248, 0.245, 0.234);
  const hood = o.top === 0,
    jacket = o.top === 2;
  box(body, c, 0, 1.821, 0, 1.11, 1.085, 0.786, 0.29);
  box(body, c, 0, 1.376, 0, 1.04, 0.19, 0.75, 0.087);
  if (hood) {
    ball(body, c, 0, 2.239, -0.241, 0.65, 0.265, 0.406);
    box(body, c, 0, 1.596, 0.385, 0.682, 0.287, 0.084, 0.041);
    for (let i of [-1, 1]) {
      ball(body, c, i * 0.276, 2.22, 0.22, 0.334, 0.131, 0.17).rotation.z =
        i * 0.45;
      line(
        body,
        white,
        0.021,
        [i * 0.137, 2.19, 0.39],
        [i * 0.127, 2.02, 0.419],
        [i * 0.168, 1.85, 0.43],
      );
    }
  }
  if (jacket) box(body, white, 0, 1.829, 0.375, 0.385, 1, 0.075, 0.037);
  if (o.top === 3)
    for (let j = 0; j < 3; j++)
      box(body, white, 0, 1.6 + j * 0.21, 0, 1.12, 0.09, 0.797, 0.044);
  if (o.top === 1) ball(body, white, 0.29, 2, 0.39, 0.098, 0.098, 0.02);
  for (let i of [-1, 1]) {
    let arm = group(body, i * 0.51, 2.098, 0),
      leg = group(body, i * 0.26, 1.37, 0);
    legs.push(leg);
    arms.push(arm);
    arm.rotation.z = i * 0.212;
    ball(arm, s, 0, -0.828, 0, 0.151, 0.211, 0.152);
    ball(arm, s, -i * 0.103, -0.8, 0.073, 0.077, 0.103, 0.08);
    box(arm, s, 0, -0.56, 0, 0.247, 0.62, 0.275, 0.121);
    box(
      arm,
      jacket ? white : c,
      0,
      o.top === 1 ? -0.117 : -0.302,
      0,
      0.386,
      o.top === 1 ? 0.474 : 0.921,
      0.56,
      0.188,
    );
    if (o.top !== 1) box(arm, c, 0, -0.701, 0, 0.345, 0.171, 0.435, 0.079);
    box(leg, pants, 0, -0.509, 0, 0.498, 1.129, 0.626, 0.161);
    if (!o.bottom)
      box(leg, pants, i * 0.21, -0.531, 0, 0.169, 0.384, 0.438, 0.049);
    box(leg, white, 0, -1.263, 0.074, 0.508, 0.206, 0.833, 0.093);
    box(leg, white, 0, -1.152, 0.084, 0.488, 0.252, 0.797, 0.12);
    box(leg, c, 0, -1.129, 0.01, 0.498, 0.137, 0.441, 0.052);
    for (let j = 0; j < 2; j++)
      box(leg, white, 0, -1.027, 0.168 + j * 0.084, 0.32, 0.046, 0.048, 0.022);
  }
  return { root, body, head, legs, arms };
}
