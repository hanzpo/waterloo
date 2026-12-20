import type { BufferGeometry, Frustum, Matrix4, Object3D, Plane } from "three";
import type { SceneMesh } from "./types.ts";
import { Box3, DynamicDrawUsage, Vector3 } from "three";

// gltfpack orders neighbouring faces together. Keep that order (including
// equal-depth draws), but discard entire runs outside the camera frustum.
// For each mesh only one index buffer is allocated on the GPU.
type Attribute = BufferGeometry["attributes"][string];
const page = 32 * 3;
const culledOnGpu = true;
const prepared = new WeakMap<BufferGeometry, Float32Array | null>();
export function rememberPages(g: BufferGeometry, boxes: Float32Array) {
  prepared.set(g, boxes);
}
export function pageBounds(
  positions: Attribute,
  indices: ArrayLike<number>,
  matrix: Matrix4,
) {
  if (indices.length < page * 8) return null;
  const p = new Vector3();
  const result = new Float32Array(6 * Math.ceil(indices.length / page));
  const box = new Box3();
  let offset = 0;
  for (let i = 0; i < indices.length; i += page) {
    box.makeEmpty();
    const end = Math.min(indices.length, i + page);
    for (let j = i; j < end; j++)
      box.expandByPoint(p.fromBufferAttribute(positions, indices[j]));
    box.applyMatrix4(matrix).expandByScalar(0.04);
    box.min.toArray(result, offset);
    box.max.toArray(result, offset + 3);
    offset += 6;
  }
  return result;
}

// Keep a little extra geometry beyond the view edges. At the next
// camera position, bound the change in signed plane distance for every
// vertex in the mesh. If no plane moved by the margin, no omitted page
// can have entered the image. Including a little extra is safe even for
// a camera inside the building or a reversed depth projection.
function coverage(o: SceneMesh, shadow: boolean) {
  const g = o.geometry;
  if (!g.boundingBox) g.computeBoundingBox();
  const b = g.boundingBox!.clone().applyMatrix4(o.matrixWorld);
  const centre = b.getCenter(new Vector3()),
    half = b.getSize(new Vector3()).multiplyScalar(0.5);
  const reference = new Float64Array(24);
  // Stagger updates for adjoining materials with the same transform.
  const fraction = 0.013 + (g.id % 11) * 0.0019;
  let margin = 0;
  function valid(planes: Plane[]) {
    if (!margin) return false;
    for (let i = 0; i < 6; i++) {
      const { normal: n, constant } = planes[i],
        k = i * 4;
      const x = n.x - reference[k],
        y = n.y - reference[k + 1],
        z = n.z - reference[k + 2];
      const offset =
        x * centre.x +
        y * centre.y +
        z * centre.z +
        constant -
        reference[k + 3];
      if (
        Math.abs(offset) +
          Math.abs(x) * half.x +
          Math.abs(y) * half.y +
          Math.abs(z) * half.z >=
        margin
      )
        return false;
    }
    return true;
  }
  return (planes: Plane[]) => {
    if (valid(planes)) return 0;
    for (let i = 0; i < 6; i++) {
      const plane = planes[i];
      plane.normal.toArray(reference, i * 4);
      reference[i * 4 + 3] = plane.constant;
    }
    margin = shadow
      ? 0.165
      : Math.min(
          3.8,
          0.113 +
            fraction *
              (Math.abs(planes[5].distanceToPoint(centre)) + half.length()),
        );
    return margin;
  };
}

// For static, independently indexed meshes on the separate building
// layer. A shadow camera uses a different frustum and a different mesh.
export function visiblePages(o: SceneMesh, eager = false) {
  if (culledOnGpu) return;
  const shadow = o.layers.mask === 2;
  const g = o.geometry,
    index = g.index;
  if (
    !index ||
    index.count < page * 8 ||
    g.groups.length ||
    g.drawRange.start !== 0 ||
    g.drawRange.count !== Infinity ||
    o.isInstancedMesh ||
    o.isSkinnedMesh ||
    o.morphTargetInfluences ||
    (!shadow && o.layers.mask !== 4)
  )
    return;
  const whole = index.array as Uint16Array;
  const outer = o.intersectsFrustum;
  const check = coverage(o, shadow);
  let visible = false;
  const box = new Box3();
  const mask = new Uint8Array(Math.ceil(whole.length / page)).fill(1);
  let boxes =
      prepared.get(g) ??
      (eager ? pageBounds(g.attributes.position, whole, o.matrixWorld) : null),
    compact: Uint16Array,
    count = whole.length;
  let previous = whole,
    offset = 0,
    dirty = false;
  index.setUsage(DynamicDrawUsage);
  o.intersectsFrustum = function (frustum) {
    if (!outer.call(this, frustum)) return false;
    const margin = check((frustum as Frustum).planes);
    if (!margin) return visible;
    boxes ??= pageBounds(g.attributes.position, whole, this.matrixWorld);
    let kept = 0,
      first = -1,
      prefix = 0;
    for (let i = 0; i < mask.length; i++) {
      box.min.fromArray(boxes!, i * 6);
      box.max.fromArray(boxes!, i * 6 + 3);
      const show = +frustum.intersectsBox(box.expandByScalar(margin));
      if (first < 0 && mask[i] !== show) {
        first = i;
        prefix = kept * page;
      }
      kept += show;
      mask[i] = show;
    }
    visible = kept > 0;
    if (!visible) {
      dirty = true;
      offset = 0;
      return false;
    }
    if (first >= 0) {
      count = whole.length;
      if (kept < mask.length) {
        compact ??= new (whole.constructor as Uint16ArrayConstructor)(
          whole.length,
        );
        // Preserve the packed prefix on both the CPU and GPU. If only
        // the tail left the view, a shorter draw range is sufficient.
        if (!dirty && previous === compact) count = prefix;
        else {
          first = 0;
          count = 0;
        }
        offset = count;
        for (let i = first; i < mask.length;) {
          if (!mask[i]) {
            i++;
            continue;
          }
          const start = i * page;
          while (mask[i]) i++;
          const end = Math.min(i * page, whole.length);
          compact.set(whole.subarray(start, end), count);
          count += end - start;
        }
      } else offset = 0;
      dirty = true;
    }
    return true;
  };
  // The renderer binds its element buffer after this hook. Restore the
  // original CPU topology immediately afterwards for floor and camera rays,
  // route verification and the offline light bake.
  function select(this: Object3D) {
    const partial = this.frustumCulled && count < whole.length;
    const selected = partial ? compact : whole;
    const size = partial ? count : whole.length;
    if (selected !== previous || (partial && dirty)) {
      const start = selected !== previous ? 0 : offset;
      if (start < size) {
        index!.clearUpdateRanges();
        index!.addUpdateRange(start, size - start);
        index!.needsUpdate = true;
      }
      previous = selected;
      dirty = false;
    }
    index!.array = selected;
    g.drawRange.count = size;
  }
  function restore() {
    index!.array = whole;
    g.drawRange.count = Infinity;
  }
  if (shadow) {
    o.onBeforeShadow = select;
    o.onAfterShadow = restore;
  } else {
    o.onBeforeRender = select;
    o.onAfterRender = restore;
  }
}
