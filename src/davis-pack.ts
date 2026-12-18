import {
  BufferGeometry,
  Float32BufferAttribute,
  MeshStandardMaterial,
  Vector3,
} from "three";

// Shoulder straps and both pockets share the bag shell's dye. Model the
// soft sides in the chest joint's frame so they follow turns and breathing.
export function studentPack() {
  const positions: number[] = [],
    tones: number[] = [],
    indices: number[] = [];
  function point(x: number, y: number, z: number, tone: number) {
    positions.push(x, y, z);
    tones.push(tone, tone, tone);
  }
  function join(n: number, count: number) {
    for (let i = 0; i < count; i++) {
      const a = n + i,
        b = n + ((i + 1) % count);
      indices.push(a, b, b + count, a, b + count, a + count);
    }
  }
  function pocket(profile: number[][], count: number) {
    const round = (n: number) => Math.sign(n) * Math.pow(Math.abs(n), 0.62);
    const start = positions.length / 3;
    let base!: number;
    for (const [y, z, w, d, tint] of profile) {
      base = positions.length / 3;
      for (let i = 0; i < count; i++) {
        const angle = (i * Math.PI * 2) / count;
        point(
          w * round(Math.sin(angle)),
          y,
          z + d * round(Math.cos(angle)),
          tint,
        );
      }
      if (base > start) join(base - count, count);
    }
    for (let i = 1; i < count - 1; i++)
      indices.push(
        start,
        start + i + 1,
        start + i,
        base,
        base + i,
        base + i + 1,
      );
  }
  pocket(
    [
      [-0.241, -0.142, 0.111, 0.054, 0.43],
      [-0.217, -0.147, 0.149, 0.081, 0.67],
      [-0.139, -0.149, 0.157, 0.09, 0.8],
      [0.073, -0.141, 0.143, 0.086, 0.9],
      [0.128, -0.133, 0.134, 0.079, 0.76],
      [0.157, -0.118, 0.107, 0.066, 0.91],
      [0.181, -0.11, 0.045, 0.039, 0.66],
    ],
    12,
  );
  pocket(
    [
      [-0.202, -0.224, 0.098, 0.035, 0.54],
      [-0.179, -0.23, 0.13, 0.047, 0.78],
      [-0.071, -0.227, 0.123, 0.044, 1],
      [-0.06, -0.225, 0.122, 0.043, 0.16],
      [-0.053, -0.225, 0.122, 0.042, 0.92],
      [-0.034, -0.212, 0.105, 0.023, 0.61],
    ],
    10,
  );
  // A thick padded strap over each shoulder becomes narrow webbing
  // where it turns under the arm. Sweep the section around that bend.
  for (const side of [-1, 1]) {
    const start = positions.length / 3;
    const strap = [
      [0.129, -0.166, -0.144],
      [0.161, -0.142, -0.036],
      [0.158, -0.12, 0.068],
      [0.136, -0.073, 0.141],
      [0.129, 0.061, 0.17],
      [0.122, 0.166, 0.134],
      [0.122, 0.216, 0.093],
      [0.116, 0.23, 0.032],
      [0.106, 0.219, -0.051],
      [0.096, 0.122, -0.122],
    ].map(([x, y, z]) => new Vector3(side * x, y, z));
    strap.forEach((p, i) => {
      const base = positions.length / 3;
      const tangent = strap[Math.min(i + 1, strap.length - 1)]
        .clone()
        .sub(strap[Math.max(i - 1, 0)])
        .normalize();
      const a = side * Math.max(0, 1 - i / 4) * 1.53;
      const along = new Vector3(Math.cos(a), Math.sin(a), 0);
      const normal = new Vector3().crossVectors(along, tangent).normalize();
      along.crossVectors(tangent, normal).normalize();
      for (const [k, j] of [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ]) {
        const v = p
          .clone()
          .addScaledVector(along, k * (i < 3 ? 0.013 : 0.023))
          .addScaledVector(normal, j * (i < 3 ? 0.002 : 0.009));
        point(v.x, v.y, v.z, j > 0 ? 0.48 : 0.19);
      }
      if (base > start) join(base - 4, 4);
    });
  }
  // Pull on the pocket zip and the little woven patch near the top.
  for (const [x, y, z, w, h, tone] of [
    [0.072, -0.077, -0.272, 0.012, 0.031, 2.1],
    [0.003, 0.058, -0.232, 0.064, 0.029, 2.85],
    [0.003, 0.059, -0.233, 0.048, 0.011, 0.25],
  ]) {
    const j = positions.length / 3;
    for (const [a, b] of [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ])
      point(x + (w * a) / 2, y + (h * b) / 2, z, tone);
    indices.push(j, j + 1, j + 2, j, j + 2, j + 3);
  }
  const mesh = new BufferGeometry();
  mesh.setIndex(indices);
  mesh.setAttribute("position", new Float32BufferAttribute(positions, 3));
  mesh.setAttribute("color", new Float32BufferAttribute(tones, 3));
  mesh.computeVertexNormals();
  return {
    geometry: mesh,
    material: new MeshStandardMaterial({ vertexColors: true, roughness: 0.83 }),
    receiveShadow: true,
  };
}
