import type { Object3D } from "three";
import type { Edge } from "./types.ts";
import { weberMesh } from "./king-weber.ts";
import { victoriaDeck } from "./victoria-grade.ts";

export function victoriaBridge(group: Object3D, edges: Edge[]) {
  const mesh = weberMesh(group, edges);
  for (let i = 1; i < victoriaDeck.length; i++) {
    const [l, a, u] = victoriaDeck[i - 1],
      [r, b, v] = victoriaDeck[i];
    const count = Math.ceil((r - l) / 4),
      step = (r - l) / count;
    const span = i === 4;
    const at = (j: number, d: number) => [
      l + step * j,
      a + ((b - a) * j) / count + d,
    ];
    for (let j = 0; j < count; j++) {
      const y = u + ((v - u) * j) / count,
        h = u + ((v - u) * (j + 1)) / count;
      function strip(
        back: number,
        front: number,
        up: number,
        skin: string | number,
        tint?: number,
        end = 1,
      ) {
        const top = h * end + y * (1 - end) + up;
        mesh.quad(
          at(j, back),
          at(j, front),
          at(j + end, front),
          at(j + end, back),
          y + up,
          top,
          skin,
          tint,
        );
      }
      function fascia(
        d: number,
        sign: number,
        low: number,
        high: number,
        skin: string | number,
      ) {
        if (sign === 1)
          mesh.wall(
            at(j, d),
            at(j + 1, d),
            [y + low, h + low],
            [h + high, y + high],
            skin,
          );
        else
          mesh.wall(
            at(j + 1, d),
            at(j, d),
            [h + low, y + low],
            [y + high, h + high],
            skin,
          );
      }
      strip(-7.8, 0, 0, "asphalt", 0xd7d5d0);
      strip(0, 7.8, 0, "asphalt", 0xd7d5d0);
      if (span) strip(9.57, -9.57, -0.64, "concrete", 0x918e84);
      for (const sign of [-1, 1]) {
        const near = sign * 7.8,
          far = sign * 9.31,
          rim = sign * 9.57;
        for (const [off, color] of [
          [0.11, 0xe9b24a],
          [6.91, 0xe4e1d7],
          [3.46, 0xe4e1d7],
        ]) {
          if (off === 3.46 && j % 3) continue;
          strip(
            sign * off - 0.063,
            sign * off + 0.063,
            0.012,
            color,
            undefined,
            off === 3.46 ? 0.76 : 1,
          );
        }
        fascia(near, -sign, 0, 0.15, "concrete");
        strip(Math.min(near, far), Math.max(near, far), 0.15, "paving");
        fascia(far, -sign, 0.15, 0.76, "concrete");
        strip(Math.min(far, rim), Math.max(far, rim), 0.76, "concrete");
        if (span) fascia(rim, sign, -0.64, 0.76, "concrete");
        else {
          const left = sign > 0 ? j : j + 1,
            right = sign > 0 ? j + 1 : j;
          mesh.wall(
            at(left, rim),
            at(right, rim),
            -0.04,
            sign > 0 ? [h + 0.76, y + 0.76] : [y + 0.76, h + 0.76],
            "concrete",
            0xd3cec3,
          );
        }
        mesh.collision(
          at(j, sign * 9.44),
          at(j + 1, sign * 9.44),
          0.13,
          span ? u - 0.64 : -0.2,
          Math.max(y, h) + 1.38,
        );
        for (const up of [0.99, 1.31]) {
          const edge = 9.44 * sign;
          fascia(edge + 0.05, 1, up, up + 0.08, "metal");
          fascia(edge - 0.05, -1, up, up + 0.08, "metal");
          strip(edge - 0.05, edge + 0.05, up + 0.08, "metal");
          strip(edge + 0.05, edge - 0.05, up, "metal");
        }
        const post = mesh.face(at(j, 9.44 * sign), at(j + 1, 9.44 * sign));
        post.box(
          0.06,
          0.18,
          y + 0.74,
          y + 1.4,
          -0.064,
          0.064,
          "metal",
          "metal",
          true,
        );
      }
    }
    if (!span) continue;
    for (const j of [0, count]) {
      const end = at(j, 0);
      const face = mesh.face(end, [end[0] + 1, end[1]]);
      face.box(
        -0.64,
        0.64,
        -0.05,
        u - 0.63,
        -9.29,
        9.29,
        "stone",
        "concrete",
        true,
      );
      mesh.collision(at(j, -9.3), at(j, 9.3), 0.64, -0.1, u - 0.63);
    }
    for (let d = -8; d <= 8; d += 2) {
      const beam = mesh.face(at(0, d), at(count, d));
      beam.box(
        0.65,
        beam.length - 0.65,
        u - 1.34,
        u - 0.65,
        -0.14,
        0.14,
        0x77766c,
        0x616257,
        true,
      );
    }
    for (let j = 1; j < 5; j++) {
      const x = (count * j) / 5,
        [cx, cz] = at(x, 0);
      const pier = mesh.face([cx, cz], [cx + 1, cz]);
      pier.box(
        -0.93,
        0.93,
        u - 1.94,
        u - 1.35,
        -8.8,
        8.8,
        "concrete",
        "concrete",
        true,
      );
      for (const d of [-6, 0, 6]) {
        pier.box(
          -0.67,
          0.67,
          -0.04,
          u - 1.95,
          d - 1.4,
          d + 1.4,
          "concrete",
          "concrete",
          true,
        );
        mesh.collision(
          [cx, cz + d - 0.85],
          [cx, cz + d + 0.85],
          0.74,
          -0.1,
          u - 1.94,
        );
      }
    }
  }
  mesh.finish("Victoria Street bridge over the Grand River");
}
