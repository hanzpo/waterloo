import type { BufferGeometry } from "three";
import { BufferAttribute, MathUtils, Vector3 } from "three";
import { standardFit } from "./traits.ts";

const { smoothstep } = MathUtils;
// Use the same continuous fit for the garment, arms and legs. Keep the
// wrist, ankle and neck rings fixed for the shared skeleton and props.
const proportions = [
  // Torso, upper arm and leg girth relative to the original garment.
  [0, 0, 0],
  [-0.158, -0.15, -0.16],
  [0.092, 0.17, 0.12],
  [0.185, 0.14, 0.18],
  [0.154, 0.11, 0.215],
  [-0.035, 0.035, -0.05],
];
// Ease the combined change when several controls push the same seam.
// No hard clamp, so even the last step on a slim or broad frame is visible.
function easeFit(amount: number) {
  return amount / Math.sqrt(1 + 9 * amount * amount);
}
export function fitBody(g: BufferGeometry, t: Record<string, number>) {
  const { position, _cloth } = g.attributes;
  const output = new Float32Array(position.count * 3);
  const [fit, upper, lower] = proportions[t.build];
  const step = (key: string) => t[key as keyof typeof t] - standardFit[key];
  const female = t.sex,
    delta = female - Number(t.outfit === 1);
  const shoulders = 0.012 * step("shoulders"),
    chestSize = 0.076 * step("chest"),
    arm = easeFit(upper + 0.11 * step("arms") - 0.055 * delta),
    waistSize = 0.071 * step("waist"),
    hips = 0.069 * step("hips"),
    leg = easeFit(lower + 0.106 * step("legs"));
  const underCollar = t.outfit === 2 && !_cloth;
  for (let i = 0; i < position.count; i++) {
    let x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const width = Math.abs(x),
      side = Math.sign(x);
    const center = 1 - smoothstep(width, 0.145, 0.32);
    const torso =
      smoothstep(y, -0.32, 0.015) * (1 - smoothstep(y, 0.415, 0.584)) * center;
    const waist = 1 - smoothstep(Math.abs(y - 0.189), 0.035, 0.196);
    const chest = 1 - smoothstep(Math.abs(y - 0.388), 0.04, 0.115);
    const hip = 1 - smoothstep(Math.abs(y + 0.035), 0.045, 0.235);
    const shoulder = 1 - smoothstep(Math.abs(y - 0.436), 0.052, 0.168);
    const athletic = t.build === 2 ? 1 : 0;
    const contour =
      waistSize * waist +
      (t.build === 4
        ? 0.15 * waist - 0.074 * shoulder
        : t.build === 5
          ? 0.16 * shoulder - 0.078 * waist
          : 0);
    // The ringer tee was cut on the female MakeHuman base. Distribute
    // the difference through the shoulder, waist and chest of that cut.
    if (delta < 0) {
      const panel =
        smoothstep(y, 0.067, 0.205) *
        (1 - smoothstep(y, 0.34, 0.46)) *
        (1 - smoothstep(Math.abs(x), 0.139, 0.203));
      // Match the profile of the crew tee between the sleeves. Retain
      // the ringer's hem, piping and folds outside the front panel.
      x *= 1 + 0.28 * panel;
      z -= 0.045 * panel * smoothstep(-z, 0, 0.055);
      const front = 0.139 - 1.45 * x * x - 0.029 * smoothstep(y, 0.391, 0.479);
      const amount =
        smoothstep(z, 0.015, 0.11) *
        smoothstep(y, 0.08, 0.25) *
        (1 - smoothstep(y, 0.415, 0.49)) *
        (1 - smoothstep(Math.abs(x), 0.123, 0.182));
      z += (front - z) * amount;
    }
    // Fade the torso fit into a smaller change at the pelvis, where
    // the legs take over. The shirt hem and waistband share this curve.
    x *=
      1 +
      torso *
        easeFit(
          fit * (1 - 0.52 * hip) +
            contour +
            chestSize * 0.45 * chest +
            athletic * (0.06 * shoulder - 0.076 * waist) -
            female * 0.105 * shoulder -
            Math.max(0, delta) * 0.1 * waist,
        ) +
      hip * (0.057 * delta + hips) * center;
    // The untucked crew tee flares about four centimetres beyond the
    // jeans. Keep some ease without exaggerating the hem on narrow fits.
    if (t.outfit === 3 && _cloth?.getX(i) > 0.5)
      x *= 1 - 0.116 * (1 - smoothstep(y, 0.018, 0.126));
    // Move the shoulder cap with the sleeve and blend back to the
    // original position before the elbow. Leave the neck seam fixed.
    x +=
      side *
      shoulders *
      smoothstep(width, 0.07, 0.21) *
      (1 - smoothstep(width, 0.35, 0.48)) *
      smoothstep(y, 0.215, 0.425) *
      (1 - smoothstep(y, 0.49, 0.584));
    const front =
      Math.max(0, delta) * (0.022 * chest - 0.009 * waist) +
      (t.build === 4 ? 0.028 * waist + 0.008 * hip : 0);
    z +=
      torso *
      (easeFit(fit + contour + chestSize * chest + 0.56 * hips * hip) * z +
        smoothstep(z, 0.015, 0.078) * front);
    // In the bind pose each arm runs diagonally from the shoulder to
    // the elbow. Scale around that line, not the centre of the chest.
    // The same function runs on bare skin, sleeves and trouser legs.
    if (width > 0.17 && y > 0.08 && width + y > 0.52) {
      // The three bind joints lie on |x| + y = 0.7147. Project onto
      // that diagonal and follow the bend in depth at the elbow.
      const along = 0.5 * (width - y + 0.7147);
      const depth =
        -0.0108 +
        0.085 * (along - 0.1845) +
        0.305 * Math.max(0, along - 0.4027);
      const k =
        arm *
        smoothstep(width, 0.17, 0.255) *
        smoothstep(width + y, 0.52, 0.61) *
        smoothstep(along, 0.17, 0.285) *
        (1 - smoothstep(along, 0.355, 0.535)) *
        smoothstep(y, 0.08, 0.235);
      const radial = (width - along) * k;
      x += side * radial;
      y += radial;
      z += k * (z - depth);
    }
    if (y < -0.034 && width < 0.31) {
      const k =
        leg * smoothstep(-y, 0.034, 0.208) * (1 - smoothstep(-y, 0.681, 0.84));
      const axis = 0.089 + 0.022 * smoothstep(-y, 0.125, 0.63);
      x += side * (width - axis) * k * smoothstep(width, 0.006, 0.077);
      z += k * (z - 0.027 + 0.045 * smoothstep(-y, 0.21, 0.63));
    }
    // The button-down has two close-set lapels. Keep the clavicles
    // behind them while the shoulder lifts, clear of the exposed neck.
    if (underCollar && y > 0.44 && y < 0.58) {
      const edge =
        smoothstep(Math.abs(x), 0.014, 0.048) *
        (1 - smoothstep(Math.abs(x), 0.097, 0.145));
      z -=
        0.009 *
        edge *
        smoothstep(z, 0.006, 0.035) *
        smoothstep(y, 0.44, 0.506) *
        (1 - smoothstep(y, 0.542, 0.58));
    }
    output.set([x, y, z], i * 3);
  }
  const fitted = new BufferAttribute(output, 3);
  if (_cloth)
    protectFolds(
      g.index!.array as Uint16Array,
      position as BufferAttribute,
      fitted,
    );
  g.setAttribute("position", fitted);
}

