import type { Door, DoorWith } from "./types.ts";
import type { Group } from "three";
import { SphereGeometry } from "three";
import { Build, textures as t } from "./build.ts";
import {
  pane,
  rail,
  pull,
  exitBar,
  hinges,
  hingedLeaves,
} from "./door-joinery.ts";

const bronze = 0x3d3834,
  alloy = 0xb8b6ab,
  charcoal = 0x343334;
interface Recipe {
  sill: number;
  crown: number;
  colour?: number;
  fire?: boolean;
  infill?: number;
  paint?: number;
  meeting?: number;
}
interface Profile extends Recipe {
  colour: number;
  clear: number;
  post: number;
  inside?: boolean | undefined;
  direction: number;
  high: number;
}
const profiles: Record<string, Recipe> = {
  "3001 porch": { sill: 0.016, crown: 3.301, colour: 0x37332f },
  "3002 porch": { sill: 0.016, crown: 3.301, colour: 0x37332f },
  2085: { sill: 0.066, crown: 4.224, colour: 0x55534e },
  "2085 inner": { sill: 0.036, crown: 3.326, fire: true },
  2075: { sill: 0.031, crown: 3.245 },
  2095: { sill: 0.087, crown: 3.357, infill: 0x844324 },
  2093: { sill: 0.044, crown: 2.517, infill: 0x854224 },
  1109: { sill: 0.012, crown: 3.588, infill: 0x95512d },
  "1109 inner": { sill: 0.014, crown: 3.589, infill: 0x91502b },
  2068: { sill: 0.041, crown: 2.523, fire: true },
  "2068 B": { sill: 0.013, crown: 2.525, fire: true },
  1104: { sill: 0.012, crown: 2.459, fire: true },
  1091: { sill: 0.013, crown: 2.524, fire: true },
  6801: { sill: 0.013, crown: 2.504, fire: true },
  5801: { sill: 0.013, crown: 2.504, fire: true },
  4101: { sill: 0.013, crown: 2.504, fire: true },
  3080: { sill: 0.013, crown: 2.504, fire: true },
  "3080 B": { sill: 0.013, crown: 2.503, fire: true },
  "3012A": { sill: 0.012, crown: 2.524 },
  "3084B": { sill: 0.012, crown: 2.518 },
};

