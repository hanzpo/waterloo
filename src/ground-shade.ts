import { textures } from "./build.ts";
import { axes } from "./plan.ts";
import { drape } from "./paving.ts";

// A single radial shadow follows every survey triangle under the canopy.
// Project in the original footprint coordinates so the gradient doesn't
// stretch or restart at the edges of a clipped panel.
export function groundShade(
  b,
  x,
  z,
  width,
  depth,
  lift = 0.041,
  draw = drape,
  angle = 0,
) {
  const { point, local } = axes(x, z, angle);
  const target = Object.create(b);
  target.face = (points, material, uv, indices) => {
    b.face(
      points,
      material,
      points.map(([a, , c]) => {
        const [u, v] = local(a, c);
        return [0.5 + u / width, 0.5 - v / depth];
      }),
      indices,
    );
  };
  draw(
    target,
    [
      point(-width / 2, -depth / 2),
      point(width / 2, -depth / 2),
      point(width / 2, depth / 2),
      point(-width / 2, depth / 2),
    ],
    lift,
    textures.contact,
  );
}
