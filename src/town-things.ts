import type { TownTile } from "./types.ts";
import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
} from "three";
import { canvas } from "./build.ts";
import { junctionTime } from "./king-university-signals.ts";

type Point = [number, number, number];
const cell = 128,
  faces = 8;
const face = { stop: 0, yield: 1, crossbuck: 2, track: 3, diamond: 4 };

function ring(g: CanvasRenderingContext2D, sides: number, r: number, turn = 0) {
  g.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = ((i + turn) / sides) * Math.PI * 2;
    g.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
  }
  g.closePath();
}
function blades(g: CanvasRenderingContext2D, fill: string, wide: number) {
  for (const turn of [1, -1]) {
    g.save();
    g.rotate((turn * Math.PI) / 4);
    g.fillStyle = fill;
    g.fillRect(-62, -wide / 2, 124, wide);
    g.restore();
  }
}
// The top row is the printed side, and the lower row is the bare back.
function printSigns(g: CanvasRenderingContext2D) {
  for (const back of [0, 1]) {
    const draw = (i: number, paint: () => void) => {
      g.save();
      g.translate((i + 0.5) * cell, (back + 0.5) * cell);
      paint();
      g.restore();
    };
    const tone = (front: string) => (back ? "#8d9294" : front);
    draw(face.stop, () => {
      ring(g, 8, 67, 0.5);
      g.fillStyle = tone("#f4f4f0");
      g.fill();
      if (back) return;
      ring(g, 8, 62, 0.5);
      g.fillStyle = "#b5121b";
      g.fill();
      g.fillStyle = "#f4f4f0";
      g.font = "bold 41px Arial";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("STOP", 0, 2, 104);
    });
    draw(face.yield, () => {
      g.translate(0, -17);
      g.rotate(Math.PI);
      ring(g, 3, 70);
      g.fillStyle = tone("#b5121b");
      g.fill();
      if (back) return;
      ring(g, 3, 43);
      g.fillStyle = "#f4f4f0";
      g.fill();
    });
    draw(face.crossbuck, () => {
      blades(g, tone("#b5121b"), 25);
      if (!back) blades(g, "#f4f4f0", 15);
    });
    draw(face.track, () => {
      ring(g, 4, 63);
      g.fillStyle = tone("#1b1b1b");
      g.fill();
      if (back) return;
      ring(g, 4, 59);
      g.fillStyle = "#f7b71d";
      g.fill();
      g.strokeStyle = "#1b1b1b";
      g.lineWidth = 6;
      for (const x of [-11, 11]) {
        g.beginPath();
        g.moveTo(x, -36);
        g.lineTo(x, 36);
        g.stroke();
      }
      g.lineWidth = 5;
      for (const y of [-28, -14, 14, 28]) {
        g.beginPath();
        g.moveTo(-20, y);
        g.lineTo(20, y);
        g.stroke();
      }
      g.fillRect(-46, -5, 92, 10);
    });
  }
}

// Each column is one moment of the junction. The two rows are the streets
// that cross, with the red, amber and green lamps from left to right.
const moments = ["GR", "AR", "RR", "RG", "RA", "RR"];
const starts = [0, 21, 25, 27, 44, 48, 50];
function printLamps(g: CanvasRenderingContext2D) {
  g.fillStyle = "#111414";
  g.fillRect(0, 0, 6 * 96, 64);
  for (const [i, states] of moments.entries())
    for (let axis = 0; axis < 2; axis++)
      for (let j = 0; j < 3; j++) {
        const lit = "RAG"[j] === states[axis];
        g.beginPath();
        g.arc(i * 96 + 16 + j * 32, axis * 32 + 16, 13, 0, Math.PI * 2);
        g.fillStyle = (
          lit
            ? ["#ff3b29", "#ffc330", "#42eba6"]
            : ["#401d1a", "#362a1a", "#142f2d"]
        )[j];
        g.fill();
      }
}
function moment() {
  const t = junctionTime() % starts.at(-1)!;
  return starts.findIndex((s, i) => t >= s && t < starts[i + 1]);
}

let shared: {
  metal: MeshStandardMaterial;
  signs: MeshStandardMaterial;
  lamps: MeshBasicMaterial;
};
function materials() {
  if (shared) return shared;
  const lampMap = canvas(6 * 96, 64, printLamps);
  const lamps = new MeshBasicMaterial({
    map: lampMap,
    toneMapped: false,
    name: "Town signal lamps",
  });
  lamps.onBeforeRender = () => {
    lampMap.offset.x = Math.max(0, moment()) / moments.length;
  };
  shared = {
    metal: new MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.58,
      metalness: 0.12,
      name: "Town street furniture",
    }),
    signs: new MeshStandardMaterial({
      map: canvas(faces * cell, 2 * cell, printSigns),
      alphaTest: 0.5,
      roughness: 0.62,
      name: "Town signs",
    }),
    lamps,
  };
  return shared;
}

