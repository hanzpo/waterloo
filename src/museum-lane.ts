import { own } from "./rho-own.ts";
import type { MeshStandardMaterial } from "three";
import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import {
  laneStations,
  museumLaneGrade,
  loadingGrade,
  dockEnd,
} from "./museum-lane-grade.ts";

// One surface between the loading docks. The drive bends west as it
// passes the high wall at Physics, then opens out towards the E3 shop.
const paving = new WeakMap<MeshStandardMaterial, MeshStandardMaterial>();
export function serviceAsphalt() {
  const known = paving.get(t.road);
  if (known) return known;
  const drive = t.road.clone();
  drive.name = "EIT service asphalt";
  drive.onBeforeCompile = own("serviceAsphalt");
  paving.set(t.road, drive);
  return drive;
}

// A foot track runs across the wedge of grass from the bicycle hoops
// outside the museum. Keep the wear on the grass surface itself.
function verge() {
  const grass = t.grass.clone();
  grass.onBeforeCompile = own("verge");
  return grass;
}

export function museumLane(b: Build, interlock: MeshStandardMaterial) {
  const drive = serviceAsphalt(),
    track = verge();
  const curb = t.pebbled.clone();
  curb.name = "EIT curb";
  curb.color.setRGB(1.727, 1.672, 1.613);
  const cast = t.path;
  // Each station has a short verge split at the toe and the back of
  // each curb. Merge the four strips where the drive branches east.
  function strip(a: number[][], c: number[][], m: MeshStandardMaterial) {
    const q = [a[0], a[1], c[1], c[0]];
    b.face(
      q,
      m,
      q.map(([x, , z]) => [x, z]),
      [0, 2, 1, 0, 3, 2],
    );
  }
  const at = (
    { z, row }: { z: number; row: number[][] },
    j: number,
  ): [number, number, number] => [row[j][0], row[j][1] + 0.013, z];
  for (let i = 1; i < laneStations.length; i++) {
    const a = laneStations[i - 1],
      c = laneStations[i];
    const z = (a.z + c.z) / 2;
    const bay = z >= 19.637 && z < 24.47;
    for (let j = 0; j < 8; j++) {
      let m: MeshStandardMaterial;
      if (j < 2) m = z < 16.148 ? track : z < 48.568 ? interlock : drive;
      else if (j === 2) m = z < 59.612 ? curb : drive;
      else if (j <= 4 || bay || z > 60.07) m = drive;
      else if (j === 5) m = curb;
      else if (j === 6 && z >= 24.47) m = cast;
      else if (j === 6 && z > 19.128) m = curb;
      else m = t.grass;
      strip([at(a, j), at(a, j + 1)], [at(c, j), at(c, j + 1)], m);
    }
  }
  // Match the two short paved stubs to the first continuous run on each
  // side of the yard. Neither strip extends underneath the drive itself.
  const edge = (x: number, z: number): [number, number, number] => [
    x,
    0.012,
    z,
  ];
  strip(
    [edge(215.245, 19.637), edge(241.83, 19.637)],
    [edge(215.245, 24.47), edge(241.83, 24.47)],
    drive,
  );
  strip(
    [edge(193.751, 71.117), edge(215.245, 71.117)],
    [edge(195.797, 77.848), edge(200.792, 78.072)],
    drive,
  );
  // The upper apron behind the east retaining wall descends from
  // the bottom of the dock steps to the asphalt at the yellow post.
  for (const [l, r] of [
    [191.131, 194.356],
    [194.356, 197.971],
  ]) {
    const ends = (z: number) =>
      [l, r].map((x) => [x, loadingGrade(x, Math.max(48.476, z))! + 0.013, z]);
    strip(ends(46.046), ends(48.476), cast);
    strip(ends(48.476), ends(dockEnd), drive);
  }
  // Worn transverse bar at the north end. The paint follows the crown.
  const stop = t.painted.clone();
  stop.color.set(0xbcb9ae);
  stop.roughness = 0.754;
  stop.metalness = 0;
  const paint = (x: number, z: number): [number, number, number] => [
    x,
    museumLaneGrade(x, z)! + 0.021,
    z,
  ];
  for (const [a, c] of [
    [200.12, 201.478],
    [201.478, 203.108],
  ])
    strip(
      [paint(a, -9.531), paint(c, -9.531)],
      [paint(a, -9.303), paint(c, -9.303)],
      stop,
    );
}
