import { clinicApproach } from "./hs-site.ts";
import { laneCut } from "./service-grade.ts";
import { lesterPath } from "./lester-road.ts";
import { outsideVillage } from "./village-grade.ts";
import { replacesSegment, replacesWay } from "./grounds-replaced.ts";
import { strip, type Mark, type Strip } from "./street-joins.ts";
import type { Campus } from "./types.ts";
import { westmountRoads } from "./westmount.ts";

const widths: Record<string, number> = {
  secondary: 11,
  primary: 13,
  tertiary: 8,
  residential: 7,
  unclassified: 7,
  service: 5,
  cycleway: 3.5,
  pedestrian: 5,
  platform: 4,
};
export const width = (type: string) => widths[type] || 2.45;

// Roads with a measured width. Their markings are painted one by one.
const measured = [
  { type: "secondary", starts: [-152.38], width: 9, lines: true },
  { type: "residential", starts: [-890], width: 8.58, lines: true },
  { type: "residential", starts: [-457.44, -543.4], width: 8.6, lines: false },
  {
    type: "residential",
    starts: [-601.86, -701.2, -700.21, -819.34, -698.82],
    width: 8.6,
    lines: true,
  },
];

interface Segment {
  from: number[];
  to: number[];
  dir: number[];
  len: number;
  // False when the segment was cut short, so that it can't join a neighbour.
  exact: boolean;
  cut: number[][] | undefined;
  lines: boolean;
}

// Move the mapped ends of a way to the surveyed pavement it meets.
function trimApproaches(type: string, p: number[][]): number[][] {
  const [x, z] = p[0];
  // Keep both walks to the East Campus 1 plazas. The final sections
  // are now graded with the door thresholds in ec1-approaches.ts.
  if (
    type === "footway" &&
    ((x === 521.58 && z === -376.92) || (x === 528.56 && z === -383.81))
  )
    p = p.slice(1);
  if (p[0][0] > 755) return lesterPath(type, p) as number[][];
  if (p[0][0] < -120 && p[0][0] > -200)
    return clinicApproach(type, p) as number[][];
  return p;
}
function realign(type: string, p: number[][]) {
  const [x, z] = p[0];
  if (type === "service") {
    if (x === -502.87) return p.slice(0, 2);
    if (x === -685.24) return [[-687.23, -23.08], ...p.slice(1)];
    if (x === -653.24) return [[-659.54, -45.23], ...p.slice(1)];
  }
  // Rejoin the northbound approach just short of University Avenue West.
  if (type === "secondary" && x === -152.38)
    return [p[0], p[1], [-206.844, 693.975]];
  // End the south path at the new landing, outside the last stall.
  if (type === "footway" && x === 530.1 && z === 148.48)
    return [[536.91, 160.38], p[1]];
  return p;
}

// The walks on the bank south of Biology end at the modelled paving.
function trimBankWalk(ends: number[][]): number[][] | undefined {
  const [[x, z], [u, v]] = ends;
  if (
    (x === 22.27 && z === 187.84) ||
    (x === 26.32 && z === 187.69) ||
    (x === 26.43 && z === 183.53) ||
    (x === 20.02 && z === 211.89) ||
    (x === 23.82 && z === 150.87)
  )
    return;
  if (u <= 18.4 || u >= 23.2) return ends;
  const edge = z > 190 ? 17.832 : 18.392;
  return [
    [x, z],
    [edge, z + ((v - z) * (edge - x)) / (u - x)],
  ];
}

function segment(
  type: string,
  p: number[][],
  i: number,
  lines: boolean,
): Segment | undefined {
  const [x0, z0] = p[i - 1],
    [x1, z1] = p[i];
  const mx = (x0 + x1) / 2,
    mz = (z0 + z1) / 2;
  if (replacesSegment(type, p, i, mx, mz)) return;
  let ends: number[][] | undefined = outsideVillage(p[i - 1], p[i]);
  if (
    !ends ||
    Math.hypot(ends[1][0] - ends[0][0], ends[1][1] - ends[0][1]) < 0.08
  )
    return;
  if (type === "footway" && mx > 5.8 && mx < 27 && mz > 143 && mz < 216)
    ends = trimBankWalk(ends);
  if (!ends) return;
  const [[x, z], [u, v]] = ends;
  const len = Math.hypot(u - x, v - z);
  const onLane =
    (type === "service" || type === "footway") &&
    Math.min(x, u) < 297 &&
    Math.max(x, u) > 179 &&
    Math.min(z, v) < -6 &&
    Math.max(z, v) > -40;
  return {
    from: [x, z],
    to: [u, v],
    dir: [(u - x) / len, (v - z) / len],
    len,
    exact: x === x0 && z === z0 && u === x1 && v === z1,
    cut: onLane ? laneCut : undefined,
    lines:
      lines &&
      !(type === "unclassified" && mz > 21 && mz < 102 && mx < -49 && mx > -71),
  };
}

