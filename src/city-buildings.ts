import type { CityTile, Point } from "./types.ts";
import * as T from "three";
import type { Use } from "./property.ts";
import { wellingtonEntry } from "./wellington-lots.ts";
import { wayID } from "./city-plan.ts";
import { lotId, lotPrice, useOf } from "./property.ts";
import profiles from "./city-profiles.json" with { type: "json" };

// The facade atlas has seven wall finishes and one row of roof and
// utility materials. Only the ground storey can have an entrance.
const PLAIN = 0,
  HOME = 1,
  SHOP = 2,
  GARAGE = 3,
  ROOF = 4;
const cells = `
  vec2 bay = floor(vMapUv);
  vec2 local = fract(vMapUv);
  float row = vFacade.x, floors = vFacade.y;
  float mode = mod(vFacade.z, 8.0);
  float phase = floor(vFacade.z / 8.0);
  float col = 0.0;
  float shade = 1.0;
  if (mode == 4.0) {
    col = row;
    row = 7.0;
  } else if (bay.y < 0.0) {
    col = 7.0;
    shade = 0.75;
  } else {
    bool ground = bay.y == 0.0;
    bool entry = ground && bay.x == vFacade.w;
    bool gable = bay.y >= floors;
    if (entry && mode == 3.0) {
      col = row == 2.0 ? 5.0 : 6.0;
      row = 7.0;
    } else if (entry) {
      col = mode == 2.0 ? 6.0 : 4.0;
    } else if (mode == 2.0 && ground) {
      col = 5.0;
    } else if (!gable && (mode == 1.0 || mode == 2.0)) {
      // Keep the bays aligned while varying glazing, blinds and lintels.
      float pattern = mod(bay.x+phase, 5.0);
      col = pattern < 2.0 ? 1.0 : pattern < 4.0 ? 2.0 : 3.0;
      if (row < 4.0 && !ground && col == 2.0) col = 1.0;
      if (row >= 4.0 && pattern < 1.0) col = 3.0;
      shade *= 0.94 + 0.06 * fract(phase*.39 + bay.x*.63 + bay.y*.37);
    }
    if (gable && row < 4.0 && mod(phase, 3.0)<1.0) row=2.0;
    // A narrow foundation, a shadow under the eave and a painted fascia.
    if (ground && !entry && mode != 2.0 && local.y < .085) col=7.0;
    float edge = floors - vMapUv.y;
    if (!gable) {
      shade *= mix(.60, 1.0, smoothstep(.023, .16, edge));
      if (edge < .034) {
        row=7.0;
        col=7.0;
        shade=1.12;
      }
    }
    shade *= mix(.70, 1.0, smoothstep(.0, .25, vMapUv.y));
  }
  // Use derivatives from the unwrapped facade. Adjacent cells may have
  // unrelated UVs in the atlas, especially at the entry and roof line.
  vec2 uvCell = (vec2(col,row)*256.0 + 5.0 + vec2(local.x,1.0-local.y)*246.0)/2048.0;
  vec2 deriv = vec2(246.0,-246.0)/2048.0;
  vec2 dx = dFdx(vMapUv)*deriv, dy=dFdy(vMapUv)*deriv;
  vec4 ink = textureGrad(map,uvCell,dx,dy);
  vec3 face = ink.rgb;
  vec3 eyeAt = -vViewPosition;
  vec3 eyeX = dFdx(eyeAt), eyeY = dFdy(eyeAt);
  vec2 uvX = dFdx(vMapUv), uvY = dFdy(vMapUv);
  vec4 pane = glassIn(col, row, mode);
  if (pane.z > 0.0) {
    vec2 px = vec2(5.0 + local.x * 246.0, 5.0 + (1.0 - local.y) * 246.0);
    vec2 inside = (px - pane.xy) / pane.zw;
    float lum = dot(ink.rgb, vec3(0.299, 0.587, 0.114));
    float glass = step(0.0, min(inside.x, inside.y)) *
      step(max(inside.x, inside.y), 1.0) * smoothstep(0.42, 0.2, lum);
    if (glass > 0.0) {
      float kind = col == 5.0 ? 2.0 : row >= 4.0 ? 1.0 : 0.0;
      vec3 room = roomBehind(eyeAt, eyeX, eyeY, uvX, uvY, bay, phase, kind);
      face = mix(ink.rgb, room * 0.6 + ink.rgb * 0.35, glass);
    }
  }
  diffuseColor.rgb *= face * shade;
`;

