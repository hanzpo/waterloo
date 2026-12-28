import type { GroundSheet } from "./types.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { type Parcel, dark, post, pylon, decal } from "./lodge-lots.ts";
import { type Home, weberDwelling } from "./weber-houses.ts";

export type Plot = Parcel & {
  path: GroundSheet;
  homes: FrontageMesh | undefined;
};
export type Builder = (p: Plot) => number;

export function sign(
  p: Plot,
  x: number,
  z: number,
  skin: string,
  width: number,
  height: number,
  base = 2.2,
  frame = dark,
) {
  const f = p.main.face([x, z], [x + 0.12, z + 1]);
  post(f, 0, base + 0.04, 0.15, frame);
  pylon(f, width, base, base + height, skin, frame);
  return f;
}

export function entrance(
  f: Frontage,
  x: number,
  skin = "entry",
  width = 2.1,
  top = 2.64,
) {
  decal(f, x, width + 0.23, 0.027, top + 0.09, "metal", 0.079);
  decal(f, x, width, 0.037, top - 0.037, skin, 0.094);
  f.deck(
    x - width * 0.5 - 0.2,
    x + width * 0.5 + 0.2,
    0,
    0.77,
    0.065,
    "concrete",
  );
}

export function ribbon(
  f: Frontage,
  y: number,
  h: number,
  skin = "band",
  spacing = 5.3,
  left = 0.36,
  right = f.length - 0.36,
) {
  f.bays(
    left,
    right,
    y,
    y + h,
    Math.max(1, Math.round((right - left) / spacing)),
    1,
    skin,
    0.035,
  );
}

export function dwelling(
  edge: number,
  fraction: number,
  wall: Home[4],
  upper: Home[5],
  cover: Home[6],
  style: Home[7],
  street = edge,
): Builder {
  return (p) => {
    const { ring, main, trim, homes } = p;
    const [x, z] = ring[0],
      f = p.side(edge);
    const house: Home = [x, z, edge, fraction, wall, upper, cover, style];
    const flat = cover === "flat";
    let roof = ring;
    if (!flat && ring.length > 4) {
      const side = p.side(street);
      const [a, b] = side.point(0),
        [u, v] = side.point(1);
      const dx = u - a,
        dz = v - b;
      const widths = ring.map(([x, z]) => (x - a) * dx + (z - b) * dz);
      const depths = ring.map(([x, z]) => (z - b) * dx - (x - a) * dz);
      const l = Math.min(...widths),
        r = Math.max(...widths),
        near = Math.max(...depths),
        far = Math.min(...depths);
      roof = [
        side.point(l, near),
        side.point(l, far),
        side.point(r, far),
        side.point(r, near),
      ];
      const soffit = style === "bungalow" ? 3.205 : 5.705;
      main.quad(roof[0], roof[1], roof[2], roof[3], soffit, soffit, 0xaaa8a0);
    }
    weberDwelling(main, trim, homes!, ring, house, street, roof);
    const middle = f.length * fraction,
      [a, b] = f.point(middle);
    const target =
      edge === street
        ? 3470.1 + (a - 3830) * 0.035 + Math.max(0, a - 4200) * 0.068
        : b - 2.48;
    const depth = Math.max(1.2, b - target);
    p.path.polygon(
      [
        f.point(middle - 0.67),
        f.point(middle + 0.67),
        f.point(middle + 0.67, depth),
        f.point(middle - 0.67, depth),
      ],
      0.048,
    );
    const distance = (i: number, j: number) =>
      Math.hypot(roof[i][0] - roof[j][0], roof[i][1] - roof[j][1]);
    return flat
      ? 6.35
      : (style === "bungalow" ? 3.35 : 5.85) +
          (cover === "gable"
            ? 2.03
            : 0.165 * Math.min(distance(0, 1), distance(1, 2)));
  };
}
