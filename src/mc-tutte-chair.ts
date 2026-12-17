// MC 5501, Faculty tour at 5m13s. The bent steel tube runs from the
// splayed front foot to the armrest and down behind the upholstery.
import type { Build } from "./build.ts";
import {
  BufferGeometry,
  Float32BufferAttribute,
  MeshStandardMaterial,
} from "three";
import { canvas, textures as t } from "./build.ts";

function seatMesh(far: boolean) {
  const positions: number[] = [],
    faces: number[] = [],
    uv: number[] = [];
  function add(x: number, y: number, z: number, back: boolean) {
    positions.push(x, y, z);
    uv.push(x * 1.972 + 0.5, (back ? y - 0.444 : z + 0.259) * 2.165);
  }
  // Half-width, exposed height and depth, centre depression. The last
  // two points retain the small gap between the back and the seat.
  function pad(sections: number[][], back: boolean) {
    const start = positions.length / 3,
      pitch = far ? 2 : 3;
    for (const [w, y, z, recess] of sections) {
      add(-w, y, z, back);
      if (!far) add(0, y + (back ? 0 : recess), z + (back ? recess : 0), back);
      add(w, y, z, back);
    }
    for (let j = 0; j < sections.length; j++) {
      const l = start + pitch * j,
        m = start + pitch * ((j + 1) % sections.length);
      for (let i = 0; i < pitch - 1; i++)
        faces.push(l + i, l + i + 1, m + i, m + i, l + i + 1, m + i + 1);
    }
    for (const side of [0, pitch - 1]) {
      const k = positions.length / 3;
      for (const [w, y, z] of sections) add(side ? w : -w, y, z, back);
      for (let i = 1; i < sections.length - 1; i++)
        faces.push(k, k + i + (side ? 1 : 0), k + i + (side ? 0 : 1));
    }
  }
  pad(
    far
      ? [
          [0.23, 0.458, 0.19],
          [0.23, 0.464, -0.23],
          [0.23, 0.396, -0.23],
          [0.23, 0.393, 0.19],
        ]
      : [
          [0.193, 0.455, 0.206, -0.007],
          [0.234, 0.471, 0.129, -0.012],
          [0.244, 0.474, -0.173, -0.007],
          [0.223, 0.461, -0.224, 0],
          [0.206, 0.421, -0.244, 0],
          [0.211, 0.392, -0.211, 0.002],
          [0.224, 0.388, 0.174, 0.004],
          [0.186, 0.412, 0.21, 0.004],
        ],
    false,
  );
  pad(
    far
      ? [
          [0.23, 0.492, 0.137],
          [0.23, 0.492, 0.208],
          [0.216, 0.875, 0.281],
          [0.216, 0.875, 0.214],
        ]
      : [
          [0.203, 0.491, 0.14, 0.008],
          [0.229, 0.492, 0.195, 0.012],
          [0.232, 0.556, 0.22, 0.018],
          [0.221, 0.81, 0.272, 0.012],
          [0.19, 0.874, 0.277, 0.009],
          [0.188, 0.887, 0.237, 0.012],
          [0.217, 0.853, 0.207, 0.025],
          [0.229, 0.593, 0.129, 0.012],
        ],
    true,
  );
  const mesh = new BufferGeometry();
  mesh.setAttribute("position", new Float32BufferAttribute(positions, 3));
  mesh.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  mesh.setIndex(faces);
  mesh.computeVertexNormals();
  return mesh;
}
const pads = seatMesh(false);
pads.userData.furnitureLod = seatMesh(true);

function tubing() {
  const positions: number[] = [],
    faces: number[] = [];
  for (const x of [-0.263, 0.263]) {
    const base = positions.length / 3;
    // Projected Y/Z profile, then the two offsets at each mitre.
    const path = [
      [0.008, -0.247, 0.001, 0.012],
      [0.597, -0.211, -0.003, 0.012],
      [0.624, -0.185, -0.012, 0.007],
      [0.628, 0.157, -0.012, -0.003],
      [0.602, 0.187, -0.006, -0.012],
      [0.009, 0.275, 0.002, -0.012],
    ];
    for (const [i, [y, z, dy, dz]] of path.entries()) {
      for (const [side, edge] of [
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1],
      ])
        positions.push(x + side * 0.011, y + dy * edge, z + dz * edge);
      if (i === 0) continue;
      for (let k = 0; k < 4; k++) {
        const a = base + (i - 1) * 4 + k,
          b = base + (i - 1) * 4 + ((k + 1) % 4);
        faces.push(a, a + 4, b, b, a + 4, b + 4);
      }
    }
  }
  const mesh = new BufferGeometry();
  mesh.setAttribute("position", new Float32BufferAttribute(positions, 3));
  mesh.setIndex(faces);
  mesh.computeVertexNormals();
  return mesh;
}
const frame = tubing();
let fabric: MeshStandardMaterial;
export function tutteChair(b: Build, x: number, z: number) {
  if (!fabric) {
    const map = canvas(128, 128, (g, w, h) => {
      g.fillStyle = "#0c1b1a";
      g.fillRect(0, 0, w, h);
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 16; col++) {
          const a = (row % 2) * 4 + col * 8,
            d = row * 16;
          g.fillStyle = (row + col) % 4 ? "#162827" : "#464538";
          g.fillRect(a, d + 1, 3, 12);
          g.fillStyle = "#21302b";
          g.fillRect(a + 3, d + 5, 2, 10);
          g.fillStyle = "#131d1e";
          g.fillRect(a + 1, d + 3, 2, 8);
        }
      }
    });
    fabric = new MeshStandardMaterial({ map, roughness: 0.862 });
  }
  b.shape(pads, x, 0, z, 1, 1, 1, 0xffffff, 0, 0, 0, fabric);
  b.shape(frame, x, 0, z, 1, 1, 1, 0x777774, 0, 0, 0, t.zinc);
  b.box(x, 0.375, z + 0.106, 0.529, 0.043, 0.105, 0x33312f);
  for (const d of [-0.263, 0.263])
    b.box(x + d, 0.646, z - 0.035, 0.049, 0.037, 0.361, 0x282725, 0, -0.013);
}
