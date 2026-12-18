// Offline reader for the CC0 MakeHuman HM08 mesh and MPFB 2 system assets.
// All fitting happens in the source's Y-up decimetres before normalization.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { join } from "node:path";

const data = process.env.MPFB_DATA,
  assets = process.env.MH_ASSETS;
if (!data || !assets)
  throw Error(
    "Set MPFB_DATA and MH_ASSETS to the MPFB and MakeHuman data folders",
  );

export function obj(file: string) {
  const vertices: number[][] = [],
    coords: number[][] = [],
    faces: { group: string | undefined; corners: number[][] }[] = [];
  let group!: string;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (!/^(v |vt |f |g )/.test(line)) continue;
    const [type, ...values] = line.trim().split(/\s+/);
    if (type === "v") vertices.push(values.map(Number));
    if (type === "vt") coords.push([Number(values[0]), 1 - Number(values[1])]);
    if (type === "g") group = values[0];
    if (type === "f")
      faces.push({
        group,
        corners: values.map((pair) =>
          pair.split("/").map((s) => Number(s) - 1),
        ),
      });
  }
  return { vertices, coords, faces };
}
const base = obj(join(data, "3dobjs/base.obj"));
export const faceMesh = {
  ...base,
  faces: base.faces.filter((f) => f.group === "body"),
};
const targetCache = new Map<string, number[][]>();
function target(path: string) {
  if (!targetCache.has(path)) {
    const lines = gunzipSync(
      readFileSync(join(data!, "targets", path + ".target.gz")),
    ).toString();
    targetCache.set(
      path,
      lines
        .trim()
        .split("\n")
        .filter((s) => /^\s*\d/.test(s))
        .map((s) => s.trim().split(/\s+/).map(Number)),
    );
  }
  return targetCache.get(path);
}