class Solid {
  position: number[] = [];
  colour: number[] = [];
  uv: number[] = [];
  index: number[] = [];
  tone = new Color();
  put([x, y, z]: Point, u = 0, v = 0) {
    this.position.push(x, y, z);
    this.uv.push(u, v);
    this.colour.push(this.tone.r, this.tone.g, this.tone.b);
    return this.position.length / 3 - 1;
  }
  tube(a: Point, b: Point, r: number, s = r, sides = 6) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const length = Math.hypot(...d);
    const [x, y, z] = d.map((v) => v / length);
    const flat = Math.hypot(x, z);
    const u: Point = flat > 0.05 ? [-z / flat, 0, x / flat] : [1, 0, 0];
    const v: Point = [
      y * u[2] - z * u[1],
      z * u[0] - x * u[2],
      x * u[1] - y * u[0],
    ];
    const first = this.position.length / 3;
    for (const [c, t] of [
      [a, r],
      [b, s],
    ] satisfies [Point, number][])
      for (let i = 0; i < sides; i++) {
        const k = (i / sides) * Math.PI * 2;
        const p = Math.cos(k) * t,
          q = Math.sin(k) * t;
        this.put([
          c[0] + u[0] * p + v[0] * q,
          c[1] + u[1] * p + v[1] * q,
          c[2] + u[2] * p + v[2] * q,
        ]);
      }
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      this.index.push(
        first + i,
        first + j,
        first + sides + i,
        first + j,
        first + sides + j,
        first + sides + i,
      );
    }
    for (let i = 1; i + 1 < sides; i++)
      this.index.push(first + sides, first + sides + i, first + sides + i + 1);
  }
  // Four corners in order, seen from the side where they turn left.
  quad(corners: Point[], uv?: number[][]) {
    const [a, b, c, d] = corners.map((p, i) => this.put(p, ...(uv?.[i] ?? [])));
    this.index.push(a, b, c, a, c, d);
  }
  mesh(
    material: MeshStandardMaterial | MeshBasicMaterial,
    name: string,
    tinted = false,
  ) {
    if (!this.index.length) return null;
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(this.position, 3));
    if (tinted)
      g.setAttribute("color", new Float32BufferAttribute(this.colour, 3));
    else g.setAttribute("uv", new Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.index);
    g.computeVertexNormals();
    const mesh = new Mesh(g, material);
    mesh.name = name;
    mesh.matrixAutoUpdate = false;
    return mesh;
  }
}

const steel = 0x8b9192,
  galvanised = 0x9aa0a1,
  housing = 0xd9a514,
  dark = 0x1a1c1d,
  red = 0xb3221c,
  pale = 0xe9e9e4;

