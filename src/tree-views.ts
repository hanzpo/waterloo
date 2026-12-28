import * as T from "three";
import { materialPath } from "./render-budget.ts";
import { level, viewDistance } from "./graphics.ts";
import { distanceMask, fadeAtRange } from "./scenery-fade.ts";
import sizes from "./tree-views.json" with { type: "json" };

const end = level === "high" ? 114 : level === "medium" ? 77 : 71;
const start = end - (level === "high" ? 32 : 22);
const materials = new WeakMap<T.Material, T.Material>();
let views: T.MeshBasicMaterial | undefined;

export async function loadTreeViews() {
  try {
    const map = await new T.TextureLoader().loadAsync(
      materialPath("art/TreeViews"),
    );
    map.colorSpace = T.SRGBColorSpace;
    map.flipY = false;
    views = new T.MeshBasicMaterial({ map, alphaTest: 0.23 });
    views.onBeforeCompile = treeShader;
  } catch {
    console.warn("Using nearby tree meshes only");
  }
}

export function treeRange(mobile: boolean) {
  return views ? end + 24 : mobile ? 105 : 153;
}

export function treeFinish(source: T.Material) {
  if (!views) return source;
  let result = materials.get(source);
  if (!result) {
    result = source.clone();
    result.onBeforeCompile = source.onBeforeCompile;
    fadeAtRange(result, start, end);
    materials.set(source, result);
  }
  return result;
}

// One quad per distant tree. Blend the two adjacent views from the original
// mesh in the tree's own frame, keeping its trunk planted as the eye moves.
function treeShader(s: T.WebGLProgramParametersWithUniforms) {
  const vary = "varying vec2 vOtherView; varying float vViewMix;\n";
  s.vertexShader =
    vary +
    "attribute vec4 treeAnchor, treeShape;\n" +
    s.vertexShader.replace(
      "#include <project_vertex>",
      `
    vec3 toEye = cameraPosition - treeAnchor.xyz;
    float rangeToTree = length(toEye);
    if (rangeToTree < ${start}. - .6 * treeShape.y || rangeToTree > ${viewDistance}. + treeShape.y) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    vec2 forward = dot(toEye.xz,toEye.xz) < 1.e-6 ? vec2(0.,1.) : normalize(toEye.xz);
    vec2 right = vec2(forward.y, -forward.x);
    float bearing = atan(dot(right, treeShape.zw) * -1., dot(forward, treeShape.zw));
    float turn = bearing * (4. / PI);
    vViewMix = fract(turn);
    float column = mod(floor(turn),8.);
    vMapUv = vec2((column + uv.x)/8., (treeAnchor.w + 1. - uv.y)/4.);
    vOtherView = vec2((mod(column+1.,8.) + uv.x)/8., vMapUv.y);
    vec3 place = treeAnchor.xyz;
    place.xz += right * position.x * treeShape.x;
    place.y += position.y * treeShape.y;
    vec4 mvPosition = viewMatrix * vec4(place, 1.);
    gl_Position = projectionMatrix * mvPosition;
  `,
    );
  s.fragmentShader =
    vary +
    s.fragmentShader
      .replace(
        "#include <map_fragment>",
        `
      vec4 firstView = texture2D(map, vMapUv);
      vec4 nextView = texture2D(map, vOtherView);
      vec2 weights = vec2(firstView.a*(1.-vViewMix),nextView.a*vViewMix);
      float opacityAt = weights.x + weights.y;
      diffuseColor *= vec4((firstView.rgb * weights.x + nextView.rgb * weights.y)/max(.0001,opacityAt), opacityAt);
    `,
      )
      .replace(
        "#include <alphatest_fragment>",
        "#include <alphatest_fragment>\n" + distanceMask(start, end, true),
      );
}

export function addTreeViews(
  parent: T.Group,
  groups: Map<string, T.Matrix4[]>,
) {
  if (!views || !groups.size) return;
  const anchors: number[] = [],
    shapes: number[] = [];
  const box = new T.Box3(),
    point = new T.Vector3();
  let margin = 0;
  for (const [key, list] of groups) {
    const row = Number(key.split(",")[2]);
    const { side, center } = sizes[row];
    for (const { elements: m } of list) {
      const scale = Math.hypot(m[8], m[10]);
      point.set(m[12], m[13] + m[5] * center, m[14]);
      box.expandByPoint(point);
      margin = Math.max(margin, side * Math.max(scale, m[5]) * 0.5);
      anchors.push(point.x, point.y, point.z, row);
      shapes.push(side * scale, side * m[5], m[8] / scale, m[10] / scale);
    }
  }
  if (!anchors.length) return;
  const plane = new T.PlaneGeometry();
  const g = new T.InstancedBufferGeometry();
  g.setIndex(plane.index);
  g.setAttribute("position", plane.attributes.position);
  g.setAttribute("uv", plane.attributes.uv);
  g.setAttribute(
    "treeAnchor",
    new T.InstancedBufferAttribute(new Float32Array(anchors), 4),
  );
  g.setAttribute(
    "treeShape",
    new T.InstancedBufferAttribute(new Float32Array(shapes), 4),
  );
  g.instanceCount = anchors.length / 4;
  g.boundingBox = box.expandByScalar(margin);
  g.boundingSphere = box.getBoundingSphere(new T.Sphere());
  const mesh = new T.Mesh(g, views);
  mesh.name = "Distant trees";
  mesh.userData.drawOnly = mesh.userData.tree = true;
  mesh.raycast = () => {};
  parent.add(mesh);
}
