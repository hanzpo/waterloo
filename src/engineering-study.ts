import type { StudyTable } from "./engineering-study-floor.ts";
import type { Build } from "./build.ts";
import * as T from "three";
import { canvas } from "./build.ts";
import { chair, leg } from "./engineering-furniture.ts";

let weave: T.MeshStandardMaterial;
function chairBack() {
  if (weave) return weave;
  const map = canvas(96, 96, (g, w, h) => {
    g.fillStyle = "#26272a";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#606268";
    for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 0.89);
  });
  weave = new T.MeshStandardMaterial({
    map,
    roughness: 0.85,
    side: T.DoubleSide,
  });
  return weave;
}
function net() {
  const pos: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  // The shoulders flare up and back. The two outer ribs turn the
  // woven panel into the profile of the arm supports.
  const runs = [
    [0.471, 0.174, -0.158],
    [0.538, 0.198, -0.137],
    [0.785, 0.222, -0.223],
    [0.931, 0.245, -0.261],
  ];
  for (const [k, [h, w, z]] of runs.entries()) {
    for (const i of [-2, -1, 0, 1, 2]) {
      pos.push(
        (w * i) / 2,
        h - (Math.abs(i) === 2 ? 0.015 : 0),
        z + 0.011 * i * i,
      );
      uv.push((i + 2) / 4, (h - 0.471) / 0.46);
    }
    if (k)
      for (let j = 0; j < 4; j++) {
        const a = (k - 1) * 5 + j;
        indices.push(a, a + 1, a + 6, a, a + 6, a + 5);
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const web = net(),
  black = 0x252628,
  chrome = 0x858482;
export function swivel(b: Build, x: number, y: number, z: number, a: number) {
  const sin = Math.sin(a),
    cos = Math.cos(a);
  function unit(
    dx: number,
    dz: number,
    h: number,
    w: number,
    d: number,
    height: number,
    c: number,
    tilt = 0,
  ) {
    b.box(
      x + cos * dx + sin * dz,
      y + h,
      z + cos * dz - sin * dx,
      w,
      height,
      d,
      c,
      a,
      tilt,
    );
  }
  b.shape(web, x, y, z, 1, 1, 1, 0xffffff, a, 0, 0, chairBack());
  unit(0, 0.012, 0.414, 0.459, 0.441, 0.084, 0x38383a);
  unit(0, -0.214, 0.914, 0.489, 0.034, 0.034, black, -0.178);
  for (const s of [-1, 1]) {
    unit(s * 0.211, -0.154, 0.711, 0.038, 0.039, 0.44, black, -0.204);
    unit(s * 0.235, -0.083, 0.529, 0.021, 0.061, 0.217, black, -0.19);
    unit(s * 0.239, -0.022, 0.644, 0.049, 0.241, 0.039, black);
  }
  unit(0, 0, 0.348, 0.079, 0.351, 0.083, black);
  unit(0, 0, 0.23, 0.081, 0.081, 0.338, chrome);
  for (let i = 0; i < 5; i++) {
    const r = a + (2 * Math.PI * i) / 5;
    b.box(
      x + 0.119 * Math.sin(r),
      y + 0.087,
      z + 0.119 * Math.cos(r),
      0.042,
      0.043,
      0.246,
      black,
      r,
      0.132,
    );
    b.box(
      x + 0.237 * Math.sin(r),
      y + 0.036,
      z + 0.237 * Math.cos(r),
      0.044,
      0.068,
      0.062,
      0x1c1b1c,
      r,
    );
  }
  b.contact(x, z, 0.711, 0.745, y + 0.004, a);
}
export function studyTables(
  b: Build,
  groups: {
    name: string;
    tables: StudyTable[];
    table: (
      x: number,
      z: number,
      w: number,
      d: number,
      turned: boolean,
      places: number,
      sides: number[],
      approach?: number,
      finish?: string,
      omit?: number[],
    ) => void;
  }[],
  base = 0.009,
) {
  for (const group of groups) {
    for (const { x, z, w, d, turned, chairs, finish } of group.tables) {
      const a = turned ? -Math.PI / 2 : 0;
      const at = (u: number, v = 0) =>
        turned ? [x - v, z + u] : [x + u, z + v];
      const fill = (
        u: number,
        v: number,
        y: number,
        width: number,
        depth: number,
        height: number,
        color: number,
      ) => {
        const [p, q] = at(u, v);
        b.box(p, base + y, q, width, height, depth, color, a);
      };
      const conference = finish === "walnut";
      const metal = finish === "silver";
      const studio = finish === "studio";
      fill(
        0,
        0,
        0.727,
        w,
        d,
        0.042,
        conference ? 0x725747 : studio ? 0xd8d7cf : metal ? 0xada9a3 : 0xb79066,
      );
      fill(
        0,
        0,
        0.695,
        w - 0.033,
        d - 0.028,
        0.019,
        conference ? 0x3d312c : 0x7d7770,
      );
      if (conference) {
        for (const side of [-1, 1]) {
          fill(
            side * (w * 0.5 - 0.269),
            0,
            0.366,
            0.066,
            d * 0.742,
            0.649,
            0x3e3c3e,
          );
          fill(
            side * (w * 0.5 - 0.269),
            0,
            0.034,
            0.213,
            d * 0.76,
            0.067,
            black,
          );
        }
        fill(0, 0, 0.411, w - 0.546, 0.097, 0.119, black);
        const count = w > 2.8 ? 3 : 2;
        for (let k = 0; k < count; k++) {
          const u = (k - (count - 1) * 0.5) * 0.768;
          fill(u, 0, 0.75, 0.192, 0.112, 0.008, 0x343133);
          fill(u, 0.012, 0.755, 0.164, 0.072, 0.005, 0x494448);
        }
      } else {
        const segments = studio
          ? Math.round(w / 1.524)
          : w > 3
            ? 3
            : w > 2.2
              ? 2
              : 1;
        for (let i = 0; i < segments; i++) {
          const off = w * ((i + 0.5) / segments - 0.5);
          if (i)
            fill(
              off - (w / segments) * 0.5,
              0,
              0.749,
              0.007,
              d,
              0.004,
              0x685d54,
            );
          for (const side of [-1, 1]) {
            const [p, q] = at(off + side * ((w / segments) * 0.5 - 0.137));
            leg(b, p, base, q, a, 0.333);
          }
        }
      }
      for (const c of chairs) {
        if (conference) swivel(b, c.x, base, c.z, c.yaw);
        else chair(b, c.x, base, c.z, c.yaw, true);
      }
    }
  }
}
