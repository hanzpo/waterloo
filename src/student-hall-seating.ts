import type { Build } from "./build.ts";
import {
  BufferGeometry,
  Float32BufferAttribute,
  MeshStandardMaterial,
  RepeatWrapping,
} from "three";
import { PI, canvas } from "./build.ts";
import { axes } from "./plan.ts";

// An upholstered tub has a curved front valance joining the arms, small
// inset feet and two much softer pads. Loft the top and front rolls only.
// Ring order is clockwise from the front left, seen from above.
function upholstery(cloth: boolean, distant: boolean) {
  const p: number[] = [],
    f: number[] = [],
    uv: number[] = [];
  function loft(
    x: number,
    w: number,
    rear: number,
    front: number,
    rings: number[][],
  ) {
    const n = distant ? 4 : 8;
    let base = p.length / 3;
    for (const [y, inset, shift = 0] of rings) {
      const l = x - w + inset,
        r = x + w - inset;
      const a = front - inset + shift,
        b = rear + inset + shift;
      const k = Math.min((r - l) * 0.3, (a - b) * 0.2, 0.027);
      const corners = distant
        ? [
            [l, a],
            [r, a],
            [r, b],
            [l, b],
          ]
        : [
            [l + k, a],
            [r - k, a],
            [r, a - k],
            [r, b + k],
            [r - k, b],
            [l + k, b],
            [l, b + k],
            [l, a - k],
          ];
      const index = p.length / 3;
      for (let i = 0; i < n; i++) {
        const [u, v] = corners[i];
        p.push(u, y, v);
        uv.push((u + v) / 0.31, y / 0.31);
        if (index !== base) {
          const c = index + i,
            d = index + ((i + 1) % n);
          f.push(c - n, d - n, d, c - n, d, c);
        }
      }
    }
    const top = p.length / 3 - n;
    for (let i = 1; i < n - 1; i++) {
      f.push(top, top + i, top + i + 1, base, base + i + 1, base + i);
    }
  }
  if (cloth) {
    // The dotted return is visible beside the arm and across the low
    // apron. Its sides tuck into the cushion instead of showing seams.
    for (const x of [-0.359, 0.359])
      loft(
        x,
        0.06,
        -0.39,
        0.395,
        distant
          ? [
              [0.093, 0],
              [0.658, 0],
            ]
          : [
              [0.093, 0.004],
              [0.626, 0],
              [0.654, 0.012],
              [0.661, 0.029],
            ],
      );
    loft(
      0,
      0.324,
      -0.389,
      0.384,
      distant
        ? [
            [0.094, 0],
            [0.276, 0],
          ]
        : [
            [0.094, 0.014],
            [0.113, 0],
            [0.243, 0],
            [0.28, 0.013],
          ],
    );
  } else {
    loft(
      0,
      0.312,
      -0.28,
      0.408,
      distant
        ? [
            [0.23, 0.005],
            [0.46, 0.019],
          ]
        : [
            [0.23, 0.031],
            [0.26, 0.002],
            [0.423, 0],
            [0.454, 0.017],
            [0.466, 0.042],
          ],
    );
    loft(
      0,
      0.394,
      -0.398,
      -0.164,
      distant
        ? [
            [0.26, 0],
            [0.872, 0.011, -0.039],
          ]
        : [
            [0.263, 0.013],
            [0.393, 0, 0.01],
            [0.743, 0, -0.03],
            [0.821, 0.012, -0.037],
            [0.857, 0.035, -0.04],
            [0.87, 0.059, -0.04],
          ],
    );
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(f);
  g.computeVertexNormals();
  return g;
}
export const pad = upholstery(false, false),
  tub = upholstery(true, false);
pad.userData.furnitureLod = upholstery(false, true);
tub.userData.furnitureLod = upholstery(true, true);
function woven() {
  const map = canvas(128, 128, (g) => {
    g.fillStyle = "#787678";
    g.fillRect(0, 0, 128, 128);
    for (let y = 0; y <= 128; y += 32)
      for (let x = -32; x <= 128; x += 64) {
        const u = x + (y % 64 ? 32 : 0);
        g.fillStyle = "#888078";
        g.beginPath();
        g.moveTo(u, y - 29);
        g.lineTo(u + 29, y);
        g.lineTo(u, y + 29);
        g.lineTo(u - 29, y);
        g.closePath();
        g.strokeStyle = "#9f9b94";
        g.lineWidth = 1.2;
        g.stroke();
        g.fillStyle = "#ffebba";
        g.fillRect(u - 2, y - 4, 4, 8);
      }
  });
  map.wrapS = map.wrapT = RepeatWrapping;
  return new MeshStandardMaterial({ map, roughness: 0.86 });
}

function coffeeTable(b: Build, x: number, z: number, circular: boolean) {
  const colour = 0x292628;
  if (circular) b.pole(x, 0.437, z, 0.936, 0.039, 0xa59583);
  else b.box(x, 0.437, z, 1.097, 0.039, 0.685, 0xa59583);
  for (const s of [-1, 1]) {
    const offset = s * (circular ? 0.267 : 0.42);
    for (const d of [-0.248, 0.248])
      b.box(x + offset, 0.225, z + d, 0.033, 0.402, 0.033, colour);
    b.box(x + offset, 0.04, z, 0.033, 0.033, 0.492, colour);
  }
  b.contact(x, z, 1.744, 1.309, 0.022);
  b.walls.rect(x, z, circular ? 0.794 : 1.097, circular ? 0.794 : 0.685, false);
}

export function hallSeating(b: Build, centre: number) {
  const cloth = woven();
  function chair(x: number, z: number, angle: number, edge = false) {
    const { point } = axes(x, z, angle);
    b.shape(
      tub,
      x,
      0.012,
      z,
      1,
      1,
      1,
      edge ? 0x605957 : 0x596583,
      angle,
      0,
      0,
      cloth,
    );
    b.shape(pad, x, 0.012, z, 1, 1, 1, edge ? 0x29292a : 0x273342, angle);
    for (const u of [-0.349, 0.349])
      for (const v of [-0.302, 0.302]) {
        const [X, Z] = point(u, v);
        b.box(X, 0.066, Z, 0.049, 0.109, 0.049, 0x29292a, angle);
      }
    b.contact(x, z, 1.313, 1.327, 0.022, angle);
  }
  // Looking into the Bomber arcade, the paired centre row runs toward
  // the notice boards. Each outer bank breaks for the end tables.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 0.851;
      chair(x, centre + side * 0.445, side < 0 ? PI : 0);
      if (i !== 4 && i !== 5)
        chair(x, centre + side * 3.526, side < 0 ? 0 : PI);
    }
    for (const x of [-2.554, 2.554])
      b.walls.rect(x, centre + side * 3.526, 3.397, 0.863, false);
    for (const x of [-3.323, 0, 3.323])
      coffeeTable(b, x, centre + side * 1.964, x < 0);
  }
  b.walls.rect(0, centre, 8.512, 1.715, false);
  // Leave the main corners and the two approaches to 1120/21 clear.
  for (const s of [-1, 1]) {
    for (const v of [
      -8.686, -7.824, -6.962, -0.462, 0.4, 1.262, 2.124, 2.986,
    ]) {
      chair(s * 9.723, v, (-s * PI) / 2, true);
      b.walls.rect(s * 9.723, v, 0.842, 0.853, false);
    }
  }
}
