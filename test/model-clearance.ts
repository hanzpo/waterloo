import type { World } from "../src/world.ts";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { indexRoutes } from "../scripts/route-geometry.ts";
import { groundY } from "../src/ground-height.ts";

// Walk the same route over the rendered meshes. Include both buildings at
// a link so a leftover end cap or a gap between their floors fails the test.
export function modelClearance(world: World, codes: string[]) {
  const models = codes.map((code) => {
    const model = world.group.getObjectByName(code);
    assert.ok(model, "Missing building " + code);
    return model;
  });
  const cast = indexRoutes(world.group);
  const down = new Vector3(0, -1, 0),
    up = new Vector3(0, 1, 0);
  return (
    path: number[][],
    inside: (x: number, z: number, h: number) => boolean | string,
  ) => {
    let y = path[0][2];
    for (let i = 1; i < path.length; i++) {
      const [x0, z0] = path[i - 1],
        [x1, z1] = path[i];
      const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.196);
      const direction = new Vector3(x1 - x0, 0, z1 - z0).normalize();
      for (let j = 0; j <= n; j++) {
        const x = x0 + ((x1 - x0) * j) / n,
          z = z0 + ((z1 - z0) * j) / n;
        y = groundY(x, z, y);
        if (inside && !inside(x, z, y)) continue;
        const p = new Vector3(x, y + 0.242, z);
        const floor = cast(models, new Raycaster(p, down, 0, 0.483));
        assert.ok(floor, "Missing floor at " + [x, y, z]);
        const head = cast(models, new Raycaster(p, up, 0, 1.586));
        assert.ok(
          !head,
          "Headroom at " +
            [x, y, z] +
            " clipped by " +
            head?.object.material.name,
        );
        if (j < n) {
          p.y = y + 1.068;
          const wall = cast(models, new Raycaster(p, direction, 0, 0.196));
          assert.ok(
            !wall,
            "Path at " +
              [x, y, z] +
              " blocked by " +
              wall?.object.material.name,
          );
        }
      }
    }
  };
}