// The third light is fixed at 2085. It continues above the right-hand
// sidelite. The powered header stops just after the moving pair.
function fixedFrame(b: Build, d: Door, p: Profile) {
  const { clear, post, crown, sill, colour, high, fire } = p;
  const glass = d.internal ? t.insideGlass : t.atrium;
  const surplus = (d.width - clear) / 2;
  const light = surplus > 0.185;
  const jamb = light ? 0.064 : surplus;
  const bottom = sill - 0.006;
  const head = high + 0.118;
  const mid = (high + bottom) / 2;
  const cap = crown - head;
  for (const s of [-1, 1]) {
    const edge = (s * (clear + jamb)) / 2;
    b.box(edge, mid, 0, jamb, high - bottom, 0.128, colour, 0, 0, 0, t.zinc);
    if (light) {
      const span = surplus - jamb - 0.052;
      const x = s * (clear / 2 + jamb + span / 2);
      b.box(
        (s * (d.width - 0.052)) / 2,
        mid,
        0,
        0.052,
        high - bottom,
        0.119,
        bronze,
        0,
        0,
        0,
        t.zinc,
      );
      pane(
        b,
        x,
        mid,
        -0.022,
        span,
        high - bottom,
        glass,
        fire ? 0x776f62 : 0x94999a,
      );
      rail(b, x, sill + 0.069, -0.004, span, 0.143, 0.094, bronze);
      rail(b, x, 1.04 + sill, -0.004, span, 0.078, 0.094, bronze);
    }
  }
  if (post)
    b.box(0, mid, 0, post, high - bottom, 0.131, colour, 0, 0, 0, t.zinc);
  b.box(0, high + 0.059, 0, d.width, 0.118, 0.139, colour, 0, 0, 0, t.zinc);
  b.box(0, sill, 0, d.width - 0.02, 0.018, 0.142, 0x99958c, 0, 0, 0, t.zinc);
  if (fire || cap < 0.315) {
    b.box(
      0,
      head + cap / 2,
      -0.034,
      d.width,
      cap,
      0.104,
      fire ? charcoal : bronze,
    );
  } else {
    pane(b, 0, head + cap / 2, -0.023, d.width - 0.088, cap, glass, 0x80919a);
    b.box(0, crown - 0.029, 0, d.width, 0.058, 0.131, bronze, 0, 0, 0, t.zinc);
    const divisions = light ? [-(clear + jamb) / 2, (clear + jamb) / 2] : [0];
    for (const x of [
      -(d.width - 0.049) / 2,
      ...divisions,
      (d.width - 0.049) / 2,
    ])
      b.box(
        x,
        (crown + head - 0.058) / 2,
        0,
        0.049,
        cap - 0.058,
        0.112,
        bronze,
        0,
        0,
        0,
        t.zinc,
      );
  }
  if (d.assist) {
    b.box(
      -0.048,
      high + 0.05,
      0.078,
      clear + 0.217,
      0.18,
      0.114,
      0x646564,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(
      -0.048,
      high + 0.117,
      0.14,
      clear + 0.193,
      0.011,
      0.016,
      alloy,
      0,
      0,
      0,
      t.zinc,
    );
  }
}

// Dark double doors in the faculty walk-through have short narrow lights,
// kick plates and silver closers. Form the opening through the leaf.
function stairLeaf(b: Build, p: Profile, w: number, s: number) {
  const { sill, high, direction } = p;
  const x = (-s * w) / 2,
    top = high - 0.007,
    low = sill + 0.018;
  const slot = Math.min(0.161, w * 0.185);
  const axis = -s * (w - 0.246),
    left = 0.246 - slot / 2,
    right = w - slot - left;
  const steel = (u: number, y: number, width: number, h: number) =>
    b.box(u, y, 0, width, h, 0.048, p.paint ?? charcoal, 0, 0, 0, t.painted);
  steel(x, (low + 1.331) / 2, w, 1.331 - low);
  steel(x, (top + 1.704) / 2, w, top - 1.704);
  steel(-s * (w - left / 2), 1.5175, left, 0.373);
  steel((-s * right) / 2, 1.5175, right, 0.373);
  pane(b, axis, 1.5175, 0, slot, 0.373, t.insideGlass);
  for (const f of [-1, 1]) {
    b.box(
      x,
      low + 0.074,
      f * 0.027,
      w - 0.012,
      0.146,
      0.009,
      alloy,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(
      -s * (w - 0.103),
      1.007,
      f * 0.028,
      0.068,
      0.333,
      0.012,
      0x888783,
      0,
      0,
      0,
      t.zinc,
    );
  }
  const u = -s * 0.202;
  b.box(
    u,
    top - 0.058,
    0.054 * direction,
    0.294,
    0.079,
    0.068,
    alloy,
    0,
    0,
    0,
    t.zinc,
  );
  b.box(
    u + s * 0.067,
    top - 0.006,
    0.077 * direction,
    0.195,
    0.019,
    0.025,
    0x6f6d6a,
    0,
    0,
    0,
    t.zinc,
  );
  pull(b, -s * (w - 0.103), 1.015, direction, alloy, 0.22);
  exitBar(b, x, 1.016, w, s, -direction);
}

function screenLeaf(b: Build, p: Profile, w: number, s: number) {
  const { sill, high, colour, direction, infill, inside } = p;
  const low = sill + 0.021,
    top = high - 0.008;
  const x = (-s * w) / 2,
    heel = 0.073,
    latch = 0.109,
    span = w - heel - latch;
  const centre = -s * (heel + span / 2),
    handle = -s * (w - 0.068);
  const middle = sill + 1.04,
    foot = infill ? 0.228 : 0.154;
  rail(b, (-s * heel) / 2, (low + top) / 2, 0, heel, top - low, 0.054, colour);
  rail(
    b,
    -s * (w - latch / 2),
    (low + top) / 2,
    0,
    latch,
    top - low,
    0.054,
    colour,
  );
  rail(b, centre, top - 0.054, 0, span, 0.108, 0.051, colour);
  rail(b, centre, middle, 0, span, 0.121, 0.052, colour);
  rail(b, centre, low + foot / 2, 0, span, foot, 0.053, colour);
  if (infill) {
    b.box(
      centre,
      (middle - 0.059 + low + foot) / 2,
      0,
      span,
      middle - 0.059 - low - foot,
      0.026,
      infill,
      0,
      0,
      0,
      t.painted,
    );
  }
  const a = infill ? middle + 0.059 : low + foot;
  pane(
    b,
    centre,
    (top - 0.108 + a) / 2,
    0,
    span,
    top - 0.108 - a,
    inside ? t.insideGlass : t.atrium,
    0x9da6a5,
  );
  // Flush bolts on the narrow inactive leaf leave the rail clear.
  if (w < 0.51) return;
  pull(b, handle, middle, direction, alloy);
  exitBar(b, x, middle, w, s, -direction);
}

// The Tutte Room has two pairs of solid, almost black leaves with
// polished round knobs and a green return just behind the dark jamb.
const knob = new SphereGeometry(0.5, 8, 5);
function tutteDoor(b: Build, p: Profile, w: number, s: number) {
  const x = (-s * w) / 2,
    mid = (p.high + p.sill) / 2;
  b.box(
    x,
    mid,
    0,
    w,
    p.high - p.sill - 0.014,
    0.047,
    0x212022,
    0,
    0,
    0,
    t.painted,
  );
  if (s < 0) return;
  const at = -s * (w - 0.083);
  for (const edge of [-1, 1]) {
    b.pole(
      at,
      1.019,
      0.028 * edge,
      0.092,
      0.015,
      0xb7b8b5,
      0,
      Math.PI / 2,
      0,
      t.zinc,
    );
    b.pole(
      at,
      1.019,
      0.051 * edge,
      0.035,
      0.054,
      0x8e918f,
      0,
      Math.PI / 2,
      0,
      t.zinc,
    );
    b.shape(
      knob,
      at,
      1.019,
      0.087 * edge,
      0.068,
      0.068,
      0.061,
      0xb0b0ab,
      0,
      0,
      0,
      t.zinc,
    );
  }
}

export function mathEntrance(pivot: Group, d: DoorWith<"name">) {
  const tutte = d.classroom === "5501";
  const recipe: Recipe = tutte
    ? { sill: 0.009, crown: 2.266, fire: true, colour: 0x2c2827 }
    : d.classroom
      ? {
          sill: 0.01,
          crown: 2.266,
          fire: true,
          colour: 0xaca89f,
          paint: d.classroom === "1085" ? 0x77302a : 0x383a40,
        }
      : d.meeting
        ? { sill: 0.012, crown: 3.307, colour: 0x312e2c, meeting: d.meeting }
        : profiles[d.name];
  const profile: Profile = {
    colour: bronze,
    clear: d.clear ?? d.width - 0.128,
    post: d.post ?? 0,
    inside: d.internal,
    direction: d.swing ?? 1,
    ...recipe,
    high: recipe.sill + 2.116,
  };
  const frame = new Build(Infinity);
  fixedFrame(frame, d, profile);
  if (tutte) {
    for (const side of [-1, 1]) {
      frame.box(
        side * (profile.clear / 2 + 0.021),
        1.081,
        0.071,
        0.041,
        2.142,
        0.014,
        0x827e34,
      );
    }
    frame.box(0, 2.171, 0.078, profile.clear + 0.091, 0.075, 0.027, 0x827e34);
  }
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, profile, (s: number, w) => {
    const b = new Build(Infinity);
    if (tutte) tutteDoor(b, profile, w, s);
    else if (profile.fire) stairLeaf(b, profile, w, s);
    else screenLeaf(b, profile, w, s);
    hinges(b, s, profile.direction, profile.sill, profile.high, 0x77726a);
    return b.finish();
  });
}