// The two edge vertices have to agree even for a bend too shallow or
// too short to admit a fillet. A longitudinal overlap leaves two curbs.
function tangent(
  seg: Segment,
  other: Segment | null | undefined,
  w: number,
): [number, number] | undefined {
  if (!other || !seg.exact || !other.exact) return;
  const d = seg.dir,
    o = other.dir;
  const scale = 1 + d[0] * o[0] + d[1] * o[1];
  // A tight bend with very short chords would fold the inside edge over
  // itself. In that case trim the overlapping ends at their intersection.
  const shift = w * 0.5 * Math.abs(d[0] * o[1] - o[0] * d[1]);
  if (scale < 0.94 || shift > 0.46 * scale * Math.min(seg.len, other.len))
    return;
  return [(d[0] + o[0]) / scale, (d[1] + o[1]) / scale];
}

function fillet(a: Segment, b: Segment, w: number) {
  const [ax, az] = a.dir,
    [bx, bz] = b.dir;
  const turn = Math.atan2(ax * bz - az * bx, ax * bx + az * bz),
    angle = Math.abs(turn);
  if (angle < 0.01 || angle > 2.4) return null;
  const half = Math.tan(angle / 2);
  const d = Math.min(
    Math.max(w >= 5 ? 14 : 4, w * 0.7) * half,
    a.len * 0.45,
    b.len * 0.45,
  );
  if (d / half < w * 0.55) return null;
  const [px, pz] = a.to;
  // Bound the deviation of the outside arc from its chords to 22 mm.
  const spacing = 2 * Math.acos(1 - 0.022 / (d / half + w / 2));
  const n = Math.max(1, Math.ceil(angle / spacing));
  const points = [],
    dirs: number[][] = [];
  const start = [px - ax * d, pz - az * d],
    end = [px + bx * d, pz + bz * d];
  const r = d / half,
    k = Math.sign(turn);
  const cx = start[0] - az * r * k,
    cz = start[1] + ax * r * k;
  for (let j = 0; j <= n; j++) {
    const q = (turn * j) / n,
      c = Math.cos(q),
      s = Math.sin(q);
    const dir = [ax * c - az * s, ax * s + az * c];
    dirs.push(dir);
    points.push(
      j === 0
        ? start
        : j === n
          ? end
          : [cx + dir[1] * r * k, cz - dir[0] * r * k],
    );
  }
  return { start, end, points, dirs };
}
// A one-way carriageway has white lines between its lanes and no centre
// line. Yellow marks its left edge only where the other half of a divided
// road runs beside it the other way. Room left over on the right is a
// bike lane or a shoulder behind a solid white line.
function laneMarks(w: number, [lanes, bike]: number[], divided: boolean) {
  const left = w / 2 - 0.3,
    room = w - 0.6 - (bike ? 1.5 : 0);
  const n = Math.max(1, Math.min(lanes || Infinity, Math.floor(room / 2.9)));
  const lane = Math.min(3.7, room / n),
    edge = left - n * lane;
  const marks: Mark[] = [];
  if (divided) marks.push([left, "yellow"]);
  for (let k = 1; k < n; k++) marks.push([left - k * lane, "dash"]);
  if (edge + w / 2 > 1.5) marks.push([edge, "white"]);
  return marks;
}

