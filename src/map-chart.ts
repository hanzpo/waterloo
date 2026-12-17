import type { NorthLine } from "./ion-north-route.ts";
import type { Campus } from "./types.ts";
import { width } from "./grounds.ts";
import { hospital } from "./hospital-platform.ts";
import { allen } from "./ion-allen-route.ts";
import { conestoga, northfield, research } from "./ion-north-route.ts";
import { parkLength, parkPoint } from "./ion-park.ts";
import { square, willis } from "./ion-uptown.ts";
import { length as islandLength, point } from "./island.ts";
import { lotB } from "./lot-b.ts";
import { mobileGraphics } from "./render-budget.ts";
import { parkChart } from "./waterloo-park.ts";

type Tracks = Parameters<typeof parkChart>[1];
type Rail = Tracks[number];
const extent = 1800,
  rail = "#75c6df";

function platformPath(tracks: Tracks) {
  const path = new Path2D();
  const add = (...points: [number, number][]) => {
    path.moveTo(...points[0]);
    path.lineTo(...points[1]);
  };
  const along = (
    ...sites: { point(s: number): [number, number]; length: number }[]
  ) => {
    for (const site of sites) add(site.point(0), site.point(site.length));
  };
  along(willis, square);
  if (tracks[0]?.conestoga == null) return path;
  along(research, northfield, allen, hospital);
  for (const side of [-1, 1]) {
    const r = side * (conestoga.edge + conestoga.width / 2);
    add(conestoga.point(0, r), conestoga.point(conestoga.length, r));
  }
  return path;
}

// The points of a track from "from" to "to", and the end itself.
function* sampled(track: Rail, from: number, to: number, step: number) {
  for (let s = from; s < to; s += step) yield track.sample(s);
  yield track.sample(to);
}
function addRail(path: Path2D, points: Iterable<{ x: number; z: number }>) {
  let first = true;
  for (const { x, z } of points) {
    if (first) path.moveTo(x, z);
    else path.lineTo(x, z);
    first = false;
  }
}

// The fixed part of the map. The campus and the park are pictures. The
// street tracks share the running lines with the trains and go beyond both
// pictures, so they stay as paths in map coordinates.
export function mapChart(data: Campus, tracks: Tracks) {
  const picture = document.createElement("canvas"),
    side = mobileGraphics ? 1152 : 2400;
  picture.width = picture.height = side;
  const g = picture.getContext("2d")!;
  g.translate(side / 2, side / 2);
  g.scale(side / extent, side / extent);
  function trace(points: number[][]) {
    g.beginPath();
    for (const [x, z] of points) g.lineTo(x, z);
  }
  function area(points: number[][], colour: string) {
    trace(points);
    g.fillStyle = colour;
    g.fill();
  }
  function line(points: number[][], colour: string, width: number) {
    trace(points);
    g.lineWidth = width;
    g.strokeStyle = colour;
    g.stroke();
  }
  for (const p of data.water) area(p, "#366778");
  for (const [kind, p] of data.paths)
    line(p, width(kind) > 4 ? "#65716d" : "#3f4d49", width(kind) * 0.81);
  area(lotB, "#53605d");
  const streetRails = new Path2D(),
    northRails = new Path2D(),
    platforms = platformPath(tracks);
  if (tracks[0]?.conestoga != null)
    for (const track of [tracks[0], (tracks[1] as NorthLine).west])
      addRail(northRails, sampled(track, track.start!, 0, 5));
  for (const track of tracks) {
    const path: number[][] = [];
    for (let s = 0; s < track.junction!; s += 5) {
      const { x, z } = track.sample(s);
      path.push([x, z]);
    }
    line(path, rail, 2);
    addRail(streetRails, sampled(track, track.junction!, track.length, 3));
  }
  line([point(0), point(islandLength)], "#f8d671", 4.45);
  line([parkPoint(0), parkPoint(parkLength)], "#f8d671", 4.45);
  for (const [id, , , , p] of data.buildings)
    area(p, id ? "#808884" : "#515d5c");
  const drawPark = parkChart(mobileGraphics, tracks);

  return (g: CanvasRenderingContext2D, withNorth: boolean) => {
    g.drawImage(picture, -extent / 2, -extent / 2, extent, extent);
    drawPark(g);
    g.strokeStyle = rail;
    g.lineWidth = 2;
    g.stroke(streetRails);
    if (withNorth) g.stroke(northRails);
    g.strokeStyle = "#f8d671";
    g.lineWidth = 4.1;
    g.stroke(platforms);
  };
}

// Points at the way the player looks. "size" is the length of the tip, the
// width and depth of the wings and the depth of the notch.
export function playerArrow(
  g: CanvasRenderingContext2D,
  [tip, wing, notch]: number[],
  { ink, width, fill }: { ink: string; width: number; fill: string },
) {
  g.beginPath();
  g.moveTo(0, tip);
  g.lineTo(wing, -wing);
  g.lineTo(0, -notch);
  g.lineTo(-wing, -wing);
  g.closePath();
  g.lineWidth = width;
  g.strokeStyle = ink;
  g.stroke();
  g.fillStyle = fill;
  g.fill();
}
