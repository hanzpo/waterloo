// Combine static building surfaces for the sun and the far side of campus.
// Work exclusively from the final packed triangles. No inferred floor plates,
// filled windows or alternative building footprints.
export interface ShadowSource {
  vertices: ArrayLike<number>;
  stride: number;
  offset: number;
  indices: ArrayLike<number>;
  transform: number[];
  color?: number[] | undefined;
  cast: boolean;
}
export interface Silhouette {
  chunks: Float32Array;
  points: Float32Array;
  rgb: Uint8Array;
  lit: Uint16Array | Uint32Array;
  shade: Uint16Array | Uint32Array;
}

export function silhouette(
  parts: ShadowSource[],
  phone = false,
  shadowOnly = false,
): Silhouette {
  // Phone shadows have a 62.5 mm texel. Fine bevels which cannot
  // fill even a third of one are still present in the camera pass.
  const areaLimit = (phone ? 0.007 : 0.003) ** 2;
  const heightLimit = (phone ? 0.018 : 0.009) ** 2;
  const positions: number[] = [],
    colours: number[] = [],
    lit: number[] = [],
    shade: number[] = [];
  for (const {
    vertices,
    indices,
    offset,
    stride,
    transform: m,
    color,
    cast,
  } of parts) {
    const ids = new Int32Array(vertices.length / stride).fill(-1);
    function resolve(i: number) {
      if (ids[i] >= 0) return ids[i];
      const a = i * stride + offset,
        x = vertices[a],
        y = vertices[a + 1],
        z = vertices[a + 2];
      const k = positions.length / 3;
      positions.push(
        m[0] * x + m[4] * y + m[8] * z + m[12],
        m[1] * x + m[5] * y + m[9] * z + m[13],
        m[2] * x + m[6] * y + m[10] * z + m[14],
      );
      if (!shadowOnly) colours.push(...color!);
      return (ids[i] = k);
    }
    // The exported mesh is uniformly quantized. Measure the altitude of
    // each triangle in world metres without losing precision to its origin.
    const scale = m[0] * m[0] + m[1] * m[1] + m[2] * m[2];
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i] * stride + offset,
        b = indices[i + 1] * stride + offset,
        c = indices[i + 2] * stride + offset;
      const x = vertices[b] - vertices[a],
        y = vertices[b + 1] - vertices[a + 1],
        z = vertices[b + 2] - vertices[a + 2];
      const u = vertices[c] - vertices[a],
        v = vertices[c + 1] - vertices[a + 1],
        w = vertices[c + 2] - vertices[a + 2];
      const nx = y * w - z * v,
        ny = z * u - x * w,
        nz = x * v - y * u;
      const area2 = (nx * nx + ny * ny + nz * nz) * scale * scale;
      const longest =
        scale *
        Math.max(
          x * x + y * y + z * z,
          u * u + v * v + w * w,
          (x - u) ** 2 + (y - v) ** 2 + (z - w) ** 2,
        );
      // Keep the joints smaller than a texel in the near shadow map. In
      // the distant view retain long slender mullions and horizontal fins.
      const sun = cast && area2 > areaLimit && area2 > heightLimit * longest;
      const view =
        !shadowOnly && area2 > 0.048 ** 2 && area2 > 0.031 ** 2 * longest;
      if (!view && !sun) continue;
      const x0 = resolve(indices[i]),
        x1 = resolve(indices[i + 1]),
        x2 = resolve(indices[i + 2]);
      if (view) lit.push(x0, x1, x2);
      if (sun) shade.push(x0, x1, x2);
    }
  }
  const Index = positions.length / 3 < 65535 ? Uint16Array : Uint32Array;
  const chunks = splitShadows(shade, positions);
  return {
    chunks,
    points: new Float32Array(positions),
    rgb: new Uint8Array(colours),
    lit: new Index(lit),
    shade: new Index(shade),
  };
}

// A building often grazes just the edge of the shadow map. Partition
// the indices, preserving the vertices exactly. Use the union of all
// three corners, even where a long slab spans more than one cell.
function splitShadows(shade: number[], xyz: number[]) {
  if (shade.length < 30000) return new Float32Array(0);
  const cells = new Map<number, { indices: number[]; box: number[] }>();
  for (let i = 0; i < shade.length; i += 3) {
    const a = shade[i] * 3,
      b = shade[i + 1] * 3,
      c = shade[i + 2] * 3;
    const x = Math.floor((xyz[a] + xyz[b] + xyz[c]) / 84);
    const z = Math.floor((xyz[a + 2] + xyz[b + 2] + xyz[c + 2]) / 84);
    const key = x * 65536 + z;
    let cell = cells.get(key);
    if (!cell) {
      cell = {
        indices: [],
        box: [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity],
      };
      cells.set(key, cell);
    }
    const { indices, box } = cell;
    indices.push(shade[i], shade[i + 1], shade[i + 2]);
    for (let j = 0; j < 3; j++) {
      box[j] = Math.min(box[j], xyz[a + j], xyz[b + j], xyz[c + j]);
      box[j + 3] = Math.max(box[j + 3], xyz[a + j], xyz[b + j], xyz[c + j]);
    }
  }
  const chunks = new Float32Array(cells.size * 7);
  let cursor = 0,
    j = 0;
  for (const { indices, box } of cells.values()) {
    for (const id of indices) shade[cursor++] = id;
    chunks[j++] = cursor;
    chunks.set(box, j);
    j += 6;
  }
  return chunks;
}

// Depth passes can share exact positions split by baked UVs and hard
// normals. Leave the bin boundaries and triangle order untouched.
export function compactShadow(
  mesh: Silhouette,
  representative: ArrayLike<number>,
) {
  const { points, shade } = mesh;
  const remap = new Int32Array(representative.length).fill(-1);
  let count = 0;
  for (let i = 0; i < representative.length; i++) {
    const key = representative[i];
    if (remap[key] === -1) remap[key] = count++;
  }
  const packed = new Float32Array(count * 3);
  for (let i = 0; i < representative.length; i++) {
    const id = remap[representative[i]] * 3;
    packed[id] = points[3 * i];
    packed[id + 1] = points[3 * i + 1];
    packed[id + 2] = points[3 * i + 2];
  }
  const indices = count < 65535 ? new Uint16Array(shade.length) : shade;
  for (let i = 0; i < shade.length; i++)
    indices[i] = remap[representative[shade[i]]];
  mesh.points = packed;
  mesh.shade = indices;
}
