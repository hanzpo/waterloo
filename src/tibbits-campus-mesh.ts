import type { Object3D } from "three";
import type { Edge, Point } from "./types.ts";
import { MeshStandardMaterial, Vector3 } from "three";
import { texture } from "./build.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { tibbits } from "./tibbits-campus-plan.ts";
import { images } from "./tibbits-campus-images.ts";

const { point } = tibbits;
export const whites = [0xffffff, 0xf9f9fb, 0xf5f6f8, 0xf9fafb];
export const glass = [0xf6f8fa, 0xf1f6fb, 0xe1ecef, 0xffffff, 0xf0f5f8];
let material: MeshStandardMaterial;
export function campusMesh(group: Object3D, edges: Edge[]) {
  if (!material) {
    const map = texture("art/TibbitsCampus");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.64,
    });
  }
  const mesh = frontageMesh(group, edges, { images, material });
  const face = (a: number[] | Point, b: number[] | Point) =>
    mesh.face(point(...(a as [number])), point(...(b as [number])));
  const side = (x: number, z: number, u: number, v: number) =>
    face([x, z], [u, v]);
  const cap = (
    ring: number[][] | Point[],
    h: number,
    skin: number | string,
    tint?: number,
  ) =>
    mesh.cap(
      ring.map((p) => point(...(p as [number]))),
      h,
      skin,
      tint,
    );
  const rect = (
    x: number,
    z: number,
    u: number,
    v: number,
    h: number,
    skin: string | number,
    tint?: number,
  ) => side(x, z, u, z).deck(0, u - x, 0, v - z, h, skin, tint);

  function boundary(ring: number[][], ceiling: number[] | number) {
    return ring.map((a, i) => {
      const f = face(a, ring[(i + 1) % ring.length]);
      f.stop(
        0,
        f.length,
        0,
        0.045,
        -0.18,
        Array.isArray(ceiling) ? ceiling[i] : ceiling,
      );
      return f;
    });
  }
  function shell(
    x: number,
    z: number,
    u: number,
    v: number,
    base: number,
    top: number,
    walls: number | string,
    roof: number | string,
    tint?: number,
  ) {
    const corners = [
      [x, z],
      [x, v],
      [u, v],
      [u, z],
    ];
    for (let i = 0; i < 4; i++) {
      const f = face(corners[i], corners[(i + 1) % 4]);
      f.panel(0, f.length, base, top, walls, 0, tint);
    }
    rect(x, z, u, v, top, roof, tint);
  }
  function post(
    x: number,
    z: number,
    r: number,
    foot: number,
    top: number,
    skin: string | number,
    n = 10,
  ) {
    const ring: number[][] = [];
    for (let i = 0; i < n; i++) {
      const a = (-2 * Math.PI * i) / n;
      ring.push([x + r * Math.cos(a), z + r * Math.sin(a)]);
    }
    for (let i = 0; i < n; i++) {
      const f = face(ring[i], ring[(i + 1) % n]);
      f.panel(0, f.length, foot, top, skin);
    }
    cap(ring, top, skin);
  }
  function beam(a: number[], b: number[], r: number, skin: string | number) {
    const axis = new Vector3(...b).sub(new Vector3(...a)).normalize();
    const h = new Vector3(0, 1, 0);
    if (Math.abs(axis.y) > 0.98) h.set(1, 0, 0);
    const cross = new Vector3().crossVectors(axis, h).normalize();
    h.crossVectors(cross, axis);
    const corners: (number | Point)[][] = [];
    for (let i = 0; i < 3; i++) {
      const t = (2 * Math.PI * i) / 3;
      const v = h
        .clone()
        .multiplyScalar(Math.cos(t) * r)
        .addScaledVector(cross, Math.sin(t) * r);
      corners.push([
        point(a[0] + v.x, a[2] + v.z),
        point(b[0] + v.x, b[2] + v.z),
        v.y,
      ]);
    }
    for (let i = 0; i < 3; i++) {
      const [p, q, y] = corners[i],
        [s, t, dy] = corners[(i + 1) % 3];
      mesh.quad(
        p as any,
        s as any,
        t as any,
        q as any,
        [a[1] + (y as number), a[1] + (dy as number)],
        [b[1] + (dy as number), b[1] + (y as number)],
        skin,
      );
    }
  }
  return { ...mesh, face, side, cap, rect, boundary, shell, post, beam };
}
