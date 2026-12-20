import { own, perVertex, type Kind } from "./rho-own.ts";
import type { SceneMesh } from "./types.ts";
import type { BufferGeometry } from "three";
import { BufferAttribute, Color, Vector3 } from "three";
import { swatches } from "./traits.ts";

// Light the intersecting hair cards as one rounded mass. Long strands follow
// the sides of the head below the ears.
function roundHair(geometry: BufferGeometry) {
  const { position, normal, _region } = geometry.attributes;
  if (geometry.userData.round) return;
  geometry.userData.round = true;
  const at = new Vector3();
  const round = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    if (_region.getX(i) < 0.5) {
      at.fromBufferAttribute(position, i);
      at.set(at.x * 1.47, Math.max(at.y - 0.762, -0.023), at.z + 0.024);
      at.normalize();
    } else at.fromBufferAttribute(normal, i);
    at.toArray(round, i * 3);
  }
  geometry.setAttribute("normal", new BufferAttribute(round, 3));
}

// The shading uses the fitted bind coordinates for fabric and dye patterns.
// Stripes continue across UV seams and stay on the moving sleeves.
function surface(mesh: SceneMesh, kind: Kind, groups: number, region?: string) {
  const m = (mesh.material = mesh.material.clone());
  m.flatShading = false;
  const values = new Float32Array(groups * 4);
  const scale = region === "_cloth" ? 255 : 1;
  m.onBeforeCompile = own(kind, {
    values,
    ...(region && { extra: perVertex(region, scale) }),
  });
  return values;
}
const midtones = ["#cc9175", "#cf9c80"];
// Inverse median luminance sampled from each garment's _CLOTH region,
// denim and footwear. A cream tee and navy jacket take the same dye.
const lightness = [
  [16.1, 29, 18],
  [11.2, 23, 33],
  [3.28, 15.4, 8.3],
  [2.33, 17.5, 60],
];
const frames = [
  0, 0x8b795f, 0x17191d, 0x713c24, 0x211e20, 0x651d38, 0xb58b43, 0x252125,
  0x897579,
];
const cheeks = [0, 0xff714b, 0xf33861, 0xac1f51, 0xb0431b];

export function finishes([body, outfit, hair]: SceneMesh[], actor: number) {
  const face = surface(body, "face", 5);
  const cloth = surface(outfit, "outfit", 5, "_cloth");
  const trim = surface(hair, "details", 8, "_region");
  roundHair(hair.geometry);
  const inverse = new Color(midtones[actor]);
  inverse.setRGB(1 / inverse.r, 1 / inverse.g, 1 / inverse.b);
  const colour = new Color();
  const group = (
    values: Float32Array,
    at: number,
    { r, g, b }: Color,
    last = 0,
  ) => values.set([r, g, b, last], at * 4);
  return (t: Record<string, number>) => {
    const pick = (trait: string) =>
      colour.set(swatches[trait][t[trait]][1] ?? 0);
    group(face, 0, pick("skin").multiply(inverse), t.beard);
    group(face, 1, pick("lipColour"), t.complexion);
    group(face, 2, pick("shade"), t.liner);
    group(face, 3, pick("shadow"), t.ink);
    group(face, 4, colour.set(cheeks[t.blush]), t.scar);

    group(cloth, 0, pick("fabric"), t.pattern);
    group(cloth, 1, pick("pants"));
    group(cloth, 2, pick("shoes"));
    cloth.set(lightness[t.outfit], 12);
    group(cloth, 4, pick("accent"));

    const metal = swatches.metal[t.metal][1];
    const hatHeight = (t.sex ? 0.764 : 0.771) + (t.hat === 4 ? 0.014 : 0);
    const lowTip = [5, 8, 9, 12, 13].includes(t.hair) ? 0.53 : 0.733;
    group(trim, 0, pick("shade"), t.dye);
    group(trim, 1, pick("tips"), lowTip);
    group(trim, 2, pick("iris"), t.hat);
    const other = t.otherEye ? t.otherEye - 1 : t.iris;
    group(trim, 3, colour.set(swatches.iris[other][1]!), hatHeight);
    group(trim, 4, colour.set(metal ?? frames[t.glasses]));
    group(trim, 5, pick("skin"));
    group(trim, 6, pick("hatColour"));
    group(trim, 7, colour.set(metal ?? 0xc8cbd0));
  };
}
