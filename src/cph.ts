import type { Build } from "./build.ts";
import { outlets } from "./directory.ts";
import { cphDoors, cphWalls } from "./cph-floor.ts";
import { offices } from "./cph-plan.ts";
import { roomPlates } from "./room-plates.ts";

export function pollock(b: Build) {
  cphWalls(b.walls);
  const plates = [
    ...cphDoors.filter((d) => d.room),
    ...offices.map(([room, x, z, y, angle]) => ({ room, x, z, y, angle })),
  ];
  for (const z of [135, 196]) {
    const group = plates.filter((d) => d.z < 165.203 === (z === 135));
    roomPlates(b, 335, 4.21, z, group);
  }
  const east = Math.PI / 2;
  b.sign(
    360.778,
    1.81,
    212.161,
    4.02,
    0.479,
    east,
    "CARL A. POLLOCK HALL",
    "#201f1e",
  );
  b.sign(
    349.211,
    1.69,
    215.823,
    4.37,
    0.461,
    0,
    "CARL A. POLLOCK HALL",
    "#272523",
  );
  b.sign(
    335.145,
    1.056,
    211.675,
    2.23,
    0.303,
    east,
    "COFFEE & DONUTS",
    "#302e2a",
  );
  b.sign(
    329.248,
    2.134,
    203.475,
    3.621,
    0.817,
    east,
    "P O E T S",
    "#161516",
    "#f9c63a",
  );
  b.sign(
    323.839,
    0.883,
    199.222,
    7.948,
    1.906,
    0,
    "P O E T S",
    "#181717",
    "#ffcb34",
  );
  b.sign(
    315.845,
    2.915,
    202.842,
    3.928,
    1.428,
    -east,
    "P O E T S",
    "#171615",
    "#fcc52d",
  );
  b.sign(
    329.224,
    1.264,
    168.605,
    2.74,
    0.396,
    east,
    "MULTIMEDIA    1346",
    "#262124",
  );
  b.sign(
    333.034,
    11.348,
    170.832,
    2.167,
    0.292,
    east,
    "MANAGEMENT SCIENCES",
    "#676159",
  );
  for (const y of [-1.68, 2.03, 5.74]) {
    b.sign(316.617, y + 2.691, 145.169, 1.748, 0.259, east, "ENGINEERING   2");
    b.sign(316.272, y + 2.691, 145.169, 1.748, 0.259, -east, "POLLOCK HALL");
  }
  b.sign(342.764, 8.493, 234.034, 1.71, 0.218, Math.PI, "DOUGLAS WRIGHT");
  // The bridge is at the turn of the stairs between 02 and 03.
  b.sign(
    345.395,
    4.843,
    232.514,
    1.864,
    0.247,
    -east,
    "↑  NRB  •  University Ave.",
  );
  b.sign(
    345.395,
    8.553,
    232.514,
    1.864,
    0.247,
    -east,
    "↓  NRB  •  University Ave.",
  );
  b.sign(351.895, 5.262, 230.706, 1.69, 0.239, 0, "←  CPH  •  DWE");
  const [store] = outlets.CPH;
  b.actions.push(
    {
      building: "CPH",
      x: 332.171,
      z: 212.979,
      y: -1.68,
      face: -2.18,
      store,
      room: "CPH 1338",
      name: "Order at " + store.name,
    },
    {
      building: "CPH",
      x: 324.64,
      z: 203.46,
      y: -0.925,
      name: "Visit POETS",
      room: "CPH 1337",
    },
  );
}
