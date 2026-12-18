import type { Reader } from "./types.ts";
import type { Player, Walls } from "./motion.ts";
import type { Build } from "./build.ts";
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  RingGeometry,
} from "three";
import { canvas, textures as t } from "./build.ts";
import { cabinets, gateReader, lanes, laneU, playing } from "./pac-entry.ts";
import { pacFrame } from "./pac.ts";
import { beginReach } from "./ion-fare.ts";

const steel = 0xb4b1a9,
  ink = 0x171618,
  gold = 0xffc900;
const available = new Color(0x15f29c),
  passed = new Color(0x4da2ff);

// Each leaf carries part of the frosted sweep below the black head.
// The glass and vinyl share the same moving plane.
function etched() {
  const m = t.insideGlass.clone();
  m.color.set(0xffffff);
  m.opacity = 0.77;
  m.map = canvas(256, 320, (g, w, h) => {
    g.fillStyle = "rgba(169,206,205,.26)";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(68,114,111,.72)";
    g.fillRect(0, 0, 1.6, h);
    g.fillRect(w / 2 - 2, 0, 4, h);
    g.fillRect(w - 1.6, 0, 1.6, h);
    g.fillRect(0, h - 1.75, w, 1.75);
    g.fillStyle = "rgba(245,246,240,.62)";
    g.fill(
      new Path2D(
        "M29 236 Q60 213 41 172 C9 82 134 49 222 109 L203 130 C144 87 50 111 59 167 C64 197 68 218 29 236Z",
      ),
    );
    g.fill(
      new Path2D(
        "M70 208 C79 187 47 133 116 120 Q91 137 100 175 Q104 200 70 208Z",
      ),
    );
    g.fill(
      new Path2D(
        "M94 214 Q111 196 109 169 C104 140 159 101 194 158 L166 158 L171 165 L195 171 L211 233 Q96 206 122 149 Q116 190 156 205 Q112 202 94 214Z",
      ),
    );
  });
  return m;
}

// A single dynamic buffer lets the two leaves sample opposite halves
// of one continuous etch. Only the moving pairs need vertex updates.
function hingedGlass(group: Group, count: number) {
  const geometry = new BufferGeometry();
  const position = new BufferAttribute(new Float32Array(count * 12), 3);
  const normal = new BufferAttribute(new Float32Array(count * 12), 3);
  const uv = new BufferAttribute(new Float32Array(count * 8), 2);
  const indices: number[] = [];
  for (let i = 0; i < count; i++) {
    const k = i * 4;
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
    uv.setXY(k, 1 - (i % 2), 0);
    uv.setXY(k + 1, 0.5, 0);
    uv.setXY(k + 2, 0.5, 1);
    uv.setXY(k + 3, 1 - (i % 2), 1);
  }
  geometry.setAttribute("position", position);
  geometry.setAttribute("normal", normal);
  geometry.setAttribute("uv", uv);
  geometry.setIndex(indices);
  const mesh = new Mesh(geometry, etched());
  mesh.frustumCulled = false;
  group.add(mesh);
  return (i: number, v: number, du: number, dv: number, width: number) => {
    const k = i * 4;
    const low = playing + 0.143;
    const high = playing + 1.09;
    position.setXYZ(k, laneU, low, v);
    position.setXYZ(k + 1, laneU + du, low, v + dv);
    position.setXYZ(k + 2, laneU + du, high, v + dv);
    position.setXYZ(k + 3, laneU, high, v);
    for (let j = k; j < k + 4; j++)
      normal.setXYZ(j, -dv / width, 0, du / width);
    position.needsUpdate = normal.needsUpdate = true;
  };
}

