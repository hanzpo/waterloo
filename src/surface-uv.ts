import type {
  BufferGeometry,
  Color,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
} from "three";
import { BufferAttribute, Vector3 } from "three";
import { gather, roundNormals } from "./round-normals.ts";

type Attribute = BufferGeometry["attributes"][string];

const scans: Record<string, number> = {
  "Bridge tile": 2,
  "Hagey • taupe carpet": 1.12,
  "Engineering • rail": 1.7,
  "BRH • cream plaster": 2,
  "BRH • board and batten": 1.7,
  "LAZ • aubergine": 1.12,
  "LAZ • blue grey": 1.12,
};
// These parts have UVs, but on some faces or at another scale.
const remapped = new Set([
  "LAZ • aubergine",
  "LAZ • blue grey",
  "Lester • precast",
  "AL ivory brick",
  "Basalt brick",
  "Village • precast",
]);

export type Masonry = "brick" | "paleBrick" | "block" | "stone";

export function masonry({
  name,
  color,
}: {
  name: string;
  color: Color;
}): Masonry | null {
  const label = (name.split(" • ").at(-1) ?? "").toLowerCase();
  if (
    /glass|glaz|frame|aluminium|caps|joint|mortar|sealant|seal$|steel|butcher|display/.test(
      label,
    )
  )
    return null;
  if (/brick/.test(label)) return color.r > color.b * 4 ? "brick" : "paleBrick";
  if (/block/.test(label)) return "block";
  if (
    /limestone|precast|stucco|cast stone|warm stone|light stone|concrete|masonry/.test(
      label,
    )
  )
    return "stone";
  return null;
}
const scales: Record<Masonry, number> = {
  brick: 1.4,
  paleBrick: 0.8533,
  block: 0.8128,
  stone: 2.4,
};

function metres(material: MeshStandardMaterial) {
  const kind = masonry(material);
  return scans[material.name] ?? (kind && scales[kind]);
}

function blank(uv: Attribute) {
  const u = uv.getX(0),
    v = uv.getY(0);
  for (let i = 1; i < uv.count; i++)
    if (uv.getX(i) !== u || uv.getY(i) !== v) return false;
  return true;
}

// Lay UVs out in metres on the plane of each face. A smooth vertex that
// joins two planes is split, so a texture never smears around a corner. Stone
// has no courses to keep straight, so it only uses the three main planes.
function project(
  g: BufferGeometry,
  matrix: Matrix4,
  scale: number,
  coarse: boolean,
) {
  const position = g.getAttribute("position"),
    normal = g.getAttribute("normal"),
    index = g.index!;
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    n = new Vector3(),
    e = new Vector3(),
    m = new Vector3();
  const lookup = new Map<string, number>(),
    source: number[] = [],
    uv: number[] = [],
    ids: number[] = [];
  const corners = [a, b, c];
  for (let t = 0; t < index.count; t += 3) {
    for (let k = 0; k < 3; k++)
      corners[k]
        .fromBufferAttribute(position, index.getX(t + k))
        .applyMatrix4(matrix);
    n.subVectors(b, a).cross(e.subVectors(c, a)).normalize();
    let flat = !coarse;
    for (let k = 0; k < 3 && flat; k++) {
      m.fromBufferAttribute(normal, index.getX(t + k)).transformDirection(
        matrix,
      );
      flat = Math.abs(m.dot(n)) > 0.999;
    }
    let x = n.x,
      z = n.z;
    const level = Math.abs(n.y) > 0.8 || Math.hypot(x, z) < 1e-6;
    if (!flat && !level) {
      if (Math.abs(x) > Math.abs(z) * 1.02) z = 0;
      else x = 0;
    }
    const length = level ? 1 : Math.hypot(x, z);
    // Two faces of a thin wall can differ by a degree. One plane for both
    // keeps the same pattern on each side.
    x = Math.round((x / length) * 8);
    z = Math.round((z / length) * 8);
    const size = level ? 1 : Math.hypot(x, z);
    x /= size;
    z /= size;
    if (x < 0 || (x === 0 && z < 0)) {
      x = -x;
      z = -z;
    }
    const rise = level || !flat ? 1 : 1 / Math.max(0.2, Math.hypot(n.x, n.z));
    const plane = level
      ? "level"
      : x.toFixed(3) + "," + z.toFixed(3) + "," + rise.toFixed(2);
    for (let k = 0; k < 3; k++) {
      const id = index.getX(t + k),
        p = corners[k];
      const key = id + "/" + plane;
      let out = lookup.get(key);
      if (out === undefined) {
        out = source.length;
        lookup.set(key, out);
        source.push(id);
        if (level) uv.push(p.x / scale, p.z / scale);
        else uv.push((p.z * x - p.x * z) / scale, (p.y * rise) / scale);
      }
      ids.push(out);
    }
  }
  const result = gather(g, source, "uv");
  result.setAttribute("uv", new BufferAttribute(Float32Array.from(uv), 2));
  result.setIndex(
    new BufferAttribute(
      source.length < 65536 ? Uint16Array.from(ids) : Uint32Array.from(ids),
      1,
    ),
  );
  return result;
}

// The exporter pads every part that has no UVs with one repeated value.
// Give the textured ones real coordinates and drop the padding elsewhere.
export function prepareSurface(o: Mesh<BufferGeometry, MeshStandardMaterial>) {
  let g = o.geometry;
  if (g.userData.mapped) return;
  const { name } = o.material;
  const uv = g.getAttribute("uv") as Attribute | undefined;
  const empty = !uv || blank(uv);
  if (uv && empty) g.deleteAttribute("uv");
  g = roundNormals(g, o.matrixWorld);
  const scale = (empty || remapped.has(name)) && metres(o.material);
  if (scale && g.index && g.attributes.normal)
    g = project(g, o.matrixWorld, scale, masonry(o.material) === "stone");
  g.userData.mapped = true;
  o.geometry = g;
}
