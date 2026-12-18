// MC west stair. Cast terrazzo wraps the riser beneath the black nosing.
// The two runs share a black stick guard with an oak cap. The opposite
// rail is mounted to the wall, leaving the full width of the landing.
import type { Build } from "./build.ts";
import type { Flight } from "./levels.ts";
import { MeshStandardMaterial } from "three";
import { canvas, textures as t } from "./build.ts";

const iron = 0x28282a,
  oak = 0x69442d;
let antiSlip: MeshStandardMaterial, cast: MeshStandardMaterial;
function finishes() {
  if (cast) return;
  cast = t.terrazzo.clone();
  cast.color.setRGB(1.294, 1.639, 2.314);
  cast.userData.scale = 0.943;
  cast.roughness = 0.394;
  antiSlip = new MeshStandardMaterial({ color: 0x292826, roughness: 0.61 });
}
export function westTreads(b: Build, f: Flight) {
  finishes();
  const { surface, at, width, run, steps, angle } = f;
  const half = width / 2,
    going = run / steps;
  const back = surface(run),
    rise = (back - surface(0)) / steps;
  for (let j = 0; j < steps; j++) {
    const y = surface(j * going);
    const point = (
      u: number,
      h: number,
      v: number,
    ): [number, number, number] => {
      const [x, z] = at(j * going + u, v);
      return [x, h, z];
    };
    // Each tread has one riser and a continuous rubber strip over
    // the leading edge. Vertices are ordered in flight coordinates.
    function strip(
      a: number[],
      c: number[],
      map: MeshStandardMaterial,
      lo: number,
      hi: number,
    ) {
      b.face(
        [
          point(a[0], a[1], half),
          point(c[0], c[1], half),
          point(c[0], c[1], -half),
          point(a[0], a[1], -half),
        ],
        map,
        [
          [lo, width],
          [hi, width],
          [hi, 0],
          [lo, 0],
        ],
      );
    }
    strip([0, y], [0, y + rise - 0.037], cast, y, y + rise - 0.037);
    strip([0, y + rise - 0.037], [0, y + rise], antiSlip, 0, 0.037);
    strip([0, y + rise], [0.047, y + rise], antiSlip, 0, 0.047);
    strip(
      [0.047, y + rise],
      [going, y + rise],
      cast,
      j * going + 0.047,
      (j + 1) * going,
    );
  }
  const [x] = at(run / 2, 0);
  const slope = Math.atan2(back - surface(0), run),
    length = Math.hypot(run, back - surface(0));
  const slant = (
    v: number,
    h: number,
    height: number,
    depth: number,
    colour: number,
  ) => {
    const [, p] = at(run / 2, v);
    b.box(
      x,
      surface(run / 2) + h,
      p,
      length,
      height,
      depth,
      colour,
      angle,
      0,
      slope,
    );
  };
  // The slab thickness is normal to the incline. Allow for its vertical
  // projection at the back of each tread, below the cast finish.
  const slab = 0.205;
  const depth = (slab / 2 + 0.008) / Math.cos(slope);
  slant(0, -depth, slab, width - 0.009, 0xc8c1b5);
  // Negative offset is always the wall side in this switchback.
  slant(-half + 0.029, 0.927, 0.146, 0.084, oak);
  slant(-half - 0.063, 0.072, 0.217, 0.174, iron);
  slant(half, 0.069, 0.212, 0.074, iron);
  slant(half, 0.849, 0.045, 0.055, iron);
  slant(half, 0.941, 0.151, 0.091, oak);
  for (let i = 0; i <= 14; i++) {
    const u = (run * (i + 0.12)) / 14.24;
    const [l, r] = at(u, half);
    b.box(l, surface(u) + 0.473, r, 0.027, 0.806, 0.029, iron);
    if (i % 7 === 0) {
      const [s, p] = at(u, -half - 0.048);
      b.box(s, surface(u) + 0.899, p, 0.043, 0.043, 0.211, iron);
    }
  }
}

export function halfStorey(b: Build, y: number, label: string) {
  const x = 30.526,
    z = -76.64;
  const map = canvas(256, 148, (g, w, h) => {
    g.fillStyle = "#636364";
    g.fillRect(0, 0, w, h);
    g.font = "bold 98px Arial";
    g.fillStyle = "#e23882";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, w / 2, h / 2);
  });
  const mark = new MeshStandardMaterial({ map, roughness: 0.77 });
  b.wall([x, z + 0.61], [x, z - 0.61], y + 1.153, 0.709, mark);
  b.box(x, y + 0.054, -77.822, 0.043, 0.108, 4.71, iron);
  for (const z of [-80.236, -75.567])
    b.box(31.767, y + 0.054, z, 2.516, 0.108, 0.042, iron);
  // The public 3.5 landing carries the mathematical number line. The
  // short ticks are printed on a single strip to keep the geometry flat.
  if (label !== "3.5") return;
  b.panel(31.692, y + 1.339, -80.239, 2.269, 0.698, 0, (g, w, h) => {
    g.fillStyle = "#e3ded6";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#353539";
    g.fillRect(0, 23, w, 8);
    for (let i = 0; i < 25; i++)
      g.fillRect((i * (w - 2)) / 24, 25, 2, i % 6 === 0 ? 26 : 18);
    for (const [n, x] of [
      ["π", 57],
      ["²²⁄₇", 149],
      ["√10", 363],
    ] satisfies [string, number][]) {
      g.fillStyle = "#c62c71";
      g.fillRect(x + 14, 29, 2, 38);
      g.fillStyle = "#f1f0ed";
      g.fillRect(x - 9, 59, 86, 62);
      g.fillStyle = "#202028";
      g.font = "24px Georgia";
      g.fillText(n, x + 3, 92);
    }
  });
}