// The glass of each window cell of the atlas, in atlas pixels, and a room
// seen through it: a box behind the wall, cast along the view ray.
const rooms = `
vec4 glassIn(float col, float row, float mode) {
  if (row >= 7.0) return vec4(0.0);
  if (col == 5.0 && mode == 2.0) return vec4(12.0, 46.0, 232.0, 197.0);
  if (col < 1.0 || col > 3.0) return vec4(0.0);
  vec2 size = row >= 4.0
    ? (col == 1.0 ? vec2(207.0, 157.0) : col == 2.0 ? vec2(231.0, 197.0) : vec2(162.0, 157.0))
    : (col == 1.0 ? vec2(105.0, 112.0) : col == 2.0 ? vec2(173.0, 112.0) : vec2(86.0, 98.0));
  float top = row >= 4.0 ? 28.0 : col == 3.0 ? 65.0 : 57.0;
  return vec4(floor((256.0 - size.x) * 0.5), top, size);
}
float roomHash(vec3 p) {
  return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
}
vec3 roomBehind(vec3 p, vec3 p1, vec3 p2, vec2 s1, vec2 s2, vec2 bay,
    float phase, float kind) {
  float det = s1.x * s2.y - s1.y * s2.x;
  if (abs(det) < 1e-12) return vec3(0.05);
  vec3 across = (p1 * s2.y - p2 * s1.y) / det;
  vec3 up = (p2 * s1.x - p1 * s2.x) / det;
  vec3 out_ = normalize(cross(across, up));
  if (dot(out_, p) > 0.0) out_ = -out_;
  vec3 ray = normalize(p);
  float depth = kind == 2.0 ? 7.0 : kind == 1.0 ? 5.5 : 4.2;
  vec3 d = vec3(
    dot(ray, across) / dot(across, across),
    dot(ray, up) / dot(up, up),
    max(1e-4, -dot(ray, out_)) / depth);
  vec3 o = vec3(fract(vMapUv), 0.0);
  vec3 far = vec3(
    d.x > 0.0 ? (1.0 - o.x) / d.x : -o.x / min(d.x, -1e-6),
    d.y > 0.0 ? (1.0 - o.y) / d.y : -o.y / min(d.y, -1e-6),
    1.0 / d.z);
  float t = min(far.x, min(far.y, far.z));
  vec3 h = o + d * t;
  float seed = roomHash(vec3(bay, phase));
  vec3 wall = kind == 1.0
    ? mix(vec3(0.55, 0.56, 0.55), vec3(0.62, 0.6, 0.55), seed)
    : mix(vec3(0.62, 0.55, 0.45), vec3(0.48, 0.52, 0.5), fract(seed * 7.1));
  vec3 floor_ = kind == 0.0
    ? mix(vec3(0.3, 0.19, 0.11), vec3(0.42, 0.36, 0.3), fract(seed * 3.7))
    : vec3(0.33, 0.33, 0.31);
  vec3 ceiling = vec3(0.7, 0.69, 0.66);
  vec3 c;
  vec3 near = min(h, 1.0 - h);
  float edge;
  if (t == far.z) {
    edge = min(near.x, near.y);
    c = wall;
    vec2 q = h.xy;
    if (kind == 2.0) {
      float shelf = step(0.18, q.y) * step(q.y, 0.78);
      float band = fract(q.y * 5.0);
      vec3 goods = mix(vec3(0.6, 0.25, 0.2), vec3(0.2, 0.35, 0.55),
        roomHash(vec3(floor(q * vec2(14.0, 5.0)), seed)));
      c = mix(c, band < 0.18 ? vec3(0.25) : goods, shelf);
    } else if (kind == 1.0) {
      float desk = step(0.2, q.y) * step(q.y, 0.3);
      float screen = step(0.3, q.y) * step(q.y, 0.42) *
        step(0.25, fract(q.x * 3.0)) * step(fract(q.x * 3.0), 0.65);
      c = mix(c, vec3(0.35, 0.3, 0.25), desk);
      c = mix(c, vec3(0.08, 0.09, 0.1), screen);
    } else {
      float left = 0.12 + 0.3 * fract(seed * 5.3);
      float sofa = step(left, q.x) * step(q.x, left + 0.45) * step(q.y, 0.28);
      float frame = step(0.42, q.x) * step(q.x, 0.62) *
        step(0.48, q.y) * step(q.y, 0.68);
      vec3 cloth = mix(vec3(0.25, 0.3, 0.38), vec3(0.45, 0.32, 0.22),
        fract(seed * 11.0));
      c = mix(c, cloth, sofa);
      c = mix(c, vec3(0.2, 0.22, 0.2), frame);
    }
  } else if (t == far.x) {
    edge = min(near.y, 1.0 - h.z);
    c = wall * 0.82;
  } else if (d.y < 0.0) {
    edge = min(near.x, 1.0 - h.z);
    c = floor_;
  } else {
    edge = min(near.x, 1.0 - h.z);
    c = ceiling;
    if (kind != 0.0) c = mix(c, vec3(0.95), step(0.4, fract(h.z * 2.0)) * step(abs(h.x - 0.5), 0.12));
  }
  float corner = smoothstep(0.0, 0.15, edge);
  return c * (0.38 + 0.27 * corner) * (1.0 - 0.3 * h.z);
}
`;

