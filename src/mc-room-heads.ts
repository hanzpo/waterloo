import type { DoorHead } from "./mc-four-floor.ts";
// A single directory texture per storey provides the numberplates and
// the repeated exit face. The paint backing sits on the room's actual
// head, including the raised doors behind the last row of desks.
import type { Build } from "./build.ts";
import { MeshStandardMaterial } from "three";
import { PI, canvas, textures as t } from "./build.ts";

export function classroomLintels(
  b: Build,
  heads: DoorHead[],
  base: number,
  top: number,
  paint: number,
) {
  const names = ["EXIT", ...new Set(heads.map((d) => "MC  " + d.classroom))];
  const cols = 4,
    rows = Math.ceil(names.length / cols);
  const map = canvas(cols * 192, rows * 80, (g, w, h) => {
    g.fillStyle = "#252528";
    g.fillRect(0, 0, w, h);
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (const [i, name] of names.entries()) {
      const x = (i % cols) * 192,
        y = Math.floor(i / cols) * 80;
      if (!i) {
        g.fillStyle = "#982029";
        g.fillRect(x + 2, y + 2, 188, 76);
      }
      g.fillStyle = i ? "#fbf8f1" : "#fff1d8";
      g.font = i ? "bold 35px Arial" : "bold 49px Arial";
      g.fillText(name as string, x + 96, y + 42, 164);
    }
  });
  const signs = new MeshStandardMaterial({
    map,
    roughness: 0.54,
    emissiveMap: map,
    emissive: 0x43403a,
  });
  function plaque(
    index: number,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    a: number,
  ) {
    const u = (index % cols) / cols,
      v = 1 - Math.floor(index / cols) / rows;
    const lo = u + 0.018 / cols,
      hi = u + 0.982 / cols,
      n = v - 0.049 / rows,
      s = v - 0.951 / rows;
    const dx = (Math.cos(a) * width) / 2,
      dz = (-Math.sin(a) * width) / 2;
    const bottom = y - height / 2,
      upper = y + height / 2;
    b.face(
      [
        [x - dx, bottom, z - dz],
        [x + dx, bottom, z + dz],
        [x + dx, upper, z + dz],
        [x - dx, upper, z - dz],
      ],
      signs,
      [
        [lo, s],
        [hi, s],
        [hi, n],
        [lo, n],
      ],
    );
  }
  for (const d of heads) {
    const { x, z, angle: a, width: w } = d,
      rise = d.y - base;
    const at = (h: number, back: number) => [
      x + Math.sin(a) * back,
      h + rise,
      z + Math.cos(a) * back,
    ];
    const cap = top - 2.266 - rise;
    b.box(...(at(2.266 + cap / 2, 0) as [number]), w, cap, 0.138, paint, a);
    b.box(...(at(2.406, -0.105) as [number]), 0.422, 0.215, 0.091, 0x4a4845, a);
    plaque(
      0,
      ...(at(2.406, -0.158) as [number, number, number]),
      0.401,
      0.184,
      a + PI,
    );
    if (d.classroom === "5501") {
      // Faculty film, 309.3 s. The steel tag is left of the pair,
      // at eye level on the room side of the deep reveals.
      const offset = w / 2 + 0.31;
      b.box(
        x + 0.079,
        1.333,
        z + offset,
        0.033,
        0.123,
        0.309,
        0xaeadab,
        a + PI / 2,
        0,
        0,
        t.zinc,
      );
      plaque(
        names.indexOf("MC  " + d.classroom),
        x + 0.097,
        1.338,
        z + offset,
        0.274,
        0.103,
        a,
      );
      continue;
    }
    b.box(
      ...(at(2.415, 0.086) as [number, number, number]),
      0.546,
      0.214,
      0.044,
      0xb4aea4,
      a,
      0,
      0,
      t.zinc,
    );
    plaque(
      names.indexOf("MC  " + d.classroom),
      ...(at(2.415, 0.116) as [number, number, number]),
      0.522,
      0.193,
      a,
    );
  }
}