function insert() {
  return new MeshStandardMaterial({
    metalness: 0.23,
    roughness: 0.28,
    map: canvas(176, 64, (g, w, h) => {
      g.fillStyle = "#18191a";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#d7dbdb";
      g.lineWidth = 2.2;
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.arc(43, 31, 7 + 5 * i, -1.1, 1.1);
        g.stroke();
      }
      g.fillStyle = "#d7dbdb";
      g.fillRect(26, 22, 15, 19);
      g.strokeStyle = "#514f4b";
      g.beginPath();
      g.moveTo(98, 0);
      g.lineTo(94, 64);
      g.stroke();
    }),
  });
}

// Two pivoting panes per lane, with the head and safety stripe bonded to
// the glass. Reuse the same three draw calls for all of the entrances.
export interface Gate {
  turn: number;
  hold: number;
  angle: number;
  hinges: {
    edge: {
      x: number;
      z: number;
      dx: number;
      dz: number;
      r: number;
      high: boolean;
      lowY: number;
      highY: number;
    };
    v: number;
    side: number;
    width: number;
    index: number;
  }[];
  v: number;
  middle: number;
  span: number;
  reader: Reader;
}

export function turnstiles(b: Build, walls: Walls) {
  const group = new Group();
  group.name = "PAC East · WatCard";
  const count = lanes.length * 2,
    box = new BoxGeometry();
  const batch = (
    shape: BoxGeometry | RingGeometry,
    mat: MeshStandardMaterial | MeshBasicMaterial,
    n = count,
  ) => {
    const mesh = new InstancedMesh(shape, mat, n);
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  };
  const glass = hingedGlass(group, count);
  const sensor = insert();
  const stripes = batch(
    box,
    new MeshStandardMaterial({ roughness: 0.223, metalness: 0.12 }),
    2 * count,
  );
  const halos = batch(
    new RingGeometry(0.044, 0.061, 18),
    new MeshBasicMaterial(),
    count,
  );
  const m = new Object3D();
  const gates = lanes.map((lane, i) => ({
    ...lane,
    turn: 0,
    hold: 0,
    angle: 0,
    hinges: [-1, 1].map((side, k) => {
      const v = lane.middle + side * (lane.span / 2 - 0.042);
      const width = lane.span / 2 - 0.052;
      const index = i * 2 + k;
      const edge = walls.add(
        [laneU, v],
        [laneU, v - side * width],
        0.009,
        false,
        width,
      );
      m.position.set(laneU - side * 0.61, playing + 1.037, v + 0.039 * side);
      m.rotation.set(-Math.PI / 2, 0, 0);
      m.updateMatrix();
      halos.setMatrixAt(index, m.matrix);
      halos.setColorAt(index, available);
      stripes.setColorAt(index, new Color(ink));
      stripes.setColorAt(index + count, new Color(gold));
      return { edge, v, side, width, index };
    }),
  }));
  // Continuous swept rails beneath the optical cabinets. Rounded ends
  // leave room for the right shoulder to approach the round card target.
  for (const v of cabinets) {
    walls.add([laneU - 0.612, v], [laneU + 0.612, v], 0.053, false);
    b.contact(laneU, v, 2.58, 0.631, playing + 0.003);
    for (const sign of [-1, 1]) {
      const u = laneU + sign * 0.61;
      b.pole(u, playing + 0.51, v, 0.126, 1.017, steel, 0, 0, 0, t.zinc);
      b.pole(u, playing + 1.021, v, 0.126, 0.029, ink);
      b.pole(u, playing + 0.985, v, 0.132, 0.023, 0x8a8884, 0, 0, 0, t.zinc);
      // Set the sloped reader insert just proud of the steel. The two
      // sides face opposite ways along the bank.
      for (const side of [-1, 1]) {
        const point = (d: number, h: number): [number, number, number] => [
          u - sign * d,
          playing + h,
          v + side * 0.0635,
        ];
        const p = [
          point(0, 0.894),
          point(0.261, 0.894),
          point(0.369, 1.007),
          point(0, 1.007),
        ];
        const uv = [
          [0, 0],
          [0.71, 0],
          [1, 1],
          [0, 1],
        ];
        if (side === sign) {
          p.reverse();
          uv.reverse();
        }
        b.face(p, sensor, uv);
      }
    }
    b.box(
      laneU,
      playing + 0.954,
      v,
      1.22,
      0.131,
      0.121,
      steel,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(laneU, playing + 1.023, v, 1.218, 0.021, 0.127, ink);
    b.box(
      laneU,
      playing + 1.034,
      v,
      1.133,
      0.008,
      0.118,
      steel,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(
      laneU,
      playing + 0.498,
      v,
      1.089,
      0.797,
      0.016,
      0xffffff,
      0,
      0,
      0,
      t.insideGlass,
    );
    b.box(
      laneU,
      playing + 0.545,
      v,
      0.108,
      0.892,
      0.182,
      steel,
      0,
      0,
      0,
      t.zinc,
    );
  }
  function pose(gate: Gate) {
    for (const { side, edge, width, v, index } of gate.hinges) {
      const du = width * Math.sin(gate.angle);
      const dv = -side * width * Math.cos(gate.angle);
      const [x, z] = pacFrame.point(laneU + du, v + dv);
      edge.dx = x - edge.x;
      edge.dz = z - edge.z;
      glass(index, v, du, dv, width);
      m.position.set(laneU + du / 2, playing + 1.179, v + dv / 2);
      m.rotation.set(0, Math.atan2(-dv, du), 0);
      m.scale.set(width, 0.177, 0.014);
      m.updateMatrix();
      stripes.setMatrixAt(index, m.matrix);
      m.position.y = playing + 1.076;
      m.scale.set(width, 0.029, 0.016);
      m.updateMatrix();
      stripes.setMatrixAt(index + count, m.matrix);
      halos.setColorAt(index, gate.hold > 0 ? passed : available);
    }
    stripes.instanceMatrix.needsUpdate = true;
    halos.instanceColor!.needsUpdate = true;
  }
  for (const gate of gates) pose(gate);
  let moving = false;
  function release(gate: Gate, direction: number, seconds: number) {
    if (!gate.angle) gate.turn = direction;
    gate.hold = seconds;
    moving = true;
    pose(gate);
  }
  const byReader = (reader: Reader) => gates.find((g) => g.reader === reader);
  function accept(reader: Reader) {
    const gate = byReader(reader);
    if (!gate) return false;
    release(gate, -1, 3.5);
    return true;
  }
  function step(p: Player, dt: number) {
    const [u, v] = pacFrame.local(p.x, p.z);
    const distance = u - laneU;
    const nearby = Math.abs(p.y - playing) < 1.5 && Math.abs(distance) < 2.54;
    if (!nearby && !moving) return;
    moving = false;
    for (const g of gates) {
      const present = nearby && Math.abs(v - g.middle) < g.span / 2;
      // Egress is hands-free. Do not reverse a moving panel on an
      // entering player's heels or close it across a paused character.
      if (!g.turn && present && !p.board && distance < 0) release(g, 1, 1.7);
      if (!g.turn) continue;
      g.hold = Math.max(
        g.hold - dt,
        present && Math.abs(distance) < 1.21 ? 0.69 : 0,
      );
      const old = g.angle;
      const target = g.hold > 0 ? g.turn * 1.544 : 0;
      const limit = dt * (g.hold > 0 ? 4.66 : 2.97);
      g.angle += Math.min(limit, Math.max(-limit, target - old));
      if (old !== g.angle) pose(g);
      if (!g.angle && !g.hold) g.turn = 0;
      moving ||= !!g.turn;
    }
  }
  function reader(p: Player) {
    const r = gateReader(p);
    if (r && !byReader(r)!.turn) return r;
    return undefined;
  }
  function tap(p: Player, r: Reader) {
    return reader(p) === r && beginReach(p, r);
  }
  return { group, step, reader, tap, accept };
}
