import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { chairShell, chairSled } from "./student-chair.ts";
import { detail } from "./health-detail.ts";
import { obstacle } from "./ev1-tables.ts";
import { ev2Chairs, ev2Tables } from "./ev2-floor.ts";
const black = 0x1b2026,
  aluminum = 0x8c9292,
  base = 0x393e40,
  ivory = 0xf1eee4;
const seats: Record<string, number> = {
  loose: 0x334b51,
  seminar: 0x435960,
  studio: 0x26292a,
  bar: 0x454745,
  charge: 0x414948,
  conference: 0x263139,
  commons: 0x636844,
};
function station(
  b: Build,
  {
    x,
    floor: y,
    z,
    angle: a,
    style,
    room,
  }: {
    x: number;
    floor: number;
    z: number;
    angle: number;
    style: string;
    room: number;
  },
  i: number,
) {
  const c = Math.cos(a),
    s = Math.sin(a),
    paired = style === "drafting";
  const box = (
    u: number,
    h: number,
    d: number,
    w: number,
    H: number,
    D: number,
    m: number,
    tilt = 0,
  ) => b.box(x + c * u + s * d, y + h, z - s * u + c * d, w, H, D, m, a, tilt);
  const h = 0.751,
    x0 = paired ? -0.206 : 0;
  box(0, h + 0.013, 0.442, 0.396, 0.024, 0.148, black);
  box(0.294, h + 0.019, 0.447, 0.068, 0.036, 0.102, base);
  box(0, h + 0.019, 0.771, 0.257, 0.037, 0.199, base);
  box(0, h + 0.141, 0.807, 0.069, 0.244, 0.049, base);
  const w = paired ? 0.422 : 0.582;
  if (paired) box(0, h + 0.257, 0.806, 0.521, 0.045, 0.053, base);
  const state = i % 13;
  for (const u of paired ? [x0, 0.228] : [x0]) {
    box(u, h + 0.357, 0.776, w, 0.341, 0.043, black, -0.074);
    box(
      u,
      h + 0.361,
      0.752,
      w - 0.025,
      0.299,
      0.008,
      state === 2
        ? 0x524f4b
        : state === 8
          ? 0x344657
          : state === 1
            ? 0x253540
            : 0x141b22,
      -0.074,
    );
    box(
      u - w * 0.382,
      h + 0.206,
      0.742,
      0.009,
      0.004,
      0.004,
      state === 2 ? 0xffac64 : 0x9fc16d,
    );
  }
  if ((room as string | number) === "1002A" && i === 0) {
    // ETIS' projector switch sits below the first monitor. It faces the
    // leading station beside the drop screen and lectern.
    box(0.167, 0.912, 0.729, 0.138, 0.049, 0.084, 0x636869);
    box(0.211, 0.913, 0.683, 0.014, 0.016, 0.012, 0xda5831);
  }
}
function shell(
  b: Build,
  seat: {
    floor: number;
    id: string;
    room: number;
    x: number;
    y: number;
    z: number;
    angle: number;
    style: string;
  },
  i: number,
) {
  const { x, z, angle: a, style, floor: y } = seat;
  const raised = style === "bar",
    computer = style === "workstation" || style === "drafting";
  const dy = raised ? 0.157 : 0.006;
  b.shape(chairShell, x, y + dy, z, 1, 1, 1, seats[style] ?? black, a);
  if (raised) {
    b.shape(chairSled, x, y + 0.009, z, 1, 1.334, 1, aluminum, a, 0, 0, t.zinc);
    b.box(x, y + 0.178, z - 0.228, 0.465, 0.026, 0.031, aluminum);
  } else if (computer || style === "studio" || style === "conference") {
    // Rolling task chairs in the computing rooms and at the loose KI tables.
    b.pole(x, y + 0.227, z, 0.071, 0.383, base);
    for (const angle of [a + 0.636, a - 0.936])
      b.box(x, y + 0.067, z, 0.476, 0.04, 0.053, black, angle);
    for (const sign of [-1, 1])
      b.box(x + 0.159 * sign, y + 0.032, z, 0.066, 0.061, 0.351, black);
    if (computer) station(b, seat, i);
  } else {
    b.shape(chairSled, x, y + 0.006, z, 1, 1, 1, aluminum, a, 0, 0, t.zinc);
  }
  b.contact(x, z, 0.723, 0.726, y + 0.013, a);
  obstacle(b, x, y, z, 0.419, 0.426, 0.801);
}
function table(
  b: Build,
  {
    style,
    x,
    floor: y,
    z,
    w,
    d,
  }: {
    style: string;
    x: number;
    floor: number;
    z: number;
    w: number;
    d: number;
  },
) {
  const high = style === "bar",
    power = style === "charge",
    computer = style === "workstation" || style === "drafting";
  const wood = style === "conference" || style === "commons";
  const top = y + (high ? 0.912 : 0.751);
  const finish =
    style === "studio"
      ? ivory
      : wood
        ? 0xad7a4b
        : high || power
          ? 0xbca689
          : computer
            ? 0xbebbb5
            : style === "seminar"
              ? 0xc4af8a
              : 0xe2c192;
  const edge =
    style === "studio" || computer ? 0x484847 : wood ? 0x664632 : 0x946f4a;
  const vertical = d > w,
    u = vertical ? d : w,
    v = vertical ? w : d,
    angle = vertical ? Math.PI / 2 : 0;
  const at = (
    a: number,
    k: number,
    h: number,
    s: number,
    H: number,
    f: number,
    m: number,
  ) =>
    b.box(
      x + (vertical ? k : a),
      h,
      z + (vertical ? -a : k),
      s,
      H,
      f,
      m,
      angle,
    );
  b.box(x, top - 0.022, z, w, 0.044, d, finish);
  b.box(x, top - 0.052, z, w - 0.012, 0.018, d - 0.012, edge);
  const n = high ? 4 : u > 3.9 ? 3 : 2;
  const height = top - y - 0.09;
  for (let j = 0; j < n; j++) {
    const a = (j / (n - 1) - 0.5) * (u - 0.308);
    if (style === "studio") {
      for (const s of [-1, 1])
        at(
          a,
          s * (v * 0.5 - 0.091),
          y + height / 2 + 0.018,
          0.043,
          height + 0.033,
          0.048,
          black,
        );
    } else {
      at(a, 0, y + height / 2 + 0.022, 0.064, height + 0.038, 0.09, base);
      at(a, 0, y + 0.036, 0.063, 0.065, v - 0.082, base);
      at(a, 0, top - 0.071, 0.064, 0.034, v - 0.059, aluminum);
    }
  }
  at(0, 0, top - 0.112, u - 0.336, 0.097, 0.054, base);
  if (computer || style === "seminar") {
    at(
      0,
      computer ? (vertical ? 0.237 : -0.237) : -0.168,
      top - 0.203,
      u - 0.273,
      0.266,
      0.026,
      computer ? 0x666665 : 0x787771,
    );
  }
  if (power || wood || high) {
    const count = high ? 4 : power ? 2 : 1;
    for (let k = 0; k < count; k++) {
      const x0 = x + ((k + 0.5) / count - 0.5) * w;
      b.box(x0, top + 0.007, z, 0.241, 0.014, 0.139, black);
      for (const sign of [-1, 1])
        b.box(x0 + 0.056 * sign, top + 0.016, z, 0.068, 0.005, 0.08, 0x696b67);
    }
  }
  b.contact(x, z, w + 0.404, d + 0.423, y + 0.005);
  obstacle(b, x, y, z, w, d, top - y);
}
export function ev2Furniture(b: Build) {
  for (const room of new Set(ev2Tables.map((d) => d.room))) {
    const tables = ev2Tables.filter((d) => d.room === room);
    const avg = (k: string) =>
      tables.reduce((sum, d) => sum + (d[k as keyof typeof d] as number), 0) /
      tables.length;
    const h = tables[0].floor;
    const visible = [2069, 2001, 2802, 1014, 1011, "1002A", "2003C"].includes(
      room,
    );
    detail(
      b,
      "EV2 " + room + " · furniture",
      avg("x"),
      h + 0.78,
      avg("z"),
      visible ? 31 : 22,
      (g) => {
        for (const d of tables) table(g, d);
        let i = 0;
        for (const chair of ev2Chairs)
          if (chair.room === room) shell(g, chair, i++);
      },
      visible ? undefined : h - 0.227,
      visible ? undefined : h + 4.119,
    );
  }
}
