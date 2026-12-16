// Query the shipped geometry and image headers directly. No camera, frame
// loop, timing, GL context or browser. A GLB is counted once per file and
// once per mesh occurrence in its default scene, before distance culling.
import { readdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { unpackDistance } from "../src/distant-mesh.ts";
import { volumes } from "../src/light-zones.ts";
import { models } from "../src/model-list.ts";

interface GltfScene {
  name?: string;
  nodes: number[];
}
interface Gltf {
  scene?: number;
  scenes: GltfScene[];
  images?: { name?: string; mimeType: string; bufferView: number }[];
  bufferViews: { byteOffset?: number; byteLength: number }[];
  accessors: { count: number }[];
  materials?: { name?: string }[];
  meshes: {
    primitives: {
      attributes: { POSITION: number };
      indices?: number;
      mode?: number;
      material?: number;
    }[];
  }[];
  nodes: {
    mesh?: number;
    children?: number[];
    extensions?: {
      EXT_mesh_gpu_instancing?: { attributes: Record<string, number> };
    };
  }[];
}

const signature = (b: Buffer) =>
  createHash("sha256").update(b).digest("hex").slice(0, 16);
const sum = <K extends string>(list: Record<K, number>[], field: K) =>
  list.reduce((n, o) => n + o[field], 0);
const mib = (n: number) => (n / 1048576).toFixed(2);
const total = (n: number) => n.toLocaleString("en-US");

export function webpDimensions(b: Buffer): [number, number] {
  if (
    b.toString("ascii", 0, 4) !== "RIFF" ||
    b.toString("ascii", 8, 12) !== "WEBP"
  )
    throw new Error("Expected WebP");
  switch (b.toString("ascii", 12, 16)) {
    case "VP8X":
      return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    case "VP8L": {
      const bits = b.readUInt32LE(21);
      return [1 + (bits & 16383), 1 + ((bits >>> 14) & 16383)];
    }
    case "VP8 ":
      return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383];
    default:
      throw new Error("Unknown WebP chunk");
  }
}