function divided(oneway: [type: string, line: number[][]][]) {
  const found = new Set<number[][]>();
  for (const [type, p] of oneway) {
    const w = width(type);
    let hits = 0,
      tries = 0;
    for (let i = 1; i < p.length; i++) {
      const [x0, z0] = p[i - 1],
        [x1, z1] = p[i];
      const len = Math.hypot(x1 - x0, z1 - z0);
      if (len < 2) continue;
      const dx = (x1 - x0) / len,
        dz = (z1 - z0) / len,
        mx = (x0 + x1) / 2,
        mz = (z0 + z1) / 2;
      tries++;
      search: for (const [, q] of oneway) {
        if (q === p) continue;
        for (let j = 1; j < q.length; j++) {
          const [u0, v0] = q[j - 1],
            [u1, v1] = q[j];
          const l = Math.hypot(u1 - u0, v1 - v0);
          if (l < 0.5) continue;
          const ex = (u1 - u0) / l,
            ez = (v1 - v0) / l;
          if (dx * ex + dz * ez > -0.9) continue;
          const along = (mx - u0) * ex + (mz - v0) * ez;
          if (along < 0 || along > l) continue;
          const gap = (u0 + ex * along - mx) * dz - (v0 + ez * along - mz) * dx;
          if (gap > w * 0.6 && gap < w + 12) {
            hits++;
            break search;
          }
        }
      }
    }
    if (tries && hits * 2 >= tries) found.add(p);
  }
  return found;
}

function road(
  ribbons: Strip[],
  line: number[][],
  type: string,
  oneway?: number[],
  pair = false,
) {
  let p = trimApproaches(type, line);
  if (p.length < 2 || replacesWay(type, p)) return;
  if (type === "secondary" && p[0][0] === -661.31)
    return westmountRoads(ribbons, road);
  const survey = measured.find(
    (m) => m.type === type && m.starts.includes(p[0][0]),
  );
  p = realign(type, p);
  const w = survey?.width ?? width(type),
    asphalt = w >= 5 && type !== "pedestrian",
    lines = w >= 7 && survey?.lines !== false;
  const last = p.length - 1,
    loop = last > 2 && p[0][0] === p[last][0] && p[0][1] === p[last][1];
  const segments: (Segment | undefined)[] = [];
  for (let i = 1; i <= last; i++) segments[i] = segment(type, p, i, lines);
  const before = (i: number) => segments[loop && i === 1 ? last : i - 1],
    after = (i: number) => segments[loop && i === last ? 1 : i + 1];

  const corners: ReturnType<typeof fillet>[] = [];
  for (let i = 1; i <= last; i++) {
    const a = segments[i],
      b = after(i);
    if (a?.exact && b?.exact) corners[i] = fillet(a, b, w);
  }
  if (loop) corners[0] = corners[last];

  function piece(
    s: Segment,
    a: number[],
    da: number[],
    c: number[],
    dc: number[],
  ) {
    const part = strip(a, c, da, dc, w, s.lines, asphalt, s.cut);
    if (survey) part.paint = false;
    else if (oneway) {
      part.paint = false;
      part.marks = laneMarks(w, oneway, pair);
    }
    ribbons.push(part);
  }
  for (let i = 1; i <= last; i++) {
    const s = segments[i];
    if (!s) continue;
    const lead = corners[i - 1],
      tail = corners[i];
    const start = lead ? undefined : tangent(s, before(i), w),
      end = tail ? undefined : tangent(s, after(i), w);
    // An end with no neighbour reaches a little into the way it meets.
    const reach = ([x, z]: number[], d: number) => [
      x + s.dir[0] * w * d,
      z + s.dir[1] * w * d,
    ];
    const a = lead
      ? lead.end
      : start || s.lines
        ? s.from
        : reach(s.from, -0.11);
    const c = tail ? tail.start : end || s.lines ? s.to : reach(s.to, 0.11);
    piece(s, a, start ?? s.dir, c, end ?? s.dir);
    for (let j = 1; tail && j < tail.points.length; j++)
      piece(
        s,
        tail.points[j - 1],
        tail.dirs[j - 1],
        tail.points[j],
        tail.dirs[j],
      );
  }
}

export function streetPlan(
  paths: Campus["paths"],
  oneway: Campus["oneway"] = [],
) {
  const ribbons: Strip[] = [];
  const tags = new Map(
    oneway.map(([x, z, u, v, ...rest]) => [`${x},${z},${u},${v}`, rest]),
  );
  const find = ([[x, z], [u, v]]: number[][]) =>
    tags.get(`${x},${z},${u},${v}`);
  const halves = divided(
    paths.filter(([type, p]) => find(p) && width(type) >= 7),
  );
  for (const [type, p] of paths) road(ribbons, p, type, find(p), halves.has(p));
  return ribbons;
}
