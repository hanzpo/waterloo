import * as T from "three";

// A single truncated tactile dome repeats on both edge colours.
// The island's UVs span ten studs per 584 mm, including on the ramps.
let stud: T.DataTexture;
export function warningStud() {
  if (stud) return stud;
  const n = 32;
  const pixels = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n - 0.5,
        y = (j + 0.5) / n - 0.5;
      const radius = Math.hypot(x, y);
      const incline = radius > 0.108 && radius < 0.201 ? 0.887 : 0;
      const normal = new T.Vector3(
        (x / radius) * incline,
        (y / radius) * incline,
        1,
      ).normalize();
      const k = (j * n + i) * 4;
      pixels[k] = Math.round(127.5 + 127.5 * normal.x);
      pixels[k + 1] = Math.round(127.5 + 127.5 * normal.y);
      pixels[k + 2] = Math.round(127.5 + 127.5 * normal.z);
      pixels[k + 3] = 255;
    }
  stud = new T.DataTexture(pixels, n, n);
  stud.wrapS = stud.wrapT = T.RepeatWrapping;
  stud.generateMipmaps = true;
  stud.minFilter = T.LinearMipmapLinearFilter;
  stud.magFilter = T.LinearFilter;
  stud.repeat.set(10, 10);
  stud.anisotropy = 4;
  stud.needsUpdate = true;
  return stud;
}

// Section through the folded cladding above the Physics–E2 passage.
// One 74 mm course. Keep the highlights in the normal map so the ribs
// can resolve to a flat finish in the distance without a line shimmer.
export function physicsSiding() {
  const profile = [
    0, 0, 0, 0, 0, 0.12, 0.6, 0.76, 0.18, -0.35, -0.63, -0.21, 0, 0, 0, 0,
  ];
  const bits = new Uint8Array(4 * profile.length);
  for (const [i, slope] of profile.entries()) {
    const normal = new T.Vector3(0, slope, 1).normalize();
    bits.set(
      [
        128,
        Math.round(127.5 * (1 + normal.y)),
        Math.round(127.5 * (1 + normal.z)),
        255,
      ],
      4 * i,
    );
  }
  const normalMap = new T.DataTexture(bits, 1, profile.length);
  normalMap.wrapS = normalMap.wrapT = T.RepeatWrapping;
  normalMap.minFilter = T.LinearMipmapLinearFilter;
  normalMap.magFilter = T.LinearFilter;
  normalMap.generateMipmaps = true;
  normalMap.repeat.set(1, 20);
  normalMap.needsUpdate = true;
  return new T.MeshStandardMaterial({
    normalMap,
    color: 0x827870,
    roughness: 0.473,
    metalness: 0.365,
  });
}
