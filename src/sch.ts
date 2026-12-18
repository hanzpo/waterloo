import type { Build } from "./build.ts";
import { schDoors, schLevels, schWalls } from "./sch-floor.ts";
import { offices } from "./sch-plan.ts";
import { roomPlates } from "./room-plates.ts";
import { schLettering } from "./sch-lettering.ts";
import { outlets } from "./directory.ts";

export function southCampusHall(b: Build) {
  schWalls(b.walls);
  schLettering(b);
  // The map indexes these destinations in directory order. Keep the
  // 1.32 m approach on the customer side of each counter.
  const [, main, upper] = schLevels;
  const [coffee, store, market] = outlets.SCH;
  b.actions.push(
    {
      building: "SCH",
      store: coffee,
      name: "Order at " + coffee.name,
      x: 191.073,
      z: 323.12,
      y: main,
      face: Math.PI,
    },
    {
      building: "SCH",
      store,
      name: "Shop at " + store.name,
      x: 191.547,
      z: 311.941,
      y: main,
      face: Math.PI / 2,
    },
    {
      building: "SCH",
      store: market,
      name: "Order at " + market.name,
      x: 185.864,
      z: 316.175,
      y: upper,
      face: (-3 * Math.PI) / 4,
    },
    {
      building: "SCH",
      name: "Study at SCH",
      x: 177.562,
      z: 331.051,
      y: main,
      room: "SCH 102",
    },
    {
      building: "SCH",
      name: "Study at The Write Spot",
      x: 176.286,
      z: 304.234,
      y: upper,
      room: "SCH 219",
    },
    {
      building: "SCH",
      name: "Study at the Writing Café",
      x: 211.096,
      z: 304.214,
      y: upper,
      room: "SCH 228F",
    },
  );
  const plates = [
    ...schDoors.filter((d) => d.room),
    ...offices.map(([room, x, z, y, angle]) => ({ room, x, z, y, angle })),
  ];
  for (const level of new Set(plates.map((d) => d.y))) {
    const group = plates.filter((d) => d.y === level);
    if (group.length) roomPlates(b, 183, level, 310, group);
  }
}