export function cityBuildingMaterial(map: T.Texture) {
  map.flipY = false;
  const mat = new T.MeshStandardMaterial({
    map,
    vertexColors: true,
    roughness: 0.86,
  });
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "flat out vec4 vFacade;\nattribute vec4 facade;\n" +
      shader.vertexShader.replace(
        "#include <uv_vertex>",
        "#include <uv_vertex>\nvFacade = facade;",
      );
    shader.fragmentShader =
      "flat in vec4 vFacade;\n" +
      shader.fragmentShader
        .replace("void main() {", rooms + "void main() {")
        .replace("#include <map_fragment>", cells);
  };
  return mat;
}

const distance = (a: number[], b: number[]) =>
  Math.hypot(b[0] - a[0], b[1] - a[1]);
const mix = (a: number[], b: number[], t: number): [number, number] => [
  a[0] + t * (b[0] - a[0]),
  a[1] + t * (b[1] - a[1]),
];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(v, b));
const wallColours = [
  [0xffffff, 0xf2dfce, 0xe2d4c9, 0xd2b9a6],
  [0xfffcf1, 0xd7d1c2, 0xffefe5, 0xdbcebf],
  [0xfbf8ef, 0xc8cdd3, 0xe1dfca, 0xb8c7c7, 0xeae2d2, 0xb1bbc5],
  [0xffeee3, 0xfffdfa, 0xe1dbd0],
  [0xd3ccc4, 0xf2f2ec, 0xe2ddca],
  [0xf7f7f7, 0xd6e0ed, 0xeae3d5],
  [0xf9f6ee, 0xdbd6c9, 0xe2e3e6],
];

interface Street {
  kind: number;
  u: number;
  v: number;
  dx: number;
  dz: number;
  d: number;
}

// What "city-profiles.json" can say about one building.
interface Profile {
  use?: string;
  floors?: number;
  wall?: string;
  entry?: number[];
  roof?: string;
  ridge?: number;
  eave?: number;
  peak?: number;
}

type Profiles = Record<string, Record<string, Profile> | undefined>;
type Grade = (x: number, z: number) => number;

