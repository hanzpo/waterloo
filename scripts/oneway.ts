import { readFileSync, writeFileSync } from "node:fs";

// One-way streets for the drivers of the game, in travel order. Download the
// ways with Overpass to .refs/oneway/ways.json first (see AGENTS.md).
type Way = {
  tags: Record<string, string>;
  geometry: { lat: number; lon: number }[];
};

function project(lon: number, lat: number) {
  const x = (lon + 80.544) * 80930,
    z = (43.471 - lat) * 111120;
  return [0.894427 * x - 0.447214 * z, 0.447214 * x + 0.894427 * z];
}

const { elements } = JSON.parse(
  readFileSync(".refs/oneway/ways.json", "utf8"),
) as { elements: Way[] };
const lines = elements.map(({ tags, geometry }) => {
  const points = geometry.map(({ lon, lat }) => project(lon, lat));
  if (tags.oneway === "-1") points.reverse();
  return points.flatMap(([x, z]) => [
    Math.round(x * 10) / 10,
    Math.round(z * 10) / 10,
  ]);
});
writeFileSync("public/city/oneway.json", JSON.stringify(lines));
console.log(lines.length, "one-way ways");
