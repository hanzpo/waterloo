import type { Flags } from "meshoptimizer/simplifier";
import type { Task } from "./detail.ts";
import { uniqueTriangles } from "./lod-triangles.ts";
import { silhouette, compactShadow } from "./silhouette.ts";
import { MeshoptSimplifier as reducer } from "three/addons/libs/meshopt_simplifier.module.js";

// The page's own "postMessage" type takes a target origin here.
type Moved = Transferable[] & WindowPostMessageOptions;

// Reuse the artist's vertices, UVs, normals and material groups. Only
// connectivity changes. Work here never blocks the first playable frame.
self.onmessage = async ({
  data: {
    id,
    positions,
    indices,
    target,
    limit,
    foliage,
    sources,
    phone,
    shadowOnly,
    depth,
  },
}: {
  data: Required<Task> & { id: number };
}) => {
  try {
    if (sources) {
      const coarse = silhouette(sources, phone, shadowOnly);
      if (shadowOnly && coarse.points.length) {
        await reducer.ready;
        compactShadow(coarse, reducer.generatePositionRemap(coarse.points, 3));
      }
      postMessage(
        { id, coarse },
        Object.values(coarse).map((a) => a.buffer) as Moved,
      );
      return;
    }
    await reducer.ready;
    if (depth) {
      const weld = reducer.generatePositionRemap(positions, 3);
      for (let i = 0; i < indices.length; i++) indices[i] = weld[indices[i]];
    }
    // The UV seams of leaf cards mark real cutouts in the canopy.
    const flags: Flags[] = foliage ? ["Prune"] : ["Permissive", "Prune"];
    const length = Math.max(6, Math.round((indices.length * target) / 3) * 3);
    const [simplified, error] = reducer.simplify(
      indices,
      positions,
      3,
      length,
      limit,
      flags,
    );
    const coarse =
      foliage || depth
        ? simplified
        : uniqueTriangles(
            simplified,
            reducer.generatePositionRemap(positions, 3),
          );
    if (coarse.length >= indices.length * 0.93 || coarse.length < 3)
      postMessage({ id });
    else postMessage({ id, coarse, error }, [coarse.buffer] as Moved);
  } catch (error) {
    postMessage({ id, warning: String(error) });
  }
};