function frontages(rows: number[][], [x, z]: number[]) {
  const streets: Street[] = [];
  rows.forEach(([kind, ...flat]) => {
    if (kind > 5) return;
    for (let j = 2; j < flat.length; j += 2) {
      const u = x + flat[j - 2] / 10,
        v = z + flat[j - 1] / 10;
      const dx = (flat[j] - flat[j - 2]) / 10,
        dz = (flat[j + 1] - flat[j - 1]) / 10;
      const d = dx * dx + dz * dz;
      if (d > 0.05)
        streets.push({
          kind,
          u,
          v,
          dx,
          dz,
          d,
        });
    }
  });
  return streets;
}

function nearest(x: number, z: number, streets: Street[]) {
  let best = Infinity,
    result!: {
      x: number;
      z: number;
      line: Street;
    };
  for (const line of streets) {
    const { u, v, dx, dz, d, kind } = line;
    const t = clamp(((x - u) * dx + (z - v) * dz) / d, 0, 1);
    const a = u + dx * t,
      b = v + dz * t;
    const score = (a - x) ** 2 + (b - z) ** 2 + (kind === 5 ? 1050 : 0);
    if (score < best) {
      best = score;
      result = { x: a, z: b, line };
    }
  }
  return result;
}

// Prefer a mapped entrance. Otherwise choose an outward-facing edge with
// enough width for a door, favouring public streets over service drives.
function entrance(
  ring: Point[],
  lengths: number[],
  road: ReturnType<typeof nearest>,
  hints: Profile | undefined,
) {
  if (hints?.entry && lengths[hints.entry[0]] >= 1.55) return hints.entry;
  let side = lengths.indexOf(Math.max(...lengths)),
    best = Infinity;
  if (road)
    ring.forEach((a, i) => {
      const w = lengths[i];
      if (w < 1.76) return;
      const b = ring[(i + 1) % ring.length];
      const dx = road.x - (a[0] + b[0]) * 0.5,
        dz = road.z - (a[1] + b[1]) * 0.5;
      const d = Math.hypot(dx, dz);
      const facing = (dx * (b[1] - a[1]) - dz * (b[0] - a[0])) / (w * d);
      if (!d || facing <= 0) return;
      const score = d + 20 * (1 - facing) + Math.max(0, 5 - w) * 3;
      if (score < best) {
        best = score;
        side = i;
      }
    });
  return [side, 0.5];
}

function skinFor(
  hints: Profile | undefined,
  kind: string,
  tall: boolean,
  seed: number,
) {
  if (hints?.wall === "brick") return seed % 2 ? 0 : 3;
  if (hints?.wall === "stone" || hints?.wall === "concrete") return 4;
  if (hints?.wall === "wood") return 2;
  if (hints?.wall === "glass") return 6;
  if (kind === "plant") return 6;
  if (kind === "row") return seed % 3 === 1 ? 1 : 0;
  if (kind === "garage" || kind === "shed") return seed % 2 ? 2 : 3;
  if (tall || kind === "office") return [4, 5, 3, 6, 5, 4][seed % 6];
  return [0, 2, 1, 0, 3, 2, 2, 1, 0][seed % 9];
}

interface PlanOf {
  ring: Point[];
  lengths: number[];
  bays: number[];
  front: number;
  door: number;
  entry: [number, number];
  datum: number;
  foot: number;
  top: number;
  eave: number;
  floors: number;
  seed: number;
  kind: string;
  retail: boolean;
  service: boolean;
  skin: number;
  ridge: number;
  hip: boolean;
  visible?: (number[] | undefined)[];
  splits?: { t: number; p: Point }[][];
}

