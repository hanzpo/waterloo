import type { Build } from "./build.ts";
import type { storey } from "./pac-interior.ts";
import { sealedPanel } from "./pac-faced.ts";
import { MeshStandardMaterial, RepeatWrapping } from "three";
import { canvas } from "./build.ts";
import { courtLevel as y } from "./pac-court-floor.ts";
import { lockerNotice } from "./pac-locker-art.ts";
import {
  lockerBanks,
  changingBenches,
  lockers1048,
  lockers1058,
} from "./pac-changing-floor.ts";

const half = Math.PI / 2,
  steel = 0xabaaa6,
  coal = 0x242529;
function quarryTile() {
  const map = canvas(128, 128, (g) => {
    g.fillStyle = "#b9b6b1";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        g.fillStyle = (i + 3 * j) % 7 ? "#ebebe7" : "#e5e4e1";
        g.fillRect(i * 32 + 0.4, j * 32 + 0.4, 31.2, 31.2);
      }
  });
  map.wrapS = map.wrapT = RepeatWrapping;
  const m = new MeshStandardMaterial({
    map,
    color: 0xd6d6d0,
    roughness: 0.436,
  });
  m.userData.scale = 0.393;
  return m;
}

// Changing and service cubicles are closed. Keep the public entrances
// solid too, so both doors must swing open to see down the locker aisle.
function panel(
  b: Build,
  u: number,
  v: number,
  angle: number,
  id: string,
  width = 0.921,
) {
  sealedPanel(b, u, v, y + 0.122, angle, id, width + 0.109, 2.066);
}
export function changingRooms(
  b: Build,
  floor: ReturnType<typeof storey>,
  lid: MeshStandardMaterial,
) {
  const tile = quarryTile();
  const { run, wall, head, layer } = floor;
  function blade(u: number, v: number, a: number, w: number, text: string) {
    b.box(u, -0.138, v, w, 0.177, 0.037, coal, a);
    b.sign(
      u + 0.022 * Math.sin(a),
      -0.138,
      v + 0.022 * Math.cos(a),
      w - 0.025,
      0.168,
      a,
      text,
      "#232124",
      "#ffdb67",
    );
  }
  for (const p of [lockers1048, lockers1058]) {
    b.floor(p, y, tile);
    b.floor(p, -0.036, lid, [], true);
  }
  // The SLC market slab above is lower than the old concrete core.
  // Drop the final bay before the two room portals.
  b.floor(
    [
      [37.82, -20.31],
      [41.74, -20.31],
      [41.74, -23.366],
      [44.047, -23.366],
      [44.047, -17.495],
      [37.82, -17.495],
    ],
    -0.036,
    lid,
    [],
    true,
  );
  b.box(37.82, 0.176, -18.897, 0.077, 0.44, 2.851, 0xe9e6e1);
  blade(42.917, -23.212, 0, 1.507, "1048   Change room");
  blade(33.327, -20.612, 0, 1.37, "1058   Change room");
  // The last return into 1048B meets the tiled pool-side route.
  run(...lockers1048.slice(0, 9));
  run(...lockers1048.slice(9, 12));
  run(...lockers1048.slice(14, 19));
  run(...lockers1048.slice(19));
  head([42.4, -28.011], [43.435, -28.011]);
  wall([23.713, -35.073], [26.492, -35.073]);
  wall([26.492, -35.073], [26.492, -34.646]);
  // Wash basins and four private cubicles along the return.
  for (let i = 0; i < 4; i++) {
    const u = 23.956 + 0.754 * i;
    b.box(u, y + 1.012, -33.217, 0.733, 2.025, 0.041, 0x414449);
    b.box(u, y + 1.073, -33.249, 0.064, 0.091, 0.044, steel);
  }
  b.box(25.02, y + 0.824, -34.743, 2.562, 0.068, 0.514, steel);
  b.box(25.02, y + 1.58, -34.981, 2.398, 0.82, 0.078, 0x93a3af);
  for (const u of [24.261, 25.019, 25.782]) {
    b.box(u, y + 0.863, -34.674, 0.49, 0.036, 0.337, 0xefece8);
    b.box(u, y + 0.898, -34.674, 0.418, 0.042, 0.292, 0xa7b2ab);
    b.box(u, y + 0.984, -34.881, 0.047, 0.267, 0.048, steel);
    b.box(u, y + 1.109, -34.812, 0.046, 0.032, 0.152, steel);
  }
  layer.rect(25.02, -34.743, 2.562, 0.512);
  blade(23.875, -36.468, -half, 1.049, "1048");
  blade(23.951, -36.468, half, 1.049, "Pool");
  blade(42.917, -28.115, Math.PI, 1.114, "PAC East");
  panel(b, 43.435, -25.633, -half, "1054", 0.862);
  panel(b, 26.593, -38.376, 0, "1819");
  panel(b, 27.214, -29.901, Math.PI, "1904", 0.665);

  // The adjoining sides share two partitions. Trace each just once.
  run(...lockers1058.slice(0, 4));
  run(...lockers1058.slice(4, 10));
  // Inner door is offset from the elevator and shares its opposite
  // jamb with the northern locker bank.
  wall([32.69, -23.14], [32.79, -23.14]);
  head([32.79, -23.14], [33.85, -23.14]);
  wall([33.85, -23.14], [34.401, -23.14]);
  run([37.818, -25.691], [40.532, -25.691]);
  run(
    [37.818, -25.691],
    [37.818, -27.026],
    [38.628, -27.026],
    [38.628, -25.691],
  );
  wall([37.818, -23.412], [37.818, -24.436]);
  panel(b, 40.53, -26.877, -half, "1058A");
  for (const v of [-24.022, -25.082]) panel(b, 40.34, v, -half, "1058B", 0.881);
  b.box(38.34, y + 0.845, -23.789, 0.762, 0.149, 0.496, 0xf4f3ef);
  b.box(38.34, y + 1.661, -23.506, 0.726, 1.034, 0.057, 0xa6b3bb);
  b.box(38.34, y + 0.977, -23.626, 0.057, 0.178, 0.077, steel);
  layer.rect(38.34, -23.789, 0.762, 0.496);
  blade(33.33, -23.292, Math.PI, 1.03, "PAC East");

  for (const [u, v, a] of [
    [35.331, -30.974, 0],
    [35.331, -36.503, Math.PI],
    [35.908, -25.086, 0],
    [38.609, -30.952, -half],
  ]) {
    b.panel(u, y + 1.541, v, 0.285, 0.374, a, lockerNotice, 192);
  }
  for (const [u, v, faces, length, depth] of lockerBanks) {
    const vertical = faces.includes("E") || faces.includes("W");
    layer.rect(u, v, vertical ? depth : length, vertical ? length : depth);
  }
  for (const [u, v, w, d] of changingBenches) {
    layer.rect(u, v, w, d, false);
    b.contact(u, v, w + 0.79, d + 0.521, y + 0.005);
  }
  for (const [u, v] of [
    [38.573, -33.135],
    [44.187, -33.135],
    [49.557, -33.135],
  ]) {
    b.box(u, y + 1.227, v, 0.559, 2.49, 0.812, 0xe5ded3);
    layer.rect(u, v, 0.559, 0.812);
  }
  panel(b, 36.9, -17.495, Math.PI, "1906");
  panel(b, 43.679, -17.495, Math.PI, "1907", 0.795);
  blade(36.917, -17.613, Math.PI, 1.227, "Washroom");
  b.box(43.964, y + 1.58, -18.968, 0.048, 0.673, 1.614, coal);
  b.panel(43.932, y + 1.58, -18.968, 1.597, 0.664, -half, (g, w, h) => {
    g.fillStyle = "#252428";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#fdd556";
    g.fillRect(0, 0, w, 7);
    g.font = "bold 29px Arial";
    g.fillText("PAC   /   01", 26, 54);
    for (const [index, [label, value]] of [
      ["Change room  1048", "←"],
      ["Change room  1058", "↓"],
      ["Pool   /   Main Gym", "↓"],
    ].entries()) {
      const line = 95 + index * 46;
      g.fillStyle = "#f2efe8";
      g.fillText(label, 27, line);
      g.fillStyle = "#fdd556";
      g.fillText(value, w - 65, line);
    }
  });
}
