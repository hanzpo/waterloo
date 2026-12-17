import type { railLine } from "./rail.ts";
import type { Walls } from "./motion.ts";
import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { driveTrees, driveWest } from "./seagram-west.ts";
import * as T from "three";
import { parkTrees } from "./park-trees.ts";
import { trailApproaches } from "./park-trails.ts";
import { planWalls } from "./plan-walk.ts";
import { parkWalls } from "./park-walls.ts";
import { schoolhouse } from "./park-schoolhouse.ts";
import { perimeterActions } from "./perimeter-floor.ts";
import { outlets } from "./directory.ts";
import { potteryWorkshop } from "./park-workshop.ts";
import { parkBallast } from "./park-rail.ts";
import { silverFountains } from "./park-finish.ts";
import {
  boardwalks,
  boardwalkWidth,
  parkArea,
  parkBridges,
  parkGrade,
  parkLevel,
  parkTerrain,
} from "./park-grade.ts";

// All adjoining surfaces share the same vertices. The survey has only
// the top skin, including the outfields, road cuts and the creek bed.
// Tinting the shared scans keeps the draw list short in each 210 m cell.
const surfaces: Record<string, [string, number, number, number]> = {
  grass: ["grass", 1, 1, 1] satisfies [string, number, number, number],
  garden: ["humus", 1.23, 1, 0.82] satisfies [string, number, number, number],
  earth: ["humus", 1.45, 1.55, 2.3] satisfies [string, number, number, number],
  field: ["grass", 0.72, 0.92, 0.88] satisfies [string, number, number, number],
  court: ["pebbled", 1.085, 1.953, 1.923] satisfies [
    string,
    number,
    number,
    number,
  ],
  street: ["road", 0.86, 0.86, 0.87] satisfies [string, number, number, number],
  road: ["road", 1, 1, 1] satisfies [string, number, number, number],
  lot: ["road", 1.23, 1.2, 1.13] satisfies [string, number, number, number],
  trail: ["road", 1.46, 1.49, 1.53] satisfies [string, number, number, number],
  stonedust: ["road", 2.87, 2.73, 2.53] satisfies [
    string,
    number,
    number,
    number,
  ],
  stripe: ["road", 6.8, 4.25, 0.96] satisfies [string, number, number, number],
  paint: ["road", 4.7, 4.8, 5.1] satisfies [string, number, number, number],
  access: ["road", 0.23, 1.23, 3.1] satisfies [string, number, number, number],
  timber: ["wood", 0.94, 1.03, 1.17] satisfies [string, number, number, number],
  path: ["path", 1.37, 1.31, 1.19] satisfies [string, number, number, number],
  walk: ["path", 1, 1, 1] satisfies [string, number, number, number],
  gravel: ["ballast", 2.33, 2.02, 1.66] satisfies [
    string,
    number,
    number,
    number,
  ],
  diamond: ["ballast", 3.24, 2.17, 1.68] satisfies [
    string,
    number,
    number,
    number,
  ],
  clay: ["ballast", 2.59, 1.93, 1.42] satisfies [
    string,
    number,
    number,
    number,
  ],
  sand: ["ballast", 4.45, 3.71, 2.86] satisfies [
    string,
    number,
    number,
    number,
  ],
  cobble: ["streambed", 1.62, 1.61, 1.47] satisfies [
    string,
    number,
    number,
    number,
  ],
  marsh: ["humus", 1.1, 1.13, 0.81] satisfies [string, number, number, number],
  water: ["water", 0.72, 1.35, 2.42] satisfies [string, number, number, number],
};
interface Sheet {
  p: number[];
  uv: number[];
  colour: number[];
  indices: number[];
  seen: Map<string, number>;
  material: T.MeshStandardMaterial;
}
function drawTerrain(b: Build, t: Record<string, T.MeshStandardMaterial>) {
  const { points, faces } = parkTerrain();
  const sheets = new Map<string, Sheet>(),
    materials = new Map<string, T.MeshStandardMaterial>();
  for (const [kind, row] of Object.entries(faces)) {
    const [type, r, g, blue] = surfaces[kind];
    let material = materials.get(type);
    if (!material) {
      const source = t[type];
      material = source.clone();
      material.onBeforeCompile = source.onBeforeCompile;
      material.vertexColors = true;
      material.name = "Waterloo Park · " + type;
      materials.set(type, material);
    }
    for (let i = 0; i < row.length; i += 3) {
      const [x, z] = points[row[i]];
      const key = type + "/" + Math.floor(x / 210) + "/" + Math.floor(z / 210);
      let batch = sheets.get(key);
      if (!batch) {
        batch = {
          p: [],
          uv: [],
          colour: [],
          indices: [],
          seen: new Map(),
          material,
        };
        sheets.set(key, batch);
      }
      for (let j = 2; j >= 0; j--) {
        const id = row[i + j],
          label = kind + id;
        let n = batch.seen.get(label);
        if (n === undefined) {
          n = batch.p.length / 3;
          batch.seen.set(label, n);
          const [u, v, y] = points[id];
          batch.p.push(u, y - 0.018, v);
          const scale: number =
            kind === "stonedust" ? 0.72 : t[type].userData.scale;
          if (kind === "timber")
            batch.uv.push(
              (0.356 * u + 0.934 * v) / 1.38,
              (0.934 * u - 0.356 * v) / 2.89,
            );
          else batch.uv.push(u / scale, v / scale);
          batch.colour.push(r, g, blue);
        }
        batch.indices.push(n);
      }
    }
  }
  for (const { p, uv, colour, indices, material } of sheets.values()) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geometry.setAttribute("color", new T.Float32BufferAttribute(colour, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    const mesh = new T.Mesh(geometry, material);
    mesh.name = material.name;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    b.group.add(mesh);
  }
}

// Only exposed edges are banks. The deck takes precedence at crossings,
// so a wall cannot cut through the middle of a footbridge.
function banks(walls: Walls) {
  const {
    points,
    faces: { water },
  } = parkTerrain();
  const boundary = new Map<number, number[]>();
  for (let i = 0; i < water.length; i += 3)
    for (let k = 0; k < 3; k++) {
      const a = water[i + k],
        c = water[i + ((k + 1) % 3)];
      const key = Math.min(a, c) * points.length + Math.max(a, c);
      if (!boundary.delete(key)) boundary.set(key, [a, c]);
    }
  for (const [i, j] of boundary.values()) {
    const [x, z] = points[i],
      [u, v] = points[j];
    // A coarse cut can leave the rounded end of the bank wall on the
    // gravel. Refine only the shore segments meeting the rail bridge.
    const rail =
      parkBallast(x, z) !== undefined || parkBallast(u, v) !== undefined;
    const n = Math.ceil(Math.hypot(u - x, v - z) / (rail ? 0.08 : 0.42));
    const at = (k: number) => [x + ((u - x) * k) / n, z + ((v - z) * k) / n];
    const bank = walls.below(Math.max(points[i][2], points[j][2]) + 2.6);
    let start = 0;
    for (let k = 0; k < n; k++) {
      const [a, c] = at(k + 0.5);
      if (parkLevel(a, c)! > parkGrade(a, c)! + 0.39) {
        if (start < k) bank.add(at(start), at(k), 0.1, false).top = Infinity;
        start = k + 1;
      }
    }
    if (start < n) bank.add(at(start), at(n), 0.1, false).top = Infinity;
  }
}

export function waterlooPark(
  b: Build,
  t: Record<string, T.MeshStandardMaterial>,
  data: Campus,
) {
  data.trees = data.trees.filter(
    ([x, z]) => !parkArea(x, z) && !driveWest(x, z),
  );
  data.lights = data.lights.filter(
    ([x, z]) => !parkArea(x, z) && !driveWest(x, z),
  );
  parkTrees(data);
  driveTrees(data);
  drawTerrain(b, t);
  trailApproaches(b, t);
  banks(b.walls);
  perimeterActions(b.actions, outlets.PI[0]);
  planWalls(
    b.walls,
    parkWalls as [number, number, number, number, number[][]][],
  );
  schoolhouse(b);
  potteryWorkshop(b);
  silverFountains(b.group);
}

const tones = {
  water: "#366778",
  street: "#65716d",
  road: "#65716d",
  lot: "#414b48",
  path: "#667570",
  walk: "#485752",
  trail: "#52645d",
  stonedust: "#546054",
  stripe: "#52645d",
  paint: "#788584",
  access: "#406178",
  timber: "#978b73",
  gravel: "#546054",
  sand: "#776d55",
  field: "#2b4838",
  diamond: "#735942",
  court: "#51616b",
  clay: "#5d534a",
};
export function parkChart(
  mobile: boolean,
  tracks: ReturnType<typeof railLine>[],
) {
  const x = -128,
    z = 548,
    w = 1310,
    h = 804;
  const chart = document.createElement("canvas");
  const scale = mobile ? 0.64 : 1.33;
  chart.width = Math.round(w * scale);
  chart.height = Math.round(h * scale);
  const g = chart.getContext("2d")!;
  g.scale(chart.width / w, chart.height / h);
  g.translate(-x, -z);
  const { points, faces } = parkTerrain();
  const path = (points: number[][], color: string, width: number) => {
    g.beginPath();
    for (const [x, z] of points) g.lineTo(x, z);
    if (width) {
      g.lineWidth = width;
      g.strokeStyle = color;
      g.stroke();
    } else {
      g.fillStyle = color;
      g.fill();
    }
  };
  for (const [kind, color] of Object.entries(tones)) {
    const row = faces[kind];
    g.beginPath();
    for (let i = 0; i < row.length; i += 3) {
      const [a, b] = points[row[i]],
        [u, v] = points[row[i + 1]],
        [p, q] = points[row[i + 2]];
      g.moveTo(a, b);
      g.lineTo(u, v);
      g.lineTo(p, q);
      g.closePath();
    }
    g.fillStyle = color;
    g.fill();
  }
  for (const [a, b, w] of parkBridges) path([a, b], "#978b73", w);
  for (const walk of boardwalks) path(walk, "#978b73", boardwalkWidth);
  for (const track of tracks) {
    const line: number[][] = [];
    for (let d = track.park + 84; d < track.junction!; d += 4) {
      const { x, z } = track.sample(d);
      line.push([x, z]);
    }
    const end = track.sample(track.junction!);
    line.push([end.x, end.z]);
    path(line, "#75c6df", 2);
  }
  return (g: CanvasRenderingContext2D) => g.drawImage(chart, x, z, w, h);
}