function planOf(
  row: number[],
  origin: number[],
  streets: Street[],
  hints: Profile | undefined,
  grade: Grade,
): PlanOf | undefined {
  const h = row[0],
    ring: Point[] = [];
  for (let j = 1; j < row.length; j += 2) {
    const p: Point = [origin[0] + row[j] / 10, origin[1] + row[j + 1] / 10];
    if (!ring.length || distance(ring.at(-1)!, p) > 0.03) ring.push(p);
  }
  if (ring.length > 1 && distance(ring[0], ring.at(-1)!) < 0.03) ring.pop();
  if (ring.length < 3) return;
  let area = 0,
    x = 0,
    z = 0;
  const lengths = ring.map(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    area += a * d - c * b;
    x += a;
    z += b;
    return Math.hypot(c - a, d - b);
  });
  if (area < 0.4) return;
  area *= 0.5;
  x /= ring.length;
  z /= ring.length;
  const id = wayID(row);
  const seed = Math.imul(id ^ (id >>> 16), 0x45d9f3b) >>> 0;
  const road = nearest(x, z, streets);
  const [front, fraction] =
    wellingtonEntry(origin, id) ?? entrance(ring, lengths, road, hints);
  const [a, b] = [ring[front], ring[(front + 1) % ring.length]];
  const small = h <= 3.25 && area < 105;
  const kind =
    hints?.use ??
    (small
      ? "garage"
      : h > 10.6
        ? "flats"
        : area > 360 && h < 10.5 && road?.line.kind <= 3
          ? "shop"
          : h < 9.6
            ? "house"
            : "office");
  const retail = kind === "shop",
    service = kind === "garage" || kind === "shed" || kind === "plant";
  const tall = h > 12 || (kind === "flats" && h >= 9);
  const skin = skinFor(hints, kind, tall, seed);
  const bays = lengths.map((w, i) =>
    Math.max(1, Math.round(w / (i === front || tall || retail ? 3.35 : 4.14))),
  );
  const door = clamp(Math.floor(fraction * bays[front]), 0, bays[front] - 1);
  const entry = mix(a, b, (door + 0.5) / bays[front]);
  const ground = ring.map((p) => grade(...p));
  const foot = Math.min(0, ...ground) - 0.2;
  const datum = grade(...entry) + 0.017;
  const top = Math.max(
    grade(x, z) + (hints?.peak ?? h),
    Math.max(...ground) + 2.39,
    datum + 2.56,
  );
  const long = lengths.indexOf(Math.max(...lengths));
  const ridge = hints?.ridge ?? long;
  const span = area / lengths[long];
  const pitched = hints?.roof
    ? hints.roof !== "flat"
    : !tall &&
      !retail &&
      h <= 9.5 &&
      (["house", "row", "garage", "shed"].includes(kind) || area < 200) &&
      area < 460;
  const rise = pitched
    ? hints?.eave
      ? hints.peak! - hints.eave
      : Math.min(
          3.35,
          span * 0.314,
          top -
            datum -
            (h >= 7 && (hints?.floors === 2 || seed % 4 !== 1) ? 5.37 : 3.14),
        )
    : 0;
  const eave = top - clamp(rise, 0, Math.max(0, top - datum - 2.43));
  const count =
    hints?.floors ?? Math.round((eave - datum) / (retail ? 3.62 : 3.04));
  const floors = clamp(
    count,
    Math.max(1, Math.ceil((eave - datum) / 4.29)),
    Math.max(1, Math.floor((eave - datum) / 2.43)),
  );
  const hip = hints?.roof ? hints.roof === "hipped" : (seed >>> 7) % 3 === 0;
  return {
    ring,
    lengths,
    bays,
    front,
    door,
    entry,
    datum,
    foot,
    top,
    eave,
    floors,
    seed,
    kind,
    retail,
    service,
    skin,
    ridge,
    hip,
  };
}

