// SLC 3202. The back bows away from the table. Its top corners and the
// front edge of the pan turn in where the polypropylene folds underneath.
import { BufferGeometry, Float32BufferAttribute } from "three";

function geometry(positions: number[], indices: number[], normals?: number[]) {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  if (normals) g.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  else g.computeVertexNormals();
  return g;
}

// Each section runs left to right at a point on the profile. The centre
// relief cups the pan and lumbar rest. Duplicate only the two end cuts
// to keep the moulded edge crisp under raking light.
function shell(distant?: boolean) {
  const v: number[] = [],
    f: number[] = [];
  function part(profile: number[][], corners: number[]) {
    if (distant) {
      profile = corners.map((i) => profile[i]);
      // Keep hard edges at this distance. Otherwise the near-flat pan
      // pulls the short front lip's normals over to the wrong side.
      for (let i = 0; i < profile.length; i++) {
        const [w, y, z] = profile[i];
        const [W, Y, Z] = profile[(i + 1) % profile.length];
        const a = v.length / 3;
        v.push(-w, y, z, w, y, z, -W, Y, Z, W, Y, Z);
        f.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
    } else {
      const base = v.length / 3;
      for (const [w, y, z, dy = 0, dz = 0] of profile)
        v.push(-w, y, z, 0, y + dy, z + dz, w, y, z);
      for (let i = 0; i < profile.length; i++) {
        const a = base + i * 3,
          b = base + ((i + 1) % profile.length) * 3;
        f.push(
          a,
          a + 1,
          b,
          b,
          a + 1,
          b + 1,
          a + 1,
          a + 2,
          b + 1,
          b + 1,
          a + 2,
          b + 2,
        );
      }
    }
    for (const s of [-1, 1]) {
      const a = v.length / 3;
      for (const [w, y, z] of profile) v.push(s * w, y, z);
      for (let i = 1; i < profile.length - 1; i++)
        f.push(a, a + i + (s > 0 ? 1 : 0), a + i + (s > 0 ? 0 : 1));
    }
  }
  part(
    [
      [0.225, 0.427, 0.244],
      [0.24, 0.449, 0.241],
      [0.248, 0.46, 0.218, -0.003],
      [0.248, 0.466, 0.047, -0.014],
      [0.236, 0.469, -0.16, -0.022],
      [0.222, 0.46, -0.228, -0.008],
      [0.218, 0.433, -0.244],
      [0.226, 0.407, -0.172, -0.01],
      [0.239, 0.397, 0.107, -0.004],
      [0.233, 0.399, 0.216],
    ],
    [0, 2, 5, 7, 9],
  );
  part(
    [
      [0.218, 0.508, -0.152, 0, -0.022],
      [0.223, 0.538, -0.144, 0, -0.024],
      [0.228, 0.641, -0.158, 0, -0.022],
      [0.2335, 0.784, -0.201, 0, -0.018],
      [0.231, 0.827, -0.218, 0, -0.012],
      [0.208, 0.838, -0.231, 0, -0.012],
      [0.204, 0.835, -0.249, 0, -0.013],
      [0.227, 0.807, -0.249, 0, -0.021],
      [0.229, 0.708, -0.225, 0, -0.025],
      [0.222, 0.568, -0.194, 0, -0.026],
      [0.219, 0.516, -0.181, 0, -0.023],
    ],
    [0, 1, 4, 6, 10],
  );
  return geometry(v, f);
}

// Bent chrome sled. Sweep a hexagonal tube through each bend with a
// continuous radial normal. Both ends terminate inside the chair shell.
function sled(distant?: boolean) {
  const v: number[] = [],
    n: number[] = [],
    f: number[] = [];
  const sides = distant ? 3 : 6;
  const path = distant
    ? [
        [0.586, -0.177],
        [0.025, -0.242],
        [0.025, 0.214],
        [0.421, 0.209],
      ]
    : [
        [0.586, -0.177],
        [0.081, -0.245],
        [0.047, -0.239],
        [0.025, -0.207],
        [0.025, 0.189],
        [0.039, 0.214],
        [0.067, 0.222],
        [0.421, 0.209],
      ];
  for (const x of [-0.209, 0.209]) {
    for (let i = 0; i < path.length; i++) {
      const [y, z] = path[i];
      const [y0, z0] = path[Math.max(0, i - 1)],
        [y1, z1] = path[Math.min(path.length - 1, i + 1)];
      const incoming = i
        ? Math.atan2(z - z0, y - y0)
        : Math.atan2(z1 - z, y1 - y);
      const outgoing =
        i + 1 === path.length ? incoming : Math.atan2(z1 - z, y1 - y);
      const a = Math.atan2(
        Math.sin(incoming) + Math.sin(outgoing),
        Math.cos(incoming) + Math.cos(outgoing),
      );
      const offset = v.length / 3;
      for (let j = 0; j < sides; j++) {
        const theta = (j * 2 * Math.PI) / sides;
        const dx = Math.cos(theta),
          dy = Math.sin(theta) * Math.sin(a),
          dz = -Math.sin(theta) * Math.cos(a);
        v.push(x + 0.012 * dx, y + 0.012 * dy, z + 0.012 * dz);
        n.push(dx, dy, dz);
        if (i) {
          const p = offset + j,
            q = offset + ((j + 1) % sides);
          f.push(p - sides, q - sides, p, p, q - sides, q);
        }
      }
    }
  }
  return geometry(v, f, n);
}
export const chairShell = shell(),
  chairSled = sled();
// Beyond the table group, keep the rake of the back and the
// under-chair silhouette without the mould or tube fillets.
chairShell.userData.furnitureLod = shell(true);
chairSled.userData.furnitureLod = sled(true);
