import type { Material } from "three";
import type { Door, DoorWith } from "./types.ts";
import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";

// Every leaf hangs from its jamb at the origin. It is w wide and goes toward
// -side along X.

// Charcoal fire doors in the E3 tower. Narrow vertical light
// with a high transom and a low stainless kickplate.
export function linkLeaf(leaf: Build, w: number, side: number) {
  const x = -side * w * 0.5;
  const colour = 0x393a3b;
  leaf.box(x, 0.481, 0, w, 0.955, 0.082, colour);
  leaf.box(x, 2.242, 0, w, 0.361, 0.082, colour);
  leaf.box(-side * (w - 0.151), 1.514, 0, 0.302, 1.121, 0.082, colour);
  leaf.box(
    (-side * (w - 0.451)) / 2,
    1.514,
    0,
    w - 0.451,
    1.121,
    0.082,
    colour,
  );
  leaf.box(
    -side * (w - 0.376),
    1.514,
    0,
    0.147,
    1.121,
    0.029,
    0xffffff,
    0,
    0,
    0,
    t.insideGlass,
  );
  for (const f of [-1, 1]) {
    leaf.box(x, 0.118, 0.044 * f, w, 0.207, 0.015, 0x898686);
    leaf.box(
      -side * (w - 0.162),
      1.106,
      f * 0.068,
      0.113,
      0.296,
      0.031,
      0x8a8683,
    );
    leaf.box(
      -side * (w - 0.21),
      1.137,
      0.124 * f,
      0.222,
      0.038,
      0.087,
      0xc0bcad,
    );
    leaf.pole(
      -side * (w - 0.691),
      1.476,
      0.053 * f,
      0.193,
      0.01,
      0xf6b800,
      0,
      Math.PI / 2,
    );
    leaf.box(
      -side * (w - 0.691),
      1.336,
      0.054 * f,
      0.172,
      0.082,
      0.014,
      0x155794,
    );
  }
}

export function lectureLeaf(
  leaf: Build,
  d: Door,
  w: number,
  side: number,
  hardware: number,
) {
  const x = -side * w * 0.5;
  const wood = d.finish ?? 0xae8a60;
  // The vision light sits next to the meeting stile.
  leaf.box(x, 0.38, 0, w - 0.009, 0.728, 0.071, wood);
  leaf.box(x, 2.247, 0, w - 0.009, 0.43, 0.071, wood);
  leaf.box(-side * 0.339, 1.388, 0, 0.665, 1.293, 0.071, wood);
  leaf.box(-side * (w - 0.091), 1.388, 0, 0.172, 1.293, 0.071, wood);
  const u = -side * (w * 0.5 + 0.246);
  leaf.box(
    u,
    1.389,
    0,
    w - 0.837,
    1.305,
    0.027,
    0xffffff,
    0,
    0,
    0,
    t.insideGlass,
  );
  for (const face of [-1, 1]) {
    for (const s of [-1, 1]) {
      leaf.box(
        u + s * (w - 0.847) * 0.5,
        1.39,
        face * 0.037,
        0.024,
        1.322,
        0.019,
        0x303137,
      );
      leaf.box(
        u,
        1.39 + s * 0.645,
        face * 0.037,
        w - 0.839,
        0.026,
        0.02,
        0x303137,
      );
    }
    leaf.box(
      -side * (w - 0.113),
      1.058,
      face * 0.071,
      0.043,
      0.427,
      0.044,
      hardware,
    );
    leaf.box(x, 0.143, face * 0.041, w - 0.061, 0.22, 0.019, hardware);
  }
}

export function glazedLeaf(
  leaf: Build,
  d: Door,
  w: number,
  side: number,
  hardware: number,
  glass: Material,
) {
  const x = -side * w * 0.5;
  for (const at of [0, -side * w])
    leaf.box(at, 1.234, 0, 0.081, 2.434, 0.09, hardware);
  for (const [y, h] of [
    [0.173, 0.294],
    [1.08, 0.088],
    [2.42, 0.101],
  ])
    leaf.box(x, y, 0, w, h, 0.094, hardware);
  for (const f of [-1, 1]) {
    leaf.box(x, 1.076, f * 0.104, w - 0.22, 0.057, 0.046, 0xbbbbb2);
  }
  leaf.box(
    x,
    1.327,
    0,
    w - 0.054,
    2.143,
    0.034,
    d.building === "C2" ? 0x514e44 : 0xb9d3de,
    0,
    0,
    0,
    glass,
  );
}