function apply(verts: number[][], path: string, amount: number) {
  for (const [n, x, y, z] of target(path)!) {
    const p = verts[n];
    p[0] += x * amount;
    p[1] += y * amount;
    p[2] += z * amount;
  }
}
function joint(name: string, points: number[][]) {
  const ids = [
    ...new Set(
      base.faces
        .filter((f) => f.group === "joint-" + name)
        .flatMap((f) => f.corners.map((c) => c[0])),
    ),
  ];
  return [0, 1, 2].map(
    (k) => ids.reduce((sum, i) => sum + points[i][k], 0) / ids.length,
  );
}
// Keep the eye line and the outside of the neck consistent across heads.
// These are the normalized bind-space coordinates of the student rig.
export const heads: {
  mesh: number[][];
  scale: number[];
  fit: (value0: number[]) => [number, number, number];
}[] = [];
const bases = [
  [0.79, 0.13, 0.08],
  [0.13, 0.78, 0.09],
  [0.07, 0.08, 0.85],
];
for (const sex of ["male", "female"]) {
  for (const weights of bases) {
    const mesh = structuredClone(base.vertices);
    ["caucasian", "asian", "african"].forEach((name, i) =>
      apply(mesh, "macrodetails/" + name + "-" + sex + "-young", weights[i]),
    );
    apply(mesh, "mouth/mouth-angles-up", 0.29);
    const eye = joint("l-eye", mesh),
      female = sex === "female";
    const top = Math.max(...mesh.slice(0, 13380).map((p) => p[1]));
    const k = (female ? 0.106 : 0.111) / (top - eye[1]);
    const scale = [
      (female ? 0.0295 : 0.0305) / eye[0],
      Math.min(0.109, Math.max(0.096, k)),
      female ? 0.107 : 0.101,
    ];
    const fit = ([x, y, z]: number[]): [number, number, number] => {
      const height = (y - eye[1]) * scale[1] + (female ? 0.74 : 0.746);
      const depth = (z - eye[2]) * scale[2] + 0.072;
      return [x * scale[0], height, depth];
    };
    heads.push({ mesh, scale, fit });
  }
}
// Build a handful of coherent combinations from the native sculpt targets.
// Prefix * applies a matching target to both sides of the face.
const choices = {
  shape: [
    { "head/head-oval": 0.9 },
    { "head/head-round": 0.84, "*cheek/cheek-volume-incr": 0.36 },
    { "head/head-square": 0.95 },
    { "head/head-diamond": 0.87, "*cheek/cheek-bones-incr": 0.42 },
  ] satisfies [
    { "head/head-oval": number },
    { "head/head-round": number; "*cheek/cheek-volume-incr": number },
    { "head/head-square": number },
    { "head/head-diamond": number; "*cheek/cheek-bones-incr": number },
  ],
  jaw: [
    { "chin/chin-width-decr": 0.9, "chin/chin-triangle": 0.69 },
    { "chin/chin-width-incr": 0.9, "chin/chin-bones-incr": 0.9 },
    { "chin/chin-height-incr": 0.62, "chin/chin-prominent-incr": 0.65 },
    { "chin/chin-height-decr": 0.7, "chin/chin-bones-decr": 0.5 },
  ] satisfies [
    { "chin/chin-width-decr": number; "chin/chin-triangle": number },
    { "chin/chin-width-incr": number; "chin/chin-bones-incr": number },
    { "chin/chin-height-incr": number; "chin/chin-prominent-incr": number },
    { "chin/chin-height-decr": number; "chin/chin-bones-decr": number },
  ],
  nose: [
    { "nose/nose-scale-horiz-decr": 0.8, "nose/nose-point-width-decr": 0.52 },
    {
      "nose/nose-scale-horiz-incr": 0.9,
      "nose/nose-nostrils-width-incr": 0.36,
    },
    { "nose/nose-point-up": 0.81, "nose/nose-curve-concave": 0.8 },
    {
      "nose/nose-hump-incr": 0.8,
      "nose/nose-point-down": 0.52,
      "nose/nose-scale-depth-incr": 0.4,
    },
    { "nose/nose-scale-vert-decr": 0.67, "nose/nose-scale-depth-decr": 0.69 },
  ] satisfies [
    {
      "nose/nose-scale-horiz-decr": number;
      "nose/nose-point-width-decr": number;
    },
    {
      "nose/nose-scale-horiz-incr": number;
      "nose/nose-nostrils-width-incr": number;
    },
    { "nose/nose-point-up": number; "nose/nose-curve-concave": number },
    {
      "nose/nose-hump-incr": number;
      "nose/nose-point-down": number;
      "nose/nose-scale-depth-incr": number;
    },
    {
      "nose/nose-scale-vert-decr": number;
      "nose/nose-scale-depth-decr": number;
    },
  ],
  lips: [
    { "mouth/mouth-scale-horiz-incr": 0.77, "mouth/mouth-angles-up": 0.53 },
    {
      "mouth/mouth-lowerlip-height-incr": 0.7,
      "mouth/mouth-upperlip-height-incr": 0.77,
      "mouth/mouth-scale-depth-incr": 0.38,
    },
    {
      "mouth/mouth-upperlip-height-decr": 0.72,
      "mouth/mouth-lowerlip-height-decr": 0.77,
      "mouth/mouth-scale-horiz-decr": 0.36,
    },
  ] satisfies [
    { "mouth/mouth-scale-horiz-incr": number; "mouth/mouth-angles-up": number },
    {
      "mouth/mouth-lowerlip-height-incr": number;
      "mouth/mouth-upperlip-height-incr": number;
      "mouth/mouth-scale-depth-incr": number;
    },
    {
      "mouth/mouth-upperlip-height-decr": number;
      "mouth/mouth-lowerlip-height-decr": number;
      "mouth/mouth-scale-horiz-decr": number;
    },
  ],
  eyes: [
    { "*eyes/eye-height2-incr": 0.72, "*eyes/eye-height1-incr": 0.3 },
    { "*eyes/eye-height2-decr": 0.65, "*eyes/eye-height1-decr": 0.4 },
    { "*eyes/eye-corner1-up": 0.84, "*eyes/eye-corner2-down": 0.42 },
    { "*eyes/eye-corner1-down": 0.77, "*eyes/eye-corner2-up": 0.34 },
  ] satisfies [
    { "*eyes/eye-height2-incr": number; "*eyes/eye-height1-incr": number },
    { "*eyes/eye-height2-decr": number; "*eyes/eye-height1-decr": number },
    { "*eyes/eye-corner1-up": number; "*eyes/eye-corner2-down": number },
    { "*eyes/eye-corner1-down": number; "*eyes/eye-corner2-up": number },
  ],
};
export const features: Record<string, Map<number, number[]>> = {};
for (const [name, presets] of Object.entries(choices)) {
  for (const [i, blend] of presets.entries()) {
    const offsets = new Map<number, number[]>();
    for (const [path, strength] of Object.entries(blend)) {
      const targets =
        path[0] === "*"
          ? ["l-", "r-"].map((s) => path.slice(1).replace("/", "/" + s))
          : [path];
      for (const t of targets)
        for (const [id, x, y, z] of target(t)!) {
          if (!offsets.has(id)) offsets.set(id, [0, 0, 0]);
          const p = offsets.get(id)!;
          p[0] += x * strength * 0.1;
          p[1] += y * strength * 0.1;
          p[2] += z * strength * 0.1;
        }
    }
    features[name + (i + 1)] = offsets;
  }
}
export function accessory(collection: string, name: string) {
  const folder = join(assets!, collection, name);
  const meta = readFileSync(join(folder, name + ".mhclo"), "utf8");
  const map = meta
    .split(/^verts 0\s*$/m)[1]
    .trim()
    .split("\n")
    .filter((s) => /^\s*\d/.test(s))
    .map((s) => s.trim().split(/\s+/).map(Number));
  const dims = ["x", "y", "z"].map((k) =>
    meta
      .match(new RegExp("^" + k + "_scale (.*)$", "m"))![1]
      .trim()
      .split(/\s+/)
      .map(Number),
  );
  const surface = obj(join(folder, name + ".obj"));
  const fit = heads.map(({ mesh, fit }) => {
    const scale = dims.map(
      ([a, b, length], k) => Math.abs(mesh[a][k] - mesh[b][k]) / length,
    );
    return surface.vertices.map((_, i) => {
      const row = map[i];
      if (row.length === 1) return fit(mesh[row[0]]);
      return fit(
        scale.map(
          (s, k) =>
            row[6 + k] * s +
            mesh[row[0]][k] * row[3] +
            mesh[row[1]][k] * row[4] +
            mesh[row[2]][k] * row[5],
        ),
      );
    });
  });
  return { surface, fit };
}
