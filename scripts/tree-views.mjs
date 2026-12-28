// Run with Node 24 and sharp 0.35.6, from the project root.
// Each row shares a square side and vertical centre in metres, with 3% padding per edge.
import { resolveObjectURL } from "node:buffer";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { compileFunction } from "node:vm";
import { Color, DataTexture, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const root = resolve("public");
const species = ["sugar-maple", "silver-birch", "norway-spruce", "art/Willow"];
const views = 8,
  tile = 256,
  pad = 0.03;
const TAU = 2 * Math.PI;
// Three ships its KTX2 transcoder as a classic script.
const decoder = dirname(
  require.resolve("three/addons/libs/basis/basis_transcoder.js"),
);
const js = await readFile(join(decoder, "basis_transcoder.js"), "utf8");
const BASIS = compileFunction(js + "\nreturn BASIS;", ["require", "__dirname"])(
  require,
  decoder,
);
const basis = await BASIS({
  wasmBinary: await readFile(join(decoder, "basis_transcoder.wasm")),
});
basis.initializeBasis();
globalThis.self = globalThis;
const loader = new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder)
  .setKTX2Loader({
    load(url, ready, progress, error) {
      return resolveObjectURL(url)
        .arrayBuffer()
        .then((buf) => {
          const k = new basis.KTX2File(new Uint8Array(buf));
          try {
            const w = k.getWidth(),
              h = k.getHeight(),
              pixels = new Uint8Array(w * h * 4);
            if (
              !k.startTranscoding() ||
              !k.transcodeImage(pixels, 0, 0, 0, 13, 0, -1, -1)
            )
              throw Error("Basis texture decode failed");
            ready(new DataTexture(pixels, w, h));
          } finally {
            k.close();
            k.delete();
          }
        })
        .catch(error);
    },
  });
async function external(name) {
  const { data, info } = await sharp(join(root, "art", name + ".webp"))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}
async function model(name) {
  const { scene } = await loader.parseAsync(
    Uint8Array.from(await readFile(join(root, name + ".glb"))).buffer,
    "",
  );
  scene.updateMatrixWorld(true);
  const meshes = [];
  scene.traverse((o) => {
    if (o.isMesh && !o.material.name.includes("autumn")) meshes.push(o);
  });
  const parts = [];
  let lo = Infinity,
    hi = -Infinity,
    half = 0;
  for (const { geometry, matrixWorld, material: m } of meshes) {
    let tex = m.map?.image,
      alpha = m.alphaTest,
      tint = m.color,
      flip = false;
    const leaf = m.name === "Salix leaves",
      bark = m.name === "Salix bark";
    if (leaf || bark) {
      tex = await external(leaf ? "willow" : "bark_willow_02-Diffuse");
      alpha = leaf ? 0.36 : 0;
      tint = leaf ? new Color(0xacc880) : new Color(0.725, 0.796, 0.81);
      flip = true;
    }
    const { position, normal, uv, color } = geometry.attributes;
    const verts = [];
    for (let i = 0; i < position.count; i++) {
      const { x, y, z } = new Vector3()
        .fromBufferAttribute(position, i)
        .applyMatrix4(matrixWorld);
      const { y: ny } = new Vector3()
        .fromBufferAttribute(normal, i)
        .transformDirection(matrixWorld);
      lo = Math.min(lo, y);
      hi = Math.max(hi, y);
      for (let j = 0; j < views; j++) {
        const a = (j * TAU) / views;
        half = Math.max(half, Math.abs(x * Math.cos(a) - z * Math.sin(a)));
      }
      const rgb = tint.clone();
      if (color) rgb.multiply(new Color().fromBufferAttribute(color, i));
      verts.push({
        x,
        y,
        z,
        ny,
        u: uv.getX(i),
        v: flip ? 1 - uv.getY(i) : uv.getY(i),
        r: rgb.r,
        g: rgb.g,
        b: rgb.b,
      });
    }
    const indices = geometry.index.array;
    parts.push({ verts, indices, tex, alpha });
  }
  const side = Math.max(2 * half, hi - lo) / (1 - 2 * pad),
    center = (hi + lo) / 2;
  return { name, parts, side, center };
}

const models = await Promise.all(species.map(model));

const linear = Float32Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});
function srgb(x) {
  const c = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  return Math.round(255 * Math.max(0, Math.min(c, 1)));
}