// Split the outline at the ridge once. Roof panels and the upper edges of
// the walls use the very same points, even on an L-shaped footprint.
function roofOf({
  ring,
  ridge,
  eave,
  top,
  hip,
}: {
  ring: Point[];
  ridge: number;
  eave: number;
  top: number;
  hip: boolean;
}) {
  const n = ring.length;
  const a = ring[ridge],
    b = ring[(ridge + 1) % n];
  const len = distance(a, b);
  const dx = (b[0] - a[0]) / len,
    dz = (b[1] - a[1]) / len;
  const cross = ([x, z]: number[]) => (z - a[1]) * dx - (x - a[0]) * dz;
  const along = ([x, z]: number[]) => (x - a[0]) * dx + (z - a[1]) * dz;
  const height = new Map<[number, number], number>();
  const cuts = new Map<number, { t: number; r: Point }>();
  const flat = () => {
    height.clear();
    cuts.clear();
    return { panels: [ring], cuts, level: () => top, along, cross, eave: top };
  };
  if (top - eave < 0.28) return flat();
  for (const p of ring) height.set(p, eave);
  const result = {
    cuts,
    level: (p: Point) => height.get(p),
    along,
    cross,
    eave,
  };
  if (hip && n === 4) {
    const c = ring[(ridge + 2) % n],
      d = ring[(ridge + 3) % n];
    // Keep the ridge inside both long sides on tapered lots.
    if (
      cross(c) > 0.1 &&
      cross(d) > 0.1 &&
      along(c) > along(d) &&
      Math.abs(cross(c) - cross(d)) < len * 0.18
    ) {
      const start = mix(a, d, 0.5),
        end = mix(b, c, 0.5);
      const t = Math.min(
        0.43,
        (0.38 * Math.min(cross(c), cross(d))) / distance(start, end),
      );
      const p = mix(start, end, t),
        q = mix(end, start, t);
      height.set(p, top);
      height.set(q, top);
      return {
        ...result,
        panels: [
          [a, b, q, p],
          [b, c, q],
          [c, d, p, q],
          [d, a, p],
        ] satisfies number[][][],
      };
    }
  }
  const dist = ring.map(cross);
  const lo = Math.min(...dist),
    hi = Math.max(...dist);
  const middle = (lo + hi) / 2;
  if (hi - lo < 1.25) return flat();
  const signed = dist.map((x) =>
    Math.abs(x - middle) < 0.025 ? 0 : x - middle,
  );
  const left: [number, number][] = [],
    right: [number, number][] = [];
  let joins = 0;
  for (let i = 0; i < n; i++) {
    const p = ring[i],
      j = (i + 1) % n,
      u = signed[i],
      v = signed[j];
    height.set(p, top - (Math.abs(u) * (top - eave) * 2) / (hi - lo));
    if (u <= 0) left.push(p);
    if (u >= 0) right.push(p);
    if (!u) joins++;
    if (u * v < 0) {
      const t = u / (u - v),
        r = mix(p, ring[j], t);
      cuts.set(i, { t, r });
      height.set(r, top);
      left.push(r);
      right.push(r);
      joins++;
    }
  }
  // Multiple disconnected lobes need separate ridges. A level cap avoids
  // drawing a roof across an open yard in those cases.
  if (joins !== 2 || left.length < 3 || right.length < 3) return flat();
  return { ...result, panels: [left, right] satisfies number[][][] };
}

// The city and street compilers need the same roof type and bay centres.
export function* cityPlans(
  key: string,
  data: CityTile,
  origin: number[],
  known?: Record<string, Profile>,
): Generator<[row: number[], plan: PlanOf]> {
  const streets = frontages(data.r, origin);
  for (const row of data.b) {
    const id = wayID(row);
    const plan = planOf(
      row,
      origin,
      streets,
      (profiles as Profiles)[key]?.[id] ?? known?.[id],
      () => 0,
    );
    if (plan) yield [row, plan];
  }
}

export function cityEntrances(key: string, data: CityTile, origin: number[]) {
  const entries: number[][] = [];
  for (const [, plan] of cityPlans(key, data, origin)) {
    if (plan.service || plan.lengths[plan.front] < 1.8) continue;
    const { ring, front, lengths, entry } = plan;
    const a = ring[front],
      b = ring[(front + 1) % ring.length],
      w = lengths[front];
    entries.push([...entry, (b[1] - a[1]) / w, (a[0] - b[0]) / w]);
  }
  return entries;
}

