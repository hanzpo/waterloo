import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import { hydro, sites } from "./university-east-fixtures-sites.js";
import { universityEastAspect } from "./university-east-fixtures-time.js";

const images = {
  white: [31, 31, 1, 1], head: [0, 0, 4, 10], ped: [12, 0, 5, 6],
  notice: [22, 0, 3, 5], back: [25, 0, 4, 10], button: [29, 0, 3, 6], metal: [22, 5, 3, 5],
  pole: [0, 10, 4, 21], lamp: [4, 10, 5, 9], pedBack: [9, 10, 5, 9],
  regina: [14, 10, 17, 3], weber: [14, 13, 17, 3],
  avenue: [14, 16, 17, 3], marsland: [14, 19, 17, 3],
};

const steel = 0x949b9e, iron = 0x575b5b, black = 0x212428, yellow = 0xd5982c;
let material;
function hardware() {
  if (!material) {
    const map = texture("art/UniversityEastFixtures");
    const emissiveMap = texture("art/UniversityEastLenses");
    map.flipY = emissiveMap.flipY = false;
    material = new MeshStandardMaterial({
      map, emissiveMap, emissive: 0xffffff, emissiveIntensity: 0.79,
      roughness: 0.72, vertexColors: true,
    });
  }
  return material;
}

function tube(g, a, y, b, top, r, skin, n = 4, tip = r) {
  const dx = b[0] - a[0], dz = b[1] - a[1], dy = top - y;
  const run = Math.hypot(dx, dz), length = Math.hypot(run, dy);
  const ux = run ? dz / run : 1, uz = run ? -dx / run : 0;
  const cap = [];
  let last, end, h;
  for (let i = 0; i <= n; i++) {
    const t = 2 * Math.PI * i / n;
    const u = Math.cos(t), v = Math.sin(t) / length;
    const x = ux * u + uz * dy * v, z = uz * u - ux * dy * v;
    const p = [a[0] + x * r, a[1] + z * r];
    const q = [b[0] + x * tip, b[1] + z * tip];
    const rise = run * v;
    if (i) {
      g.quad(last, p, q, end, [y + h * r, y + rise * r], [top + rise * tip, top + h * tip], skin);
      if (!run) cap.push(q);
    }
    last = p;
    end = q;
    h = rise;
  }
  if (!run) g.cap(cap, top, skin);
}