// Camera directions start at +Z and turn toward +X. Columns increase to the viewer’s right.
function projection(azimuth, altitude, size, side) {
  const s = Math.sin(azimuth),
    c = Math.cos(azimuth),
    u = Math.sin(altitude),
    h = Math.cos(altitude),
    scale = size / side;
  return {
    size,
    scale,
    rx: c * scale,
    rz: -s * scale,
    dx: s * h,
    dy: u,
    dz: c * h,
    sx: s * u * scale,
    sy: -h * scale,
    sz: c * u * scale,
    depth: new Float32Array(size * size).fill(-Infinity),
  };
}
function draw(tree, p, rgba) {
  const { rx, rz, dx, dy, dz, sx, sy, sz, size: N, depth } = p;
  const origin = N / 2 - 0.5;
  for (const part of tree.parts) {
    const {
      indices,
      alpha,
      tex: { data, width: w, height: h },
    } = part;
    const verts = part.verts.map((v) => {
      const { x, z } = v,
        y = v.y - tree.center;
      return {
        ...v,
        X: origin + x * rx + z * rz,
        Y: origin + x * sx + y * sy + z * sz,
        D: x * dx + y * dy + z * dz,
      };
    });
    for (let i = 0; i < indices.length; i += 3) {
      const a = verts[indices[i]],
        b = verts[indices[i + 1]],
        c = verts[indices[i + 2]];
      const ex = b.X - a.X,
        ey = b.Y - a.Y,
        fx = c.X - a.X,
        fy = c.Y - a.Y;
      const det = ex * fy - ey * fx;
      if (Math.abs(det) < 1e-8) continue;
      const minX = Math.max(0, Math.ceil(Math.min(a.X, b.X, c.X))),
        maxX = Math.min(N - 1, Math.floor(Math.max(a.X, b.X, c.X)));
      const minY = Math.max(0, Math.ceil(Math.min(a.Y, b.Y, c.Y))),
        maxY = Math.min(N - 1, Math.floor(Math.max(a.Y, b.Y, c.Y)));
      for (let py = minY; py <= maxY; py++)
        for (let px = minX; px <= maxX; px++) {
          const l = ((px - a.X) * fy - (py - a.Y) * fx) / det;
          const m = (ex * (py - a.Y) - ey * (px - a.X)) / det,
            k = 1 - l - m;
          if (l < 0 || m < 0 || k < 0) continue;
          const o = py * N + px,
            d = a.D * k + b.D * l + c.D * m;
          if (d <= depth[o]) continue;
          if (!rgba && !alpha) {
            depth[o] = d;
            continue;
          }
          let u = (a.u * k + b.u * l + c.u * m) * w - 0.5,
            v = (a.v * k + b.v * l + c.v * m) * h - 0.5;
          u -= w * Math.floor(u / w);
          v -= h * Math.floor(v / h);
          const x0 = Math.floor(u),
            y0 = Math.floor(v),
            x1 = x0 + 1 === w ? 0 : x0 + 1,
            y1 = y0 + 1 === h ? 0 : y0 + 1;
          u -= x0;
          v -= y0;
          const i0 = (y0 * w + x0) * 4,
            i1 = (y0 * w + x1) * 4,
            i2 = (y1 * w + x0) * 4,
            i3 = (y1 * w + x1) * 4;
          const w0 = (1 - u) * (1 - v),
            w1 = u * (1 - v),
            w2 = (1 - u) * v,
            w3 = u * v;
          if (
            alpha &&
            w0 * data[i0 + 3] +
              w1 * data[i1 + 3] +
              w2 * data[i2 + 3] +
              w3 * data[i3 + 3] <
              255 * alpha
          )
            continue;
          depth[o] = d;
          if (!rgba) continue;
          const ny = (a.ny * k + b.ny * l + c.ny * m) * (det < 0 ? 1 : -1);
          for (let channel = 0; channel < 3; channel++) {
            const val =
              w0 * linear[data[i0 + channel]] +
              w1 * linear[data[i1 + channel]] +
              w2 * linear[data[i2 + channel]] +
              w3 * linear[data[i3 + channel]];
            const tint =
              channel === 0
                ? a.r * k + b.r * l + c.r * m
                : channel === 1
                  ? a.g * k + b.g * l + c.g * m
                  : a.b * k + b.b * l + c.b * m;
            rgba[4 * o + channel] = val * tint;
          }
          rgba[4 * o + 3] = (alpha ? 2 : -2) + ny;
        }
    }
  }
}