// Lamps, hydrants, signs, signals and rail crossings in three meshes.
export function townThings(
  town: TownTile,
  [ox, oz]: number[],
  height: (x: number, z: number) => number,
) {
  const group = new Group();
  group.name = "Town furniture";
  const edges: number[][] = [];
  const metal = new Solid(),
    signs = new Solid(),
    lamps = new Solid();
  for (const [kind, a, b, turn, reach = 0, axis = 0] of town.things ?? []) {
    const x = ox + a / 50,
      z = oz + b / 50,
      y = height(x, z);
    const fx = Math.sin(turn / 100),
      fz = Math.cos(turn / 100);
    // `side` is the right hand of someone who stands in front and reads it.
    const at = (ahead: number, side: number, up: number): Point => [
      x + fx * ahead + fz * side,
      y + up,
      z + fz * ahead - fx * side,
    ];
    const post = (top: number, r: number, s = r, sides = 6) =>
      metal.tube(at(0, 0, -0.1), at(0, 0, top), r, s, sides);
    const solid = (r: number, top: number) =>
      edges.push([x, z, x, z, r, y - 0.2, y + top]);
    function plate(id: number, middle: number, half: number, out = 0.035) {
      const u = id / faces,
        w = 1 / faces;
      const spot = (ahead: number, s: number, t: number) =>
        at(ahead, s * half, middle + t * half);
      signs.quad(
        [
          spot(out, -1, -1),
          spot(out, 1, -1),
          spot(out, 1, 1),
          spot(out, -1, 1),
        ],
        [
          [u, 0.5],
          [u + w, 0.5],
          [u + w, 1],
          [u, 1],
        ],
      );
      signs.quad(
        [
          spot(out - 0.006, 1, -1),
          spot(out - 0.006, -1, -1),
          spot(out - 0.006, -1, 1),
          spot(out - 0.006, 1, 1),
        ],
        [
          [u, 0],
          [u + w, 0],
          [u + w, 0.5],
          [u, 0.5],
        ],
      );
    }
    function block(
      ahead: number[],
      side: number[],
      up: number[],
      front?: () => void,
    ) {
      const p = (i: number, j: number, k: number) =>
        at(ahead[i], side[j], up[k]);
      metal.quad([p(0, 1, 0), p(0, 0, 0), p(0, 0, 1), p(0, 1, 1)]);
      metal.quad([p(1, 1, 0), p(0, 1, 0), p(0, 1, 1), p(1, 1, 1)]);
      metal.quad([p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)]);
      metal.quad([p(1, 0, 1), p(1, 1, 1), p(0, 1, 1), p(0, 0, 1)]);
      metal.quad([p(0, 0, 0), p(0, 1, 0), p(1, 1, 0), p(1, 0, 0)]);
      if (front) front();
      else metal.quad([p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)]);
    }
    function head(side: number, up: number) {
      metal.tone.setHex(housing);
      block([-0.1, 0.12], [side - 0.17, side + 0.17], [up, up + 1.02]);
      const v = 1 - axis / 2;
      const p = (s: number, t: number) =>
        at(0.126, side + s * 0.145, up + 0.51 + t * 0.46);
      const w = 1 / moments.length;
      lamps.quad(
        [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)],
        [
          [w, v - 0.5],
          [w, v],
          [0, v],
          [0, v - 0.5],
        ],
      );
    }

    if (kind === 0) {
      metal.tone.setHex(steel);
      post(8.1, 0.095, 0.055);
      metal.tube(at(0, 0, 7.95), at(1.7, 0, 8.45), 0.035, 0.03, 4);
      metal.tone.setHex(0x9b9f9f);
      block([1.6, 2.25], [-0.13, 0.13], [8.4, 8.52]);
      solid(0.12, 8);
    } else if (kind === 1) {
      metal.tone.setHex(red);
      post(0.56, 0.095, 0.09, 8);
      metal.tube(at(0, -0.2, 0.42), at(0, 0.2, 0.42), 0.052, 0.052, 6);
      metal.tube(at(0, 0, 0.36), at(0.18, 0, 0.36), 0.07, 0.07, 6);
      metal.tube(at(0, 0, 0.02), at(0, 0, 0.07), 0.15, 0.15, 8);
      metal.tone.setHex(pale);
      metal.tube(at(0, 0, 0.55), at(0, 0, 0.7), 0.125, 0.05, 8);
      solid(0.16, 0.75);
    } else if (kind === 2 || kind === 3) {
      metal.tone.setHex(galvanised);
      post(2.72, 0.03, 0.03, 4);
      plate(kind === 2 ? face.stop : face.yield, 2.4, 0.33);
      solid(0.04, 2.7);
    } else if (kind === 4) {
      metal.tone.setHex(steel);
      post(reach ? 6.1 : 4.6, 0.11, 0.08, 8);
      if (reach) {
        metal.tube(at(0, 0, 5.75), at(0, -reach / 10, 6), 0.065, 0.04, 6);
        head(0.25 - reach / 10, 5.05);
        if (reach > 50) head(-reach / 20, 5);
      }
      head(0, 3.1);
      solid(0.14, 6);
    } else if (kind === 5 || kind === 6) {
      metal.tone.setHex(galvanised);
      post(kind === 5 ? 4.2 : 3.2, 0.055, 0.05);
      plate(face.crossbuck, kind === 5 ? 3.7 : 2.8, 0.6, 0.07);
      if (kind === 5) {
        for (const side of [-0.36, 0.36]) {
          metal.tone.setHex(dark);
          metal.tube(
            at(0.03, side, 2.75),
            at(0.06, side, 2.75),
            0.25,
            0.25,
            12,
          );
          metal.tone.setHex(0x6b1512);
          metal.tube(at(0.06, side, 2.75), at(0.16, side, 2.75), 0.1, 0.1, 10);
        }
        metal.tone.setHex(galvanised);
        metal.tube(at(0.02, -0.4, 2.75), at(0.02, 0.4, 2.75), 0.03, 0.03, 4);
      }
      if (reach) {
        metal.tone.setHex(0xb9bcbb);
        block([-0.32, -0.06], [-0.2, 0.2], [0.75, 1.35]);
        // The arm stands almost upright until a train comes.
        const length = reach / 10,
          lean = 0.13;
        const n = Math.max(4, Math.round(length / 0.45));
        for (let i = 0; i < n; i++) {
          metal.tone.setHex(i % 2 ? pale : red);
          const p = (t: number) =>
            at(-0.2, -0.24 - lean * length * t, 1.05 + length * t * 0.99);
          const wide = (t: number) => 0.06 - 0.025 * t;
          metal.tube(
            p(i / n),
            p((i + 1) / n),
            wide(i / n),
            wide((i + 1) / n),
            4,
          );
        }
      }
      solid(0.12, 4);
    } else if (kind === 7) {
      metal.tone.setHex(galvanised);
      post(2.75, 0.03, 0.03, 4);
      plate(face.track, 2.3, 0.46);
      solid(0.04, 2.7);
    }
  }
  const mats = materials();
  for (const mesh of [
    metal.mesh(mats.metal, "Town posts", true),
    signs.mesh(mats.signs, "Town sign faces"),
    lamps.mesh(mats.lamps, "Town signal lamps"),
  ])
    if (mesh) group.add(mesh);
  return { group, edges };
}