// Resolve both IDs after any hand-modelled replacements. Leave the original
// facade layout and collision edges on a podium hidden behind a tower.
function joinPlans(
  data: CityTile,
  makePlan: (row: number[]) => PlanOf | undefined,
) {
  const plans = new Map(
    data.b.map((row): [number, PlanOf | undefined] => [
      wayID(row),
      makePlan(row),
    ]),
  );
  const flat = (plan: PlanOf) => plan && plan.top === plan.eave;
  function split(plan: PlanOf, edge: number, t: number, p: [number, number]) {
    plan.splits ??= [];
    (plan.splits[edge] ??= []).push({ t, p });
  }
  for (const [low, high, edge, ...spans] of data.walls ?? []) {
    const base = plans.get(low)!,
      tower = plans.get(high)!;
    if (!flat(base) || !flat(tower) || tower.top < base.top) continue;
    (base.visible ??= [])[edge] = spans;
  }
  for (const [id, other, corner, edge, fraction, dir] of data.seams ?? []) {
    const plan = plans.get(id)!,
      next = plans.get(other)!;
    if (!flat(plan) || !flat(next)) continue;
    const ring = next.ring;
    const p = mix(ring[edge], ring[(edge + 1) % ring.length], fraction);
    plan.ring[corner] = p;
    split(next, edge, fraction, p);
    if (plan.top === next.top && plan.foot === next.foot) {
      const n = plan.ring.length;
      (plan.visible ??= [])[dir > 0 ? corner : (corner + n - 1) % n] = [0, 0];
      (next.visible ??= [])[edge] = dir > 0 ? [fraction, 1] : [0, fraction];
    }
  }
  // The corner and its neighbour's roof edge share one point, even in different tiles.
  for (const [id, index, t, x, z] of data.joints ?? []) {
    const plan = plans.get(id)!;
    if (!flat(plan)) continue;
    if (t) split(plan, index, t, [x, z]);
    else plan.ring[index] = [x, z];
  }
  return plans;
}

// One indexed mesh per tile. A complete storey of glazing, door hardware
// and trim is resolved from UVs on the wall itself.
// A house, shop or office that a player can buy and walk into, with what
// its walls show outside: per side the bay count, the facade mode and the
// pattern phase, and the door bay.
export interface LotPlan {
  id: string;
  use: Use;
  kind: string;
  price: number;
  ring: Point[];
  front: number;
  entry: [number, number];
  datum: number;
  storey: number;
  floors: number;
  skin: number;
  seed: number;
  sides: { bays: number; mode: number; phase: number; door: number }[];
}

export type CityFacade = (
  id: number,
  plan: PlanOf,
) => ((roof: ReturnType<typeof roofOf>) => void) | undefined;