// Sample an entire hemisphere with alpha-tested depth maps for ambient occlusion.
function sky(tree) {
  const n = 21;
  return Array.from({ length: n }, (_, i) => {
    const p = projection(
      i * 2.399963229728653,
      Math.asin((i + 0.5) / n),
      384,
      tree.side * 1.34,
    );
    draw(tree, p, null);
    return p;
  });
}
function visibility(layers, x, y, z) {
  let open = 0;
  for (const p of layers) {
    const u = Math.floor(p.size / 2 + x * p.rx + z * p.rz);
    const v = Math.floor(p.size / 2 + x * p.sx + y * p.sy + z * p.sz);
    const gap = p.depth[v * p.size + u] - (x * p.dx + y * p.dy + z * p.dz);
    open += Math.max(0, Math.min(1, (0.22 - gap) / 0.15));
  }
  return open / layers.length;
}
function card(tree, layers, angle) {
  const aa = 4,
    n = aa * tile;
  const p = projection(angle, 0, n, tree.side);
  const rgba = new Float32Array(n * n * 4);
  draw(tree, p, rgba);
  const result = Buffer.alloc(tile * tile * 4);
  const s = Math.sin(angle),
    c = Math.cos(angle);
  for (let y = 0; y < tile; y++)
    for (let x = 0; x < tile; x++) {
      let coverage = 0,
        r = 0,
        g = 0,
        b = 0;
      for (let j = 0; j < aa; j++)
        for (let i = 0; i < aa; i++) {
          const u = x * aa + i,
            v = y * aa + j,
            o = v * n + u,
            d = p.depth[o];
          if (d === -Infinity) continue;
          const right = (u + 0.5 - n / 2) / p.scale,
            up = (n / 2 - v - 0.5) / p.scale;
          const light = visibility(
            layers,
            right * c + d * s,
            up,
            d * c - right * s,
          );
          const leaf = rgba[4 * o + 3] > 0,
            ny = rgba[4 * o + 3] - (leaf ? 2 : -2);
          // The game uses wrapped backlighting for foliage. Vertex colours carry local occlusion.
          const value =
            (leaf ? 0.57 : 0.33) +
            light * (leaf ? 0.72 : 0.68) +
            ny * (leaf ? 0.17 : 0.21);
          r += rgba[4 * o] * value * (0.93 + 0.17 * light);
          g += rgba[4 * o + 1] * value;
          b += rgba[4 * o + 2] * value * (1.12 - 0.22 * light);
          coverage++;
        }
      if (!coverage) continue;
      const a = (y * tile + x) * 4;
      result[a] = srgb(r / coverage);
      result[a + 1] = srgb(g / coverage);
      result[a + 2] = srgb(b / coverage);
      result[a + 3] = Math.round((255 * coverage) / (aa * aa));
    }
  return result;
}

// Bleed edge colour into the alpha gutter before filtering the mip chain.
function bleed(buf) {
  let mask = Uint8Array.from({ length: tile * tile }, (_, i) =>
    buf[i * 4 + 3] > 0 ? 1 : 0,
  );
  for (let j = 0; j < 8; j++) {
    const next = mask.slice();
    for (let y = 1; y < tile - 1; y++)
      for (let x = 1; x < tile - 1; x++) {
        const i = y * tile + x;
        if (mask[i]) continue;
        let r = 0,
          g = 0,
          b = 0,
          count = 0;
        for (let v = -1; v <= 1; v++)
          for (let u = -1; u <= 1; u++) {
            const k = i + v * tile + u;
            if (!mask[k]) continue;
            count++;
            r += buf[k * 4];
            g += buf[k * 4 + 1];
            b += buf[k * 4 + 2];
          }
        if (count) {
          next[i] = 1;
          buf[i * 4] = Math.round(r / count);
          buf[i * 4 + 1] = Math.round(g / count);
          buf[i * 4 + 2] = Math.round(b / count);
        }
      }
    mask = next;
  }
}

const width = tile * views,
  height = tile * species.length;
const atlas = Buffer.alloc(width * height * 4);
for (const [row, tree] of models.entries()) {
  const layers = sky(tree);
  for (let col = 0; col < views; col++) {
    const pixels = card(tree, layers, (col * TAU) / views);
    bleed(pixels);
    for (let y = 0; y < tile; y++)
      pixels.copy(
        atlas,
        ((row * tile + y) * width + col * tile) * 4,
        y * tile * 4,
        (y + 1) * tile * 4,
      );
  }
  console.log("Rendered", tree.name);
}
const meta = models.map(({ name, side, center }) => ({
  name,
  side: +side.toFixed(7),
  center: +center.toFixed(7),
}));
await writeFile("src/tree-views.json", JSON.stringify(meta, null, 2) + "\n");
for (const mobile of [false, true]) {
  const output = join(root, mobile ? "mobile" : "", "art/TreeViews.webp");
  const info = await sharp(atlas, { raw: { width, height, channels: 4 } })
    .resize(mobile ? width / 2 : width)
    .webp({
      quality: 92,
      alphaQuality: 100,
      smartSubsample: true,
      effort: 6,
      exact: true,
    })
    .toFile(output);
  console.log(info);
}
