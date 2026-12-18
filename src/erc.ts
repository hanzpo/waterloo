import type { Campus } from "./types.ts";
import type { Build } from "./build.ts";
import { ercWalks } from "./erc-walk.ts";
import { textures } from "./build.ts";
import { ercWalls, ercDoors, ercLevels } from "./erc-floor.ts";
import { roomPlates } from "./room-plates.ts";

export function energyResearch(b: Build, data: Campus) {
  // Single broad crown immediately beside the west path in the lidar.
  data.trees.push([76.19, -273.74, 0, 11.4 / 17.872, 1.61]);
  b.contact(76.19, -273.74, 5.48, 5.78);
  ercWalls(b.walls);
  ercWalks(b, textures);
  for (const y of ercLevels) {
    const plates = ercDoors.filter((d) => d.room && d.y === y);
    roomPlates(b, 102, y, -276, plates, 0.551, 0.181);
  }
  ercDirectory(b);
}

// A single building directory is readable from the main south lobby.
function ercDirectory(b: Build) {
  b.panel(
    88.122,
    1.685,
    -268.157,
    1.764,
    0.883,
    Math.PI / 2,
    (g, w, h) => {
      g.fillStyle = "#222625";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#f7c434";
      g.fillRect(0, 0, w * 0.023, h);
      g.font = "bold " + h * 0.137 + "px Arial";
      g.fillText("ERC", w * 0.063, h * 0.214);
      g.fillStyle = "#fcfaf3";
      g.font = "bold " + h * 0.096 + "px Arial";
      g.fillText("Energy Research Centre", w * 0.259, h * 0.209, w * 0.695);
      const lines = [
        "Photovoltaics   /   Lot L exit",
        "Research offices",
        "Solar thermal and fuel cell labs",
      ];
      g.font = h * 0.09 + "px Arial";
      lines.forEach((line, i) => {
        const y = h * (0.45 + i * 0.214);
        g.fillStyle = "#565956";
        g.fillRect(w * 0.063, y - h * 0.137, w * 0.885, 1);
        g.fillStyle = "#f7c434";
        g.fillText(String(i + 1), w * 0.077, y);
        g.fillStyle = "#fcfaf3";
        g.fillText(line, w * 0.171, y, w * 0.772);
      });
    },
    512,
  );
  // Lab names fit beside the narrow sidelights. Room numbers are batched
  // above the actual door openings on both faces of each partition.
  const height = ercLevels[2] + 1.637;
  for (const [x, z, angle, title] of [
    [98.228, -284.619, 0, "Solar Thermal Research Lab"],
    [95.408, -282.201, Math.PI, "Fuel Cell and Green Energy Lab"],
    [88.182, -272.105, Math.PI / 2, "Surface Optics Lab"],
  ] satisfies [number, number, number, string][])
    b.sign(x, height, z, 1.46, 0.251, angle, title, "#293435", "#f5f1df");
}

// Solid steel leaves at the three service openings. The tall loading
// shutter beside 1011 is fixed into the exported shell.
export function ercServiceLeaf(leaf: Build, width: number, side: number) {
  const x = -side * width * 0.5;
  const latch = -side * (width - 0.128);
  leaf.box(x, 1.223, 0, width - 0.008, 2.422, 0.078, 0xa3a6a7);
  for (const f of [-1, 1]) {
    leaf.box(x, 0.134, f * 0.046, width - 0.048, 0.193, 0.015, 0x84898a);
    leaf.box(latch, 1.077, f * 0.064, 0.089, 0.269, 0.054, 0x555a5b);
    leaf.box(
      latch + side * 0.043,
      1.112,
      f * 0.106,
      0.181,
      0.035,
      0.037,
      0xc1c3bd,
    );
  }
}