export function cityBlocks(
  key: string,
  data: CityTile,
  origin: number[],
  grade: Grade,
  material: T.MeshStandardMaterial | T.MeshBasicMaterial,
  known?: Record<string, Profile>,
  modeled?: ReadonlySet<number[]>,
  drawFacade?: CityFacade,
) {
  const position: number[] = [],
    uv: number[] = [],
    facade: number[] = [],
    colour: number[] = [],
    indices: number[] = [],
    edges: number[][] = [],
    lots: LotPlan[] = [];
  const streets = frontages(data.r, origin);
  const tone = new T.Color();
  const whole = [0, 1];
  function vertex(
    [x, z]: number[],
    y: number,
    u: number,
    v: number,
    skin: number,
    floors: number,
    mode: number,
    door: number,
  ) {
    position.push(x, y, z);
    uv.push(u, v);
    facade.push(skin, floors, mode, door);
    colour.push(
      Math.round(tone.r * 255),
      Math.round(tone.g * 255),
      Math.round(tone.b * 255),
    );
  }
  const hints = (profiles as Profiles)[key];
  const makePlan = (row: number[]) => {
    const id = wayID(row);
    return planOf(row, origin, streets, hints?.[id] ?? known?.[id], grade);
  };
  const plans =
    data.walls || data.seams || data.joints ? joinPlans(data, makePlan) : null;
  for (const row of data.b) {
    const plan = plans ? plans.get(wayID(row)) : makePlan(row);
    if (!plan) continue;
    const {
      ring,
      lengths,
      bays,
      front,
      door,
      datum,
      foot,
      seed,
      skin,
      retail,
      service,
    } = plan;
    const exterior = modeled?.has(row);
    const walls = exterior ? undefined : drawFacade?.(wayID(row), plan);
    const roof = roofOf(plan);
    walls?.(roof);
    if (plan.splits) {
      const panel: Point[] = [];
      ring.forEach((p, i) => {
        panel.push(p);
        const cuts = plan.splits![i];
        if (cuts)
          for (const cut of cuts.sort((a, b) => a.t - b.t)) panel.push(cut.p);
      });
      roof.panels = [panel];
    }
    const floors =
      roof.eave === plan.eave
        ? plan.floors
        : Math.max(1, Math.round((plan.top - datum) / 3.08));
    const scale = floors / (roof.eave - datum);
    const tints = wallColours[skin];
    tone.setHex(tints[(seed >>> 12) % tints.length]);
    const use = service || lengths[front] < 1.8 ? null : useOf(plan.kind);
    const sides: LotPlan["sides"] = [];
    if (use)
      lots.push({
        id: lotId(key, wayID(row)),
        use,
        kind: plan.kind,
        price: lotPrice(plan.kind, row, origin),
        ring,
        front,
        entry: plan.entry,
        datum,
        storey: 1 / scale,
        floors,
        skin,
        seed,
        sides,
      });
    // Keep door positions and collision lines for custom walls and storefronts.
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      const entry = i === front && lengths[i] >= 1.55;
      const count = bays[i];
      const doorBay = entry ? count - door - 1 : -1;
      const mode = service
        ? entry && plan.kind !== "shed"
          ? GARAGE
          : PLAIN
        : lengths[i] < 1.55
          ? PLAIN
          : retail && entry
            ? SHOP
            : HOME;
      const phase = mode + 8 * ((seed + i * 7) % 97);
      sides.push({
        bays: count,
        mode,
        phase: (seed + i * 7) % 97,
        door: doorBay,
      });
      edges.push([...a, ...b, 0.04, foot, plan.top]);
      if (exterior || walls) continue;
      const spans = plan.visible?.[i] ?? whole;
      for (let j = 0; j < spans.length; j += 2) {
        const from = spans[j],
          to = spans[j + 1];
        if (from === to) continue;
        const start = from === 0 ? a : mix(a, b, from);
        const end = to === 1 ? b : mix(a, b, to);
        const u0 = count * (1 - from),
          u1 = count * (1 - to);
        // The positive XZ outline runs right to left from the street.
        const first = position.length / 3;
        const wall = (pt: number[], y: number, u: number) =>
          vertex(pt, y, u, (y - datum) * scale, skin, floors, phase, doorBay);
        wall(start, foot, u0);
        wall(start, roof.level(start)!, u0);
        wall(end, roof.level(end)!, u1);
        wall(end, foot, u1);
        indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
        const cut = roof.cuts.get(i);
        if (cut) {
          wall(cut.r, roof.level(cut.r)!, (1 - cut.t) * count);
          indices.push(first + 1, first + 4, first + 2);
        }
      }
    }
    if (exterior) continue;
    const tile = roof.eave === plan.top ? 3 : (seed >>> 9) % 3;
    tone.setScalar(0.76 + (0.24 * ((seed >>> 16) % 19)) / 18);
    for (const panel of roof.panels) {
      // Triangulate the GPU coordinates. At the city limits, rounding an
      // almost straight edge after triangulation can flip a thin face.
      const faces = T.ShapeUtils.triangulateShape(
        panel.map(([x, z]) => new T.Vector2(Math.fround(x), Math.fround(z))),
        [],
      );
      const first = position.length / 3;
      for (const p of panel)
        vertex(
          p,
          roof.level(p)!,
          roof.along(p) / 4.6,
          roof.cross(p) / 2.8,
          tile,
          0,
          ROOF,
          -1,
        );
      for (const [a, b, c] of faces)
        indices.push(first + a, first + c, first + b);
    }
  }
  if (!indices.length) return { mesh: null, edges, lots };
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("facade", new T.Int16BufferAttribute(facade, 4));
  g.setAttribute("color", new T.Uint8BufferAttribute(colour, 3, true));
  g.setIndex(indices);
  g.computeVertexNormals();
  const mesh = new T.Mesh(g, material);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  return { mesh, edges, lots };
}
