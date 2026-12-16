import type { Build } from "./build.ts";
import * as T from "three";
import { canvas, PI, textures as t } from "./build.ts";
import { pane } from "./door-joinery.ts";
import { partition, desk } from "./student-room.ts";
import { monitor, groupTable } from "./library-stacks.ts";
import { studyRooms } from "./library-floor.ts";

// At 01:31 in the Libraries film the 3d and 3e tags sit above the
// reservation notice on a timber panel. Use a single row for the set.
function plates() {
  const n = studyRooms.length;
  const map = canvas(96 * n, 96, (g, w, h) => {
    g.fillStyle = "#55436b";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#f6f1e6";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold 55px Arial";
    for (const [i, [name]] of studyRooms.entries())
      g.fillText(name.toLowerCase(), 96 * i + 48, 51, 85);
  });
  return new T.MeshStandardMaterial({ map, roughness: 0.52 });
}

function front(
  b: Build,
  [name, x, n, s, at]: [string | number, number, number, number, number],
  h: number,
  i: number,
  label: T.MeshStandardMaterial,
) {
  const dark = 0x443f3b,
    base = 0xeee9df,
    frame = 0x676058;
  const start = at - 0.4935,
    end = at + 0.4935,
    jamb = start - 0.352,
    edge = n + 0.077,
    width = jamb - edge,
    center = (jamb + edge) / 2;
  // One corridor light below the transom in each small room. A narrow
  // horizontal rib runs across the painted dado under the bronze glazing.
  b.walls.add([x, n], [x, start], 0.064);
  b.walls.add([x, end], [x, s], 0.064);
  b.box(x, 0.406, center, 0.103, 0.812, width, base);
  b.box(x, 0.054, center, 0.122, 0.108, width, dark);
  b.box(x, 0.851, center, 0.109, 0.078, width, frame);
  b.box(x, 0.913, center, 0.127, 0.046, width, dark);
  pane(b, x, 1.733, center, width, 1.598, t.insideGlass, 0xffffff, PI / 2);
  for (const z of [edge + 0.017, jamb - 0.017])
    b.box(x, 1.725, z, 0.098, 1.67, 0.034, dark);
  if (width > 1.58) b.box(x, 1.725, center, 0.099, 1.665, 0.041, dark);
  b.box(x, 2.156, center, 0.11, 0.048, width, dark);
  b.box(x, 2.537, center, 0.121, 0.051, width, dark);
  b.box(x, (2.562 + h) / 2, center, 0.105, h - 2.562, width, base);
  b.box(x, h / 2, (jamb + start) / 2, 0.114, h, 0.352, 0x9a7969);
  b.box(x, h / 2, (end + s) / 2, 0.118, h, s - end, base);
  b.box(x, (2.18 + h) / 2, at, 0.118, h - 2.18, 0.987, base);
  b.box(x, 2.209, at, 0.125, 0.058, 0.979, dark);
  const plaque = start - 0.178;
  b.box(x + 0.064, 1.587, plaque, 0.022, 0.247, 0.249, 0x342b3c);
  b.face(
    [
      [x + 0.078, 1.47, plaque + 0.117],
      [x + 0.078, 1.47, plaque - 0.117],
      [x + 0.078, 1.704, plaque - 0.117],
      [x + 0.078, 1.704, plaque + 0.117],
    ],
    label,
    [
      [i / 6, 0],
      [(i + 1) / 6, 0],
      [(i + 1) / 6, 1],
      [i / 6, 1],
    ],
  );
  b.box(x + 0.062, 1.319, plaque, 0.008, 0.213, 0.159, 0xe4e0d3);
  b.box(x + 0.069, 1.394, plaque, 0.008, 0.012, 0.128, 0x413b33);
  b.box(x + 0.069, 1.29, plaque - 0.032, 0.008, 0.129, 0.029, 0x423c35);
  if (name === "3A") {
    // 317C is the room by the magnifier, separate from the four-seat row.
    desk(b, 39.855, 167.357, 2.136, PI / 2, 3, 0xd0b496);
    b.box(39.883, 1.46, s - 0.115, 1.313, 0.767, 0.088, 0x2b2a2e);
    b.box(39.883, 1.466, s - 0.161, 1.256, 0.709, 0.012, 0x222636);
    b.box(39.883, 1.087, s - 0.17, 0.069, 0.008, 0.006, 0x6d91b4);
    return;
  }
  desk(b, 39.408, (n + s) / 2, 1.728, 0, 2, 0xe2d9be);
  b.box(39.842, 1.54, n + 0.101, 1.817, 0.899, 0.056, 0xa69f91);
  b.box(39.842, 1.54, n + 0.137, 1.766, 0.841, 0.019, 0xf4f1e9);
  b.box(39.841, 1.103, n + 0.153, 1.733, 0.026, 0.094, 0x686560);
  b.box(40.337, 1.128, n + 0.172, 0.132, 0.023, 0.023, 0x583b49);
}
export function westernStudies(b: Build, h: number) {
  const label = plates();
  for (const [i, room] of studyRooms.entries()) {
    const [, x, , s] = room;
    front(b, room, h, i, label);
    partition(b, [37.99, s], [x + 0.064, s], h);
  }
  // The open study tables flank a full-width divider. There is no
  // corridor partition across the final table before room 3B.
  partition(b, [37.99, 177.576], [42.414, 177.576], h);
  partition(b, [37.99, 180.626], [42.224, 180.626], h);
  for (const z of [171.29, 173.974, 176.181, 179.098])
    groupTable(b, 39.629, z, 0);
  // The ports and camera stand identify the video magnifier beside 3A.
  b.box(42.656, 0.769, 166.91, 0.779, 0.057, 0.977, 0xdbd4c7);
  b.box(42.59, 0.377, 166.91, 0.581, 0.751, 0.197, 0x74736d);
  b.box(42.59, 0.044, 166.91, 0.61, 0.069, 0.86, 0x635e58);
  monitor(b, 42.506, 166.916, PI / 2, 0.8);
  b.box(42.838, 0.836, 166.886, 0.331, 0.028, 0.469, 0xe4e1d8);
  b.box(42.625, 0.983, 166.886, 0.122, 0.064, 0.18, 0x2a2925);
  b.walls.rect(42.656, 166.91, 0.872, 1.06, false);
}
