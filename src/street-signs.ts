import type { Object3D } from "three";
import type { Player, WallEdge, Walls } from "./motion.ts";
import type { SceneMesh } from "./types.ts";
import type { Cut, Source } from "./sign-mesh.ts";
import type { Fall } from "./sign-fall.ts";
import { Box3, Group } from "three";
import {
  signById,
  signMendTime,
  streetSigns,
  type StreetSign,
} from "./sign-list.ts";
import { clamp } from "./scalar.ts";
import { planFall, poseFall, settleFall } from "./sign-fall.ts";
import { copyCut, cutSign, discard, hideCuts } from "./sign-mesh.ts";

// Signs stay in the merged meshes of the scene. A sign that a car knocks
// down has its corners there pulled into one point, and a loose copy falls.
interface Part {
  restore: (() => void)[];
  piece: Group | null;
}
interface Fallen {
  sign: StreetSign;
  at: number;
  mendAt: number;
  parts: Map<Object3D, Part>;
  fall: Fall;
  still: boolean;
}
type Spot = { x: number; z: number };
export type SignHit = [id: string, way: number, speed: number];
interface Register {
  slack?: number;
  loose?: boolean;
  skip?: Set<Object3D> | undefined;
}

const size = 16;
const cell = (n: number) => Math.floor(n / size);
const grid = new Map<string, StreetSign[]>();
for (const sign of streetSigns) {
  const [x0, , z0, x1, , z1] = sign.box;
  for (let i = cell(x0); i <= cell(x1); i++)
    for (let j = cell(z0); j <= cell(z1); j++) {
      const key = i + "," + j;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key)!.push(sign);
    }
}
function signsIn(x0: number, z0: number, x1: number, z1: number) {
  const inside = new Set<StreetSign>();
  const take = (list: StreetSign[]) => {
    for (const s of list)
      if (s.box[0] <= x1 && s.box[3] >= x0 && s.box[2] <= z1 && s.box[5] >= z0)
        inside.add(s);
  };
  if ((cell(x1) - cell(x0) + 1) * (cell(z1) - cell(z0) + 1) > grid.size)
    take(streetSigns);
  else
    for (let i = cell(x0); i <= cell(x1); i++)
      for (let j = cell(z0); j <= cell(z1); j++)
        take(grid.get(i + "," + j) ?? []);
  return inside;
}

const box = new Box3();
const now = () => performance.now() / 1000;

// The box of a mesh that can hold part of a sign.
function reachOf(o: SceneMesh) {
  const { geometry: g } = o;
  if (!o.isMesh || o.isSkinnedMesh || Array.isArray(o.material)) return null;
  if (!g.attributes.position) return null;
  if (o.isInstancedMesh && o.userData.drawOnly) return null;
  const bounded = o.isInstancedMesh ? o : g;
  if (!bounded.boundingBox)
    (bounded as { computeBoundingBox(): void }).computeBoundingBox();
  box.copy(bounded.boundingBox!).applyMatrix4(o.matrixWorld);
  return box.isEmpty() ? null : box;
}

function belongs(edge: WallEdge, { box: b }: StreetSign) {
  const [x0, y0, z0, x1, y1, z1] = b;
  if (edge.owner || edge.contact || edge.r >= 0.3) return false;
  if (edge.lowY >= y1 || edge.highY <= y0) return false;
  return [
    [edge.x, edge.z],
    [edge.x + edge.dx, edge.z + edge.dz],
  ].every(
    ([x, z]) =>
      x > x0 - 0.06 && x < x1 + 0.06 && z > z0 - 0.06 && z < z1 + 0.06,
  );
}