// RGBA8 estimate including the actual downsample chain of non-square maps.
// Basis images are transcoded by the device, so report their texels separately.
export function mipPixels(width: number, height: number) {
  let pixels = width * height;
  while (width > 1 || height > 1) {
    width = Math.max(1, width >> 1);
    height = Math.max(1, height >> 1);
    pixels += width * height;
  }
  return pixels;
}
function imageInfo(
  name: string | Buffer,
  b: Buffer,
  encoding: string,
  width: number,
  height: number,
) {
  if (!width || !height) throw new Error("Empty image: " + name);
  return {
    name,
    encoding,
    width,
    height,
    bytes: b.length,
    hash: signature(b),
    pixels: width * height,
    mipPixels: mipPixels(width, height),
  };
}
export function inspectGlb(name: string | Buffer, buf: Buffer) {
  if (
    buf.toString("ascii", 0, 4) !== "glTF" ||
    buf.readUInt32LE(4) !== 2 ||
    buf.readUInt32LE(8) !== buf.length ||
    buf.toString("ascii", 16, 20) !== "JSON"
  )
    throw new Error("Malformed glTF 2 binary: " + name);
  const end = 20 + buf.readUInt32LE(12);
  const json: Gltf = JSON.parse(buf.toString("utf8", 20, end));
  const images = (json.images ?? []).map((img, i) => {
    const view = json.bufferViews[img.bufferView];
    const from = end + 8 + (view.byteOffset ?? 0);
    const data = buf.subarray(from, from + view.byteLength);
    const label = name + "#" + (img.name || i);
    if (img.mimeType === "image/ktx2")
      return imageInfo(
        label,
        data,
        "KTX2",
        data.readUInt32LE(20),
        data.readUInt32LE(24),
      );
    if (img.mimeType === "image/webp")
      return imageInfo(label, data, "WebP", ...webpDimensions(data));
    if (img.mimeType === "image/png")
      return imageInfo(
        label,
        data,
        "PNG",
        data.readUInt32BE(16),
        data.readUInt32BE(20),
      );
    throw new Error(
      "Unsupported embedded texture " + label + " " + img.mimeType,
    );
  });
  function examine(scene: GltfScene) {
    let triangles = 0,
      vertices = 0,
      primitives = 0;
    const materials: Record<string, number> = {},
      counted = new Set<number>();
    function visit(id: number) {
      const node = json.nodes[id];
      if (node.mesh !== undefined) {
        const inst = node.extensions?.EXT_mesh_gpu_instancing?.attributes;
        const copies = inst ? json.accessors[Object.values(inst)[0]].count : 1;
        for (const p of json.meshes[node.mesh].primitives) {
          const attribute = p.attributes.POSITION;
          const n = json.accessors[p.indices ?? attribute].count;
          const mode = p.mode ?? 4;
          const faces =
            copies *
            (mode === 4
              ? n / 3
              : mode === 5 || mode === 6
                ? Math.max(0, n - 2)
                : 0);
          if (!Number.isInteger(faces))
            throw Error("Invalid triangle count in " + name);
          if (!counted.has(attribute)) {
            counted.add(attribute);
            vertices += json.accessors[attribute].count;
          }
          primitives++;
          triangles += faces;
          const mat = json.materials?.[p.material!]?.name ?? "(default)";
          materials[mat as keyof typeof materials] =
            (materials[mat as keyof typeof materials] ?? 0) + faces;
        }
      }
      for (const child of node.children ?? []) visit(child);
    }
    for (const id of scene.nodes) visit(id);
    return { vertices, triangles, primitives, materials };
  }
  const primary = json.scene ?? 0;
  const alternates = json.scenes.flatMap((scene, i) =>
    i === primary ? [] : [{ name: scene.name ?? String(i), ...examine(scene) }],
  );
  return {
    name,
    bytes: buf.length,
    ...examine(json.scenes[primary]),
    alternates,
    images,
  };
}
export function inventory() {
  const meshes: ReturnType<typeof inspectGlb>[] = [],
    textures: ReturnType<typeof imageInfo>[] = [],
    distant: {
      name: string | Buffer;
      bytes: number;
      vertices: number;
      triangles: number;
      shadows: number;
    }[] = [],
    fields: {
      name: string | Buffer;
      size: number[];
      bytes: number;
      decoded: number;
    }[] = [];
  const root = new URL("../public/", import.meta.url);
  for (const name of readdirSync(root, { recursive: true }).sort()) {
    if (!/\.(webp|glb|distant|volume)$/.test(name as string)) continue;
    const b = readFileSync(new URL(name as string | URL, root));
    if ((name as string).endsWith(".glb")) {
      const m = inspectGlb(name, b);
      meshes.push(m);
      textures.push(...m.images);
    } else if ((name as string).endsWith(".webp")) {
      textures.push(imageInfo(name, b, "WebP", ...webpDimensions(b)));
    } else if ((name as string).endsWith(".distant")) {
      const a = gunzipSync(b);
      const data = unpackDistance(
        a.buffer.slice(a.byteOffset, a.byteOffset + a.length),
      );
      distant.push({
        name,
        bytes: b.length,
        vertices: data.positions.length / 3,
        triangles: (data.solid.length + data.glass.length) / 3,
        shadows: data.sun.length / 3,
      });
    } else {
      const volume = volumes[Number(name.slice(4, -7))];
      const decoded = gunzipSync(b).length;
      if (!volume || volume.size.reduce((n, s) => s * n, 2) !== decoded)
        throw Error("Lighting bounds mismatch " + name);
      fields.push({ name, size: volume.size, bytes: b.length, decoded });
    }
  }
  const seen = new Map<string, (string | Buffer)[]>();
  for (const t of textures) {
    if (!seen.has(t.hash)) seen.set(t.hash, []);
    seen.get(t.hash)!.push!(t.name)!;
  }
  const duplicates = [...seen.values()].filter((group) => group.length > 1);
  return { meshes, textures, distant, fields, duplicates };
}
function report({
  meshes,
  textures,
  distant,
  fields,
  duplicates,
}: ReturnType<typeof inventory>) {
  console.log(
    "Model                    full    distant   sunlight    vertices   parts    MiB on disk",
  );
  const buildings = new Set(
    Object.keys(models).map((id) => "art/" + id + ".glb"),
  );
  for (const m of meshes.sort((a, b) => b.triangles - a.triangles)) {
    const id = (m.name as string).replace(/^art\//, "").replace(/\.glb$/, "");
    const lod = distant.find((d) => d.name === "mobile/art/" + id + ".distant");
    if (buildings.has(m.name as string) && !lod)
      throw new Error("Missing LOD " + id);
    console.log(
      id.padEnd(21),
      ...[
        m.triangles,
        lod?.triangles ??
          m.alternates.find((s) => s.name === "distance")?.triangles,
        lod?.shadows,
        m.vertices,
        m.primitives,
      ].map((x, i) =>
        (x == null ? "-" : total(x)).padStart([9, 10, 10, 11, 7][i]),
      ),
      mib(m.bytes).padStart(10),
    );
  }
  const built = meshes.filter((m) => buildings.has(m.name as string));
  console.log(
    "\n" +
      built.length +
      " buildings, " +
      total(sum(built, "triangles")) +
      " full triangles, " +
      total(sum(distant, "triangles")) +
      " distant, " +
      total(sum(distant, "shadows")) +
      " in far shadow indices.",
  );
  console.log(
    "These are source counts. Copies, visibility, distance selection and render passes change the work per frame.",
  );
  for (const phone of [false, true]) {
    const maps = textures.filter(
      (m) =>
        m.encoding === "WebP" &&
        (m.name as string).startsWith("mobile/") === phone,
    );
    const largest = maps.reduce((a, b) => (a.pixels >= b.pixels ? a : b));
    console.log(
      (phone ? "Phone" : "Desktop") +
        " WebP, " +
        maps.length +
        " files, " +
        mib(sum(maps, "bytes")) +
        " MiB on disk, " +
        mib(sum(maps, "mipPixels") * 4) +
        " MiB if all resident in mipmapped RGBA8, max area " +
        largest.width +
        "×" +
        largest.height +
        ".",
    );
  }
  const basis = textures.filter((t) => t.encoding === "KTX2");
  console.log(
    "Embedded KTX2, " +
      basis.length +
      " maps, " +
      total(sum(basis, "pixels")) +
      " base texels. GPU format is device-dependent.",
  );
  console.log(
    "Lighting, " +
      fields.length +
      " fields, largest two together use " +
      mib(
        sum(
          fields.sort((a, b) => b.decoded - a.decoded).slice(0, 2),
          "decoded",
        ),
      ) +
      " MiB decoded.",
  );
  console.log("Identical image payloads", duplicates.length);
  for (const names of duplicates) console.log("  " + names.join(" · "));
}
if (import.meta.main) {
  const data = inventory();
  if (process.argv.includes("--json"))
    console.log(JSON.stringify(data, null, 2));
  else report(data);
}