// One latch-side vision light and a full-width crash bar. Orient the
// light on the left as seen from DC and on the right outside Stair 3.
export function engineeringStairDoor(
  leaf: Build,
  d: DoorWith<"name">,
  w: number,
) {
  const third = d.name === "Stair 3",
    dc = d.name === "Davis 2",
    finish = d.floor ? 0xe2d9ca : third ? 0x534e4d : 0x8b8982;
  const slot = w - 0.241;
  leaf.box(w * 0.5, 0.463, 0, w, 0.908, 0.076, finish);
  leaf.box(w * 0.5, 2.252, 0, w, 0.36, 0.076, finish);
  // The stiles butt against the rails at the bottom and top of the light.
  const sill = 0.463 + 0.908 / 2,
    head = 2.252 - 0.36 / 2;
  const centre = (head + sill) / 2,
    rise = head - sill;
  leaf.box((slot - 0.061) / 2, centre, 0, slot - 0.061, rise, 0.076, finish);
  leaf.box(
    (slot + 0.061 + w) * 0.5,
    centre,
    0,
    w - slot - 0.061,
    rise,
    0.076,
    finish,
  );
  leaf.box(
    slot,
    1.494,
    0,
    0.121,
    1.166,
    0.024,
    0xc1cfd0,
    0,
    0,
    0,
    t.insideGlass,
  );
  for (const k of [-1, 1]) {
    leaf.box(w * 0.5, 0.114, k * 0.043, w - 0.036, 0.189, 0.012, 0xaaa7a1);
    leaf.box(w * 0.5, 1.055, k * 0.081, w - 0.153, 0.074, 0.079, 0x797774);
    leaf.box(w * 0.5, 1.068, k * 0.129, w - 0.204, 0.059, 0.048, 0xc9c4b4);
    leaf.box(w - 0.108, 1.09, k * 0.083, 0.122, 0.179, 0.079, 0x524f47);
    leaf.box(w - 0.108, 1.094, k * 0.139, 0.098, 0.079, 0.044, 0xb3b2ab);
  }
  if (d.floor) {
    leaf.sign(
      w * 0.409,
      1.732,
      0.046,
      0.245,
      0.284,
      0,
      String(d.floor),
      "#e2d9ca",
      "#171919",
    );
    leaf.sign(
      w * 0.409,
      1.525,
      0.046,
      0.308,
      0.096,
      0,
      d.name.toUpperCase(),
      "#e2d9ca",
      "#171919",
    );
    leaf.box(w * 0.478, 1.031, 0.144, w - 0.16, 0.072, 0.045, 0x222124);
    return;
  }
  const outside = dc ? -1 : 1;
  const label = third ? "3" : dc ? "2" : d.name === "Upper passage" ? "3" : "2";
  leaf.sign(
    w * 0.417,
    1.689,
    0.046 * outside,
    third ? 0.233 : 0.122,
    third ? 0.29 : 0.117,
    outside > 0 ? 0 : Math.PI,
    label,
    third ? "#514c4b" : "#e2decc",
    third ? "#e8dfca" : "#191a17",
  );
  if (third) {
    leaf.sign(
      w * 0.417,
      1.476,
      0.046,
      0.392,
      0.105,
      0,
      "STAIR 3",
      "#514c4b",
      "#ede4d1",
    );
    leaf.pole(
      slot - 0.182,
      1.497,
      0.048,
      0.179,
      0.013,
      0xf0b620,
      0,
      Math.PI / 2,
    );
    leaf.sign(
      slot - 0.182,
      1.496,
      0.061,
      0.173,
      0.047,
      0,
      "CAUTION",
      "#211e16",
      "#fff",
    );
    leaf.box(slot - 0.182, 1.369, 0.045, 0.154, 0.077, 0.013, 0x27609b);
  }
}