// A few narrow triangles span long folds, especially on the distant
// jacket. Keep a positive area when projected onto the original face.
// Distribute the smallest correction along each vertex's area gradient.
function protectFolds(
  index: Uint16Array,
  source: BufferAttribute,
  fitted: BufferAttribute,
) {
  const point = new Vector3(),
    u = new Vector3(),
    v = new Vector3(),
    normal = new Vector3();
  const gradient = [new Vector3(), new Vector3(), new Vector3()];
  const [a, b, c] = gradient;
  function edges(p: BufferAttribute, i: number) {
    point.fromBufferAttribute(p, index[i]);
    u.fromBufferAttribute(p, index[i + 1]).sub(point);
    v.fromBufferAttribute(p, index[i + 2]).sub(point);
  }
  const key = (i: number) =>
    [source.getX(i), source.getY(i), source.getZ(i)].join(",");
  // A second pass accounts for the shared edge between adjacent folds.
  for (let pass = 0; pass < 2; pass++) {
    const moved = new Map<string, number>();
    for (let i = 0; i < index.length; i += 3) {
      edges(source, i);
      normal.crossVectors(u, v);
      edges(fitted, i);
      const change =
        0.35 * normal.lengthSq() - normal.dot(point.crossVectors(u, v));
      if (change <= 0) continue;
      b.crossVectors(v, normal);
      c.crossVectors(normal, u);
      a.addVectors(b, c).negate();
      const scale = change / (a.lengthSq() + b.lengthSq() + c.lengthSq());
      if (!Number.isFinite(scale)) continue;
      for (let j = 0; j < 3; j++) {
        const k = index[i + j];
        point
          .fromBufferAttribute(fitted, k)
          .addScaledVector(gradient[j], scale);
        fitted.setXYZ(k, point.x, point.y, point.z);
        moved.set(key(k), k);
      }
    }
    if (!moved.size) break;
    // UV seams can have several vertices at exactly the same position.
    for (let i = 0; i < source.count; i++) {
      const twin = moved.get(key(i));
      if (twin !== undefined) fitted.copyAt(i, fitted, twin);
    }
  }
}
