import type { SceneMesh } from "./types.ts";
import { mobileGraphics } from "./render-budget.ts";
import * as T from "three";
import { fixedBounds } from "./static-bounds.ts";
import { prepareDetail } from "./detail.ts";

import { paint } from "./distance-colours.ts";
const sunMaterial = new T.MeshBasicMaterial();
const farMaterial = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.56,
  flatShading: true,
  side: T.DoubleSide,
});

// The fallback skyline has no texture lookups. Save the original GLB
// midtones before any finish can replace or whiten a shared material.
export function skylineColours(scene: T.Group) {
  const colours = new Map<SceneMesh, number[]>();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    const tint =
      m.name === "Brick" && scene.name === "MC" ? 0x8f7767 : paint[m.name];
    const colour = tint !== undefined ? new T.Color(tint) : m.color.clone();
    if (tint === undefined && m.emissive)
      colour.add(m.emissive.clone().multiplyScalar(m.emissiveIntensity));
    colours.set(
      o,
      colour.toArray().map((v) => Math.min(255, Math.round(v * 255))),
    );
  });
  return colours;
}

// Layer 0 is used by both views. Layer 1 casts shadows only and layer 2
// goes to the player's camera only. Keep the originals for baked lighting,
// ray intersections and collision tests.
export function prepareSkyline(
  scene: Pick<SceneMesh, "position" | "traverse" | "userData" | "add">,
  colours: Map<any, any>,
  shadowOnly = false,
) {
  const solids: SceneMesh[] = [],
    sources: {
      vertices: any;
      stride: any;
      offset: any;
      indices: any;
      transform: [
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
      ];
      color: any;
      cast: any;
    }[] = [];
  const origin = new T.Matrix4().makeTranslation(
    -scene.position.x,
    0,
    -scene.position.z,
  );
  const bounds = new T.Box3();
  scene.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.transparent ||
      o.material.alphaTest ||
      o.material.emissiveIntensity > 1.5
    )
      return;
    const g = o.geometry,
      p = g.attributes.position;
    if (p.normalized || !g.index || g.attributes.color) return;
    const mat = new T.Matrix4().multiplyMatrices(origin, o.matrixWorld);
    const scale = new T.Vector3().setFromMatrixScale(mat);
    if (
      Math.max(scale.x, scale.y, scale.z) >
      Math.min(scale.x, scale.y, scale.z) * 1.001
    )
      return;
    sources.push({
      vertices: p.array,
      stride: (p as any).data?.stride ?? 3,
      offset: (p as any).offset ?? 0,
      indices: g.index.array,
      transform: mat.elements,
      color: colours.get(o),
      cast: o.castShadow,
    });
    solids.push(o);
    bounds.expandByObject(o);
  });
  if (!sources.length) return;
  prepareDetail({ sources, phone: mobileGraphics, shadowOnly }).then(
    (data: any) => {
      if (
        scene.userData.retired ||
        !data?.shade.length ||
        (!shadowOnly && !data.lit.length)
      )
        return;
      const { points, lit, rgb, shade, chunks } = data;
      const pos = new T.BufferAttribute(points, 3);
      function attach(
        indices: number[],
        material: T.MeshBasicMaterial | T.MeshStandardMaterial,
        box?: T.Box3,
      ) {
        const g = new T.BufferGeometry();
        g.setAttribute("position", pos);
        g.setIndex(new T.BufferAttribute(indices as any, 1));
        if (box) {
          g.boundingBox = box;
          g.boundingSphere = box.getBoundingSphere(new T.Sphere());
        }
        const o = new T.Mesh(g, material);
        o.userData.drawOnly = true;
        o.raycast = () => {};
        scene.add(o);
        o.updateMatrixWorld(true);
        fixedBounds(o);
        return o;
      }
      function depth(indices: number[], box?: T.Box3) {
        const caster = attach(indices, sunMaterial, box);
        caster.castShadow = true;
        caster.layers.set(1);
      }
      if (!chunks.length) depth(shade);
      let start = 0;
      for (let i = 0; i < chunks.length; i += 7) {
        const end = chunks[i];
        const box = new T.Box3();
        box.min.fromArray(chunks, i + 1);
        box.max.fromArray(chunks, i + 4);
        depth(shade.subarray(start, end), box);
        start = end;
      }
      for (const o of solids) o.layers.set(2);
      // A hosted phone building already has a silhouette with glass. The
      // shadow pass needs only the local depth mesh, even after a map jump.
      if (shadowOnly) {
        let suppressed = false;
        scene.userData.detail = (_p: any, _mobile: any, hidden = false) => {
          if (suppressed === hidden) return;
          suppressed = hidden;
          for (const o of solids) o.visible = !hidden;
        };
        return;
      }
      const far = attach(lit, farMaterial);
      far.geometry.setAttribute("color", new T.BufferAttribute(rgb, 3, true));
      far.receiveShadow = true;
      far.visible = false;
      let distant = false,
        suppressed = false;
      scene.userData.detail = (
        p: T.Vector3,
        mobile: boolean,
        hidden = false,
      ) => {
        const change = mobile ? 59 : 83;
        const low = bounds.distanceToPoint(p) > change + (distant ? -3 : 3);
        if (low === distant && suppressed === hidden) return;
        distant = low;
        suppressed = hidden;
        far.visible = low && !hidden;
        for (const o of solids) o.visible = !low && !hidden;
      };
    },
  );
}