// The collision edges of each sign. A car breaks them, and everyone else
// walks into them.
function signEdges(
  walls: Walls,
  isDown: (sign: StreetSign) => boolean,
  hit: (sign: StreetSign, speed: number, way: number) => boolean,
) {
  const edges = new Map<StreetSign, Set<WallEdge>>();
  function bind(sign: StreetSign, edge: WallEdge) {
    if (edge.snap) return;
    edge.snap = (speed, way) => hit(sign, speed, way);
    edge.lowY = Math.min(edge.lowY, sign.box[1] - 0.3);
    edges.get(sign)!.add(edge);
    if (isDown(sign)) walls.remove(edge);
  }
  for (const sign of streetSigns) {
    const { x, z, u, v, box: b } = sign;
    edges.set(sign, new Set());
    for (const edge of [...walls.near(x, z), ...walls.near(u, v)])
      if (belongs(edge, sign)) bind(sign, edge);
    if (!edges.get(sign)!.size)
      bind(
        sign,
        walls.between(b[1] - 0.1, b[4]).add([x, z], [u, v], 0.045, false),
      );
  }
  return {
    of: (sign: StreetSign) => edges.get(sign)!,
    claim(list: WallEdge[]) {
      for (const edge of list) {
        const { x, z, dx, dz } = edge;
        for (const sign of signsIn(
          Math.min(x, x + dx),
          Math.min(z, z + dz),
          Math.max(x, x + dx),
          Math.max(z, z + dz),
        ))
          if (belongs(edge, sign)) bind(sign, edge);
      }
    },
    disown(list: WallEdge[]) {
      for (const edge of list)
        if (edge.snap) for (const own of edges.values()) own.delete(edge);
    },
  };
}

// The meshes that hold part of each sign, so that a hit needs no search
// through the scene.
function signSources(skipped: Object3D) {
  const sources = new Map<StreetSign, Set<Source>>(),
    roots = new Map<Object3D, [StreetSign, Source][]>(),
    ready = new Map<StreetSign, Map<Object3D, Cut[]>>();
  const of = (sign: StreetSign) => sources.get(sign) ?? new Set<Source>();
  const rootsOf = (sign: StreetSign) =>
    new Set(Array.from(of(sign), ({ root }) => root));
  function search(sign: StreetSign, root: Object3D) {
    const cuts: Cut[] = [];
    for (const source of of(sign)) {
      const cut = source.root === root && cutSign(source, sign);
      if (cut) cuts.push(cut);
    }
    return cuts;
  }
  return {
    rootsOf,
    has: (root: Object3D) => roots.has(root),
    add(
      root: Object3D,
      { slack = 0.03, loose = true, skip }: Register,
    ): Set<StreetSign> {
      const mine: [StreetSign, Source][] = [];
      root.updateWorldMatrix(true, true);
      function visit(o: Object3D) {
        if (o === skipped || skip?.has(o)) return;
        const reach = reachOf(o as SceneMesh);
        if (reach) {
          const { min, max } = reach;
          for (const sign of signsIn(min.x, min.z, max.x, max.z)) {
            if (max.y < sign.box[1] || min.y > sign.box[4]) continue;
            const source = { root, o: o as SceneMesh, slack, loose };
            if (!sources.has(sign)) sources.set(sign, new Set());
            sources.get(sign)!.add(source);
            mine.push([sign, source]);
          }
        }
        for (const child of o.children) visit(child);
      }
      visit(root);
      roots.set(root, mine);
      return new Set(mine.map(([sign]) => sign));
    },
    remove(root: Object3D): Set<StreetSign> {
      const mine = roots.get(root) ?? [];
      roots.delete(root);
      for (const [sign, source] of mine) {
        sources.get(sign)!.delete(source);
        ready.get(sign)?.delete(root);
      }
      return new Set(mine.map(([sign]) => sign));
    },
    cuts: (sign: StreetSign, root: Object3D) =>
      ready.get(sign)?.get(root) ?? search(sign, root),
    // Search around one sign ahead of a car, so that the frame of the hit
    // only has to copy.
    prepare({ x, z }: Spot, isDown: (sign: StreetSign) => boolean) {
      for (const sign of signsIn(x - 45, z - 45, x + 45, z + 45)) {
        if (isDown(sign)) continue;
        if (!ready.has(sign)) ready.set(sign, new Map());
        const known = ready.get(sign)!;
        for (const root of rootsOf(sign))
          if (!known.has(root)) {
            known.set(root, search(sign, root));
            return;
          }
      }
    },
  };
}