function blend(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function cable(g, a, y, b, top) {
  const profile = [[0, 0.016], [0.014, -0.008], [-0.014, -0.008]];
  for (let i = 0; i < 3; i++) {
    const [u, h] = profile[i], [v, k] = profile[(i + 1) % 3];
    g.quad([a[0], a[1] + u], [a[0], a[1] + v], [b[0], b[1] + v], [b[0], b[1] + u],
      [y + h, y + k], [top + k, top + h], black);
  }
}

function crossarm(g, [x, z]) {
  return g.face([x, z], [x + 1, z + (x > 2342 ? -0.117 : 0.01)]);
}

function span(g, i) {
  const [x, z, top, light] = hydro[i];
  const pole = [x, z];
  const f = crossarm(g, pole);
  tube(g, pole, -0.035, pole, top, 0.189, "pole", 8, 0.123);
  g.collision(pole, pole, 0.184, -0.05, top);

  if (light) {
    const elbow = f.point(0, 2.43);
    tube(g, pole, light - 1.05, elbow, light - 0.09, 0.07, steel, 5, 0.049);
    tube(g, elbow, light - 0.09, f.point(0, 3.21), light, 0.05, steel, 5);
    const bottom = light - 0.05, rim = light + 0.082;
    f.panel(-0.19, 0.19, bottom, rim, "metal", 3.79);
    f.panel(0.19, -0.19, bottom, rim, "metal", 2.99);
    g.wall(f.point(-0.19, 2.99), f.point(-0.19, 3.79), bottom, rim, steel);
    g.wall(f.point(0.19, 3.79), f.point(0.19, 2.99), bottom, rim, steel);
    f.deck(-0.19, 0.19, 2.99, 3.79, rim, steel);
    f.deck(-0.19, 0.19, 3.79, 2.99, bottom, "lamp");
  }

  const y = Math.min(14.12, top - 0.39);
  f.box(-0.088, 0.048, y - 0.247, y - 0.117, -1.16, 1.16, 0x685543, 0x685543, true);
  for (const offset of [-1.01, 0.24, 1.01]) {
    const end = f.point(0, offset);
    tube(g, end, y - 0.135, end, y + 0.021, 0.067, iron, 4);
    if (!i) continue;
    const [px, , h] = hydro[i - 1];
    const prev = crossarm(g, hydro[i - 1]).point(0, offset);
    const height = Math.min(14.12, h - 0.39);
    const sag = (x - px) * 0.012;
    const a = blend(prev, end, 1 / 3), b = blend(prev, end, 2 / 3);
    const lo = (height * 2 + y) / 3 - sag, hi = (height + y * 2) / 3 - sag;
    cable(g, prev, height, a, lo);
    cable(g, a, lo, b, hi);
    cable(g, b, hi, end, y);
  }
}

function casing(g, rows, column, f, y) {
  const walk = column >= 2;
  const r = walk ? 0.221 : 0.238, h = walk ? 0.262 : 0.61;
  const color = walk ? black : yellow;
  g.wall(f.point(-r, -0.114), f.point(-r, 0.099), y - h, y + h, color);
  g.wall(f.point(r, 0.099), f.point(r, -0.114), y - h, y + h, color);
  f.deck(-r, r, -0.114, 0.099, y + h, color);
  f.deck(-r, r, 0.099, -0.114, y - h, color);
  f.panel(r, -r, y - h, y + h, walk ? "pedBack" : "back", -0.114);
  rows[column].push([f, r, y - h, y + h]);
  if (walk) {
    f.box(-0.23, 0.23, y + h - 0.013, y + h + 0.023, 0.06, 0.245, black, black, true);
    return;
  }

  for (const light of [y - 0.38, y, y + 0.38]) {
    let a = -0.157, u = light - 0.015;
    for (const b of [-0.087, 0.087, 0.157]) {
      const v = light + (b > 0.1 ? -0.015 : 0.143);
      g.quad(f.point(a, 0.089), f.point(b, 0.089), f.point(b * 1.03, 0.285),
        f.point(a * 1.03, 0.285), [u, v], [v - 0.02, u - 0.02], black);
      a = b;
      u = v;
    }
  }
}

function junction(g, rows, site) {
  const angles = { W: site.avenue, E: site.avenue + Math.PI, N: site.cross, S: site.cross + Math.PI };
  for (const [[x, z, timber], ...booms] of site.supports) {
    const p = [x, z];
    if (!timber) {
      const top = Math.max(...booms.map(boom => boom[3])) + 0.83;
      tube(g, p, -0.02, p, 0.14, 0.211, 0x969488, 8, 0.204);
      tube(g, p, 0.119, p, 0.22, 0.178, iron, 8);
      tube(g, p, 0.2, p, top, 0.134, "metal", 8, 0.084);
      g.collision(p, p, 0.18, -0.05, top);
    }
    for (const [direction, u, v, y, blade] of booms) {
      const column = direction === "W" || direction === "E" ? 0 : 1;
      const angle = angles[direction], nx = Math.cos(angle), nz = Math.sin(angle);
      const face = ([r, s]) => g.face([r, s], [r + nz, s - nx]);
      const head = [u, v], frame = face(p);
      const side = Math.sign((u - x) * nz - (v - z) * nx);
      const run = Math.hypot(u - x, v - z);
      const root = y - 0.063 * run;
      tube(g, p, root, head, y, 0.094, steel, 6, 0.055);
      casing(g, rows, column, face(head), y);
      if (blade) {
        const half = blade === "avenue" ? 1.17 : 0.95;
        const t = (half + 0.44) / run;
        const a = blend(head, p, t);
        const sign = g.face(a, [a[0] + side * (u - x), a[1] + side * (v - z)]);
        const h = y + (root - y) * t;
        for (const d of [-0.58, 0.58]) {
          const height = h + d * side * 0.063;
          sign.box(d - 0.024, d + 0.024, height - 0.081, height + 0.081, -0.055, 0.086, iron, iron, true);
        }
        sign.box(-half, half, h - 0.19, h + 0.19, 0.072, 0.103, blade, steel, true);
      }

      const hinge = frame.point(side * 0.71, 0.042);
      const walk = frame.point(side * 0.84, 0.055);
      tube(g, p, 3.73, hinge, 3.72, 0.044, steel);
      tube(g, hinge, 3.72, walk, 3.57, 0.044, steel);
      tube(g, walk, 3.44, walk, 3.57, 0.039, iron);
      casing(g, rows, column + 2, face(walk), 3.24);
      if (timber && site.key === "universityWeber") {
        frame.box(-0.085, 0.085, 1.37, 1.65, 0.127, 0.19, "notice", iron, true);
      }
      const d = timber ? 0.184 : 0.13;
      frame.box(-0.067, 0.067, 0.959, 1.224, d - 0.036, d + 0.051, "button", iron, true);
    }
  }
}

// Contiguous lens UVs let each loaded junction switch aspects in one small update.
function signals(g, rows, key) {
  let count = 0;
  for (let i = 0; i < rows.length; i++) {
    for (const [f, r, low, high] of rows[i]) {
      f.panel(-r, r, low, high, i < 2 ? "head" : "ped", 0.099);
      count += 4;
    }
  }
  const mesh = g.finish(key + "Fixtures");
  const uv = mesh.geometry.attributes.uv, first = uv.count - count;
  let seen;
  function change() {
    const state = universityEastAspect(key);
    if (state === seen) return;
    let start = first;
    for (let i = 0; i < rows.length; i++) {
      const end = start + rows[i].length * 4;
      if (state[i] !== seen?.[i]) {
        const [x, , w] = i < 2 ? images.head : images.ped;
        const u = x + state[i] * w;
        const l = (u + 0.0625) / 32, r = (u + w - 0.0625) / 32;
        for (let j = start; j < end; j += 4) {
          uv.setX(j, l).setX(j + 1, r).setX(j + 2, r).setX(j + 3, l);
        }
      }
      start = end;
    }
    uv.clearUpdateRanges();
    uv.addUpdateRange(first * 2, count * 2);
    uv.needsUpdate = true;
    seen = state;
  }
  mesh.onBeforeRender = change;
  change();
  return mesh;
}

export function universityEastFixtures(key, data, group, edges, details) {
  const site = sites[key];
  if (!site) return data;
  const g = frontageMesh(group, edges, { images, material: hardware() });
  for (let i = site.start; i < site.end; i++) span(g, i);
  const rows = [[], [], [], []];
  junction(g, rows, site);
  const mesh = signals(g, rows, site.key);
  mesh.castShadow = false;
  mesh.geometry.computeBoundingSphere();
  const { center, radius } = mesh.geometry.boundingSphere;
  details.push((p, phone) => {
    mesh.visible = (center.x - p.x) ** 2 + (center.z - p.z) ** 2 < (radius + (phone ? 105 : 185)) ** 2;
  });
  return data;
}
