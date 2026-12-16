import type { Building } from "./types.ts";
import { byId } from "./places.ts";
import { footwayGraph } from "./footway-routes.ts";
import { location, length as islandLength } from "./island.ts";
import { platformEnds } from "./ion-riders.ts";

const doorIds = [
  "DC",
  "MC",
  "C2",
  "M3",
  "SLC",
  "PAC",
  "QNC",
  "LIB",
  "B2",
  "STC",
  "ESC",
  "EIT",
  "E5",
  "E6",
  "FED",
  "AHS",
  "BMH",
  "SCH",
  "ML",
  "EV3",
  "B1",
  "CPH",
  "HH",
  "V1",
];

// The doors that people walk between, and the footways that join them to each
// other and to the train platform.
export function commuterRoutes(
  paths: [string, number[][]][],
  buildings: Building[],
) {
  const island = (x: number, z: number) => {
    const [s, r] = location(x, z);
    return s > -1 && s < islandLength + 1 && Math.abs(r) < 2.6;
  };
  const graph = footwayGraph(paths, buildings, island);
  const doors = doorIds
    .map((id) => byId[id])
    .filter(Boolean)
    .map((place) => {
      const sx = Math.sin(place.angle),
        sz = Math.cos(place.angle);
      const reach = place.id === "LIB" ? 7.05 : 4.6;
      const landing = [place.x + sx * reach, place.z + sz * reach];
      return {
        id: place.id,
        front: { x: place.x, z: place.z },
        sill: [place.x + sx * 0.5, place.z + sz * 0.5],
        landing,
        node: graph.nearest(landing[0], landing[1]),
      };
    });
  const ends = platformEnds.map((end) => ({
    ...end,
    node: graph.nearest(...end.point),
  }));
  const trees = new Map<
    number,
    { source: number; dist: Float64Array; prev: Int32Array }
  >();
  const treeOf = (node: number) => {
    if (!trees.has(node)) trees.set(node, graph.tree(node));
    return trees.get(node);
  };
  const routes = new Map<string, number[][] | null>();
  type Entrance = (typeof doors)[number];
  function between(a: Entrance, b: Entrance) {
    const key = a.id + ">" + b.id;
    if (!routes.has(key)) {
      const way = graph.toRoot(treeOf(b.node)!, a.node);
      routes.set(key, way && [a.sill, a.landing, ...way, b.landing, b.sill]);
    }
    return routes.get(key);
  }

  return { graph, doors, ends, treeOf, between };
}

export type CommuterRoutes = ReturnType<typeof commuterRoutes>;