export function breakableSigns(
  world: { group: Object3D; walls: Walls },
  knocked: (sign: StreetSign, hit: SignHit) => void = () => {},
) {
  const { walls } = world;
  const group = new Group();
  group.name = "Fallen signs";
  world.group.add(group);
  const down = new Map<StreetSign, Fallen>();
  const isDown = (sign: StreetSign) => down.has(sign);
  const sources = signSources(group),
    edges = signEdges(walls, isDown, hit);
  let turns = 0;

  function register(root: Object3D, options: Register = {}) {
    if (sources.has(root)) return;
    for (const sign of sources.add(root, options)) {
      const fallen = down.get(sign);
      if (fallen) take(fallen, root);
    }
  }
  function release(root: Object3D) {
    for (const sign of sources.remove(root)) {
      const fallen = down.get(sign);
      if (fallen) drop(fallen, root);
    }
  }
  function take(fallen: Fallen, root: Object3D) {
    if (fallen.parts.has(root)) return;
    const cuts = sources.cuts(fallen.sign, root);
    const part: Part = { restore: [], piece: null };
    fallen.parts.set(root, part);
    const loose = cuts.filter(({ flat }) => !flat);
    if (loose.length) {
      part.piece = new Group().add(...loose.map(copyCut));
      part.piece.matrixAutoUpdate = false;
    }
    part.restore = hideCuts(cuts);
    if (!part.piece) return;
    group.add(part.piece);
    settleFall(
      fallen.fall,
      Array.from(fallen.parts.values(), ({ piece }) => piece).filter(
        (piece) => piece !== null,
      ),
    );
    lay(fallen);
  }
  function drop(fallen: Fallen, root: Object3D) {
    const piece = fallen.parts.get(root)?.piece;
    fallen.parts.delete(root);
    if (piece) discard(piece);
  }
  function lay(fallen: Fallen) {
    const t = now() - fallen.at;
    for (const { piece } of fallen.parts.values())
      if (piece) poseFall(fallen.fall, t, piece.matrix);
    fallen.still = t > 4;
  }

  function hit(sign: StreetSign, speed: number, way: number) {
    if (isDown(sign)) return false;
    const round = Math.PI * 2,
      turned = ((way % round) + round) % round;
    const packet: SignHit = [
      sign.id,
      Math.min(62, Math.round(turned * 10)),
      clamp(Math.round(speed), 2, 40),
    ];
    fell(...packet);
    knocked(sign, packet);
    return true;
  }
  function fell(id: string, way: number, speed: number, age = 0) {
    const sign = signById.get(id);
    if (!sign || isDown(sign) || age >= signMendTime) return;
    for (const edge of edges.of(sign)) walls.remove(edge);
    const at = now() - age;
    const fallen: Fallen = {
      sign,
      at,
      mendAt: at + signMendTime,
      parts: new Map(),
      fall: planFall(sign, way / 10, speed, walls),
      still: false,
    };
    down.set(sign, fallen);
    for (const root of sources.rootsOf(sign)) take(fallen, root);
    return sign;
  }
  function mend(fallen: Fallen) {
    down.delete(fallen.sign);
    for (const { restore } of [...fallen.parts.values()].reverse())
      for (const put of restore.reverse()) put();
    for (const root of [...fallen.parts.keys()]) drop(fallen, root);
    for (const edge of edges.of(fallen.sign)) walls.put(edge);
  }
  function mendAll() {
    for (const fallen of [...down.values()]) mend(fallen);
  }
  // A sign stands up again when nobody is near it.
  function tick(p: Player | null, cars: (spot: Spot) => Iterable<Spot>) {
    if (p?.car && ++turns % 4 === 0) sources.prepare(p, isDown);
    const time = now();
    for (const fallen of down.values()) {
      if (!fallen.still) lay(fallen);
      const { foot, deep, far, dx, dz } = fallen.fall;
      if (p)
        for (const { piece } of fallen.parts.values())
          if (piece)
            piece.visible =
              Math.hypot(p.x - foot - dx * far, p.z - deep - dz * far) < 120;
      if (time < fallen.mendAt) continue;
      const { x, z } = fallen.sign;
      const within = (o: Spot, r: number) => Math.hypot(o.x - x, o.z - z) < r;
      if (
        (p && within(p, 25)) ||
        [...cars(fallen.sign)].some((car) => within(car, 4))
      )
        fallen.mendAt = time + 5;
      else mend(fallen);
    }
  }
  return {
    register,
    release,
    claim: edges.claim,
    disown: edges.disown,
    fell,
    mendAll,
    tick,
    down,
    group,
  };
}
