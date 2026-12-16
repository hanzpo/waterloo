import type { McSeat } from "./mc-room.ts";
import type { Build } from "./build.ts";
import type { secondLabs } from "./mc-lab-floor.ts";
import { MeshBasicMaterial, PlaneGeometry } from "three";
import { canvas, PI } from "./build.ts";
import { chair, computer } from "./mc-workstation.ts";
import { officeFronts } from "./mc-office-fronts.ts";

const dark = 0x27282a,
  graphite = 0x454648,
  aluminium = 0x999a99;
let lockScreen: MeshBasicMaterial;
const lcd = new PlaneGeometry(0.497, 0.293);
function displays() {
  if (lockScreen) return lockScreen;
  const map = canvas(384, 216, (g) => {
    const fade = g.createLinearGradient(0, 0, 287, 216);
    fade.addColorStop(0, "#072f62");
    fade.addColorStop(0.61, "#176db2");
    fade.addColorStop(1, "#50a3d5");
    g.fillStyle = fade;
    g.fillRect(0, 0, 384, 216);
    for (const [x, y, colour] of [
      [-16, 179, "#205caf"],
      [10, 198, "#1460a5"],
      [47, 217, "#0c437e"],
      [93, 233, "#073c7b"],
    ] as [number, number, string][]) {
      g.fillStyle = colour;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + 88, y - 96, 336, y - 39, 405, y - 221);
      g.lineTo(405, 236);
      g.lineTo(-20, 236);
      g.fill();
    }
  });
  lockScreen = new MeshBasicMaterial({ map });
  return lockScreen;
}

export function deskPlace(b: Build, r: (typeof secondLabs)[number], s: McSeat) {
  const a = s.side! > 0 ? 0 : PI;
  if (r.computer === "dock" || r.computer === "tutorial") {
    chair(b, s.u!, s.v!, a, 0x34383a);
    if (r.computer === "dock") {
      b.box(s.u!, 0.768, s.desk! - s.side! * 0.177, 0.251, 0.046, 0.109, dark);
      b.box(
        s.u!,
        0.771,
        s.desk! - s.side! * 0.12,
        0.204,
        0.022,
        0.009,
        aluminium,
      );
      b.box(
        s.u!,
        0.771,
        s.desk! - s.side! * 0.114,
        0.151,
        0.014,
        0.006,
        0x1a1a1b,
      );
    }
    return;
  }
  const finance = r.computer === "finance",
    dual = finance && s.desk! > 7;
  computer(
    b,
    s,
    r.computer === "iMac",
    dual,
    (finance ? 0x262627 : undefined)!,
  );
  if (!finance) return;
  // The desktops hang beneath the tops on the rail. The photograph
  // shows two narrower monitors per place against the charcoal wall.
  const x = s.u! - s.side! * (dual ? 0.438 : 0.322);
  b.box(x, 0.449, s.desk!, 0.123, 0.381, 0.333, 0x242326);
  b.box(x, 0.252, s.desk!, 0.149, 0.023, 0.356, graphite);
  b.box(x, 0.487, s.desk! + 0.171 * s.side!, 0.086, 0.229, 0.012, 0x1b1c1c);
  if (!dual) return;
  for (const dx of [-0.28, 0.28]) {
    b.shape(
      lcd,
      s.u! + dx,
      1.056,
      s.desk! - s.side! * 0.089,
      1,
      1,
      1,
      0xffffff,
      a,
      -0.057,
      0,
      displays(),
    );
  }
  b.box(s.u! + 0.156, 0.752, s.desk! - 0.182, 0.033, 0.016, 0.102, 0xa86329);
}

function whiteboard(b: Build, x: number, z: number, w: number) {
  b.box(x, 1.524, z, w, 1.291, 0.053, aluminium);
  b.box(x, 1.524, z + 0.031, w - 0.063, 1.221, 0.017, 0xf6f5f2);
  b.box(x, 0.862, z + 0.065, w, 0.029, 0.115, 0x909393);
  b.box(x + 0.373, 0.889, z + 0.077, 0.122, 0.021, 0.028, 0x47494a);
}
function printer(b: Build, x: number, z: number) {
  b.box(x, 0.394, z, 0.663, 0.783, 0.608, 0xe1e0db);
  b.box(x, 0.871, z - 0.142, 0.656, 0.217, 0.327, 0x505254);
  b.box(x, 0.977, z, 0.668, 0.094, 0.621, 0xe9e7e1);
  b.box(x + 0.023, 1.072, z - 0.071, 0.472, 0.097, 0.458, 0x464a4c);
  b.box(x - 0.149, 1.005, z + 0.36, 0.309, 0.09, 0.159, dark, 0, 0.183);
  b.box(x - 0.149, 1.044, z + 0.375, 0.252, 0.037, 0.121, 0x487292, 0, 0.183);
  for (const y of [0.186, 0.363, 0.539, 0.706]) {
    b.box(x, y, z + 0.307, 0.618, 0.008, 0.011, 0x747471);
    b.box(x, y - 0.045, z + 0.315, 0.218, 0.032, 0.016, 0x858480);
  }
  b.walls.rect(x, z, 0.663, 0.616, false);
}
function workstationWall(b: Build, signs: string[][]) {
  b.box(0, 1.52, 0.054, 7.063, 3.026, 0.094, 0x383a3d);
  b.sign(
    0,
    1.975,
    0.111,
    3.178,
    0.274,
    0,
    "Math & Business",
    "#383a3d",
    "#efece5",
  );
  b.sign(0, 1.58, 0.111, 3.178, 0.385, 0, "Finance Lab", "#383a3d", "#efece5");
  const left = [-4.405, -3.501, -2.598, -1.695],
    right = [1.712, 2.615, 3.517, 4.416];
  // One sheet for the eight prints keeps the whole bank visible on entry.
  const map = canvas(512, 344, (g) => {
    const w = 128,
      h = 172;
    for (const [i, heading] of signs.entries()) {
      g.save();
      g.translate((i % 4) * w, Math.floor(i / 4) * h);
      g.fillStyle = ["#151c22", "#1a2126", "#172338", "#131711"][i % 4];
      g.fillRect(0, 0, w, h);
      g.font = "bold " + h * 0.077 + "px Arial";
      g.fillStyle = "#f2f2f2";
      for (const [j, line] of heading.entries())
        g.fillText(line, w * 0.061, h * (0.142 + j * 0.086), w * 0.868);
      g.strokeStyle = "#a7aca1";
      g.lineWidth = w * 0.003;
      for (let j = 0; j < 13; j++) {
        const x = w * (0.023 + j * 0.078),
          z = h * (0.887 - 0.12 * Math.cos(j * 0.953 + i * 0.56));
        g.beginPath();
        g.moveTo(x, h);
        g.lineTo(x, z);
        g.stroke();
        g.fillStyle = j % 3 === 0 ? "#e89c42" : "#457c8c";
        g.fillRect(x - w * 0.019, z - h * 0.036, w * 0.042, h * 0.11);
      }

      g.restore();
    }
  });
  const print = new MeshBasicMaterial({ map });
  for (const [i, u] of [...left, ...right].entries()) {
    b.box(u, 1.978, 8.026, 0.685, 0.918, 0.052, 0x3b4146);
    const l = (i % 4) * 0.25 + 0.002,
      r = l + 0.246,
      high = 0.997 - Math.floor(i / 4) * 0.5,
      low = high - 0.494;
    b.face(
      [
        [u + 0.335, 1.529, 7.994],
        [u - 0.335, 1.529, 7.994],
        [u - 0.335, 2.427, 7.994],
        [u + 0.335, 2.427, 7.994],
      ],
      print,
      [
        [l, low],
        [r, low],
        [r, high],
        [l, high],
      ],
    );
    for (const dx of [-0.308, 0.308])
      for (const y of [1.56, 2.397])
        b.box(u + dx, y, 7.985, 0.024, 0.024, 0.018, 0xb6b6ac);
  }
  for (const u of [-2.971, 2.971])
    b.box(u, 1.508, 8.075, 3.976, 3.016, 0.047, 0x393b3f);
}
function helpDesk(b: Build) {
  // The office door stays shut behind the service counter.
  officeFronts(
    b,
    [[null, 0.148, 0, -2.74, 2.74, [[-0.735, "3067", -1]]]],
    0,
    3.042,
  );
  b.box(0, 0.532, 1.677, 5.492, 1.061, 0.68, 0x78614d);
  b.box(0, 1.09, 1.677, 5.496, 0.052, 0.772, 0xcec6b9);
  b.box(0, 0.966, 2.037, 5.384, 0.026, 0.041, 0xb7b7b8);
  b.box(0, 0.088, 2.033, 5.426, 0.154, 0.039, dark);
  b.walls.rect(0, 1.055, 5.489, 1.963);
  for (const u of [-1.596, 1.276]) {
    b.box(u, 1.156, 1.485, 0.197, 0.08, 0.165, dark);
    b.box(u, 1.319, 1.485, 0.058, 0.347, 0.054, graphite);
    b.box(u, 1.479, 1.485, 0.571, 0.337, 0.061, dark);
    b.box(u, 1.479, 1.525, 0.136, 0.212, 0.053, graphite);
  }
  b.sign(0.04, 0.696, 2.031, 1.517, 0.274, 0, "MFCF HELP CENTRE", "#232528");
}
export function westLabEnd(b: Build, r: (typeof secondLabs)[number]) {
  switch (r.number) {
    case "3017":
      helpDesk(b);
      break;
    case "3004":
      workstationWall(b, [
        ["Bloomberg"],
        ["Market", "data"],
        ["Research"],
        ["Finance"],
        ["Market", "analysis"],
        ["Bloomberg"],
        ["Company", "data"],
        ["Markets"],
      ]);
      break;
    case "3006":
      whiteboard(b, -1.811, 0.038, 3.411);
      whiteboard(b, 1.811, 0.038, 3.411);
      for (const u of [-2.943, 2.991]) {
        b.box(u, 1.528, 8.036, 3.255, 1.285, 0.066, 0x919394);
        b.box(u, 1.528, 7.995, 3.184, 1.217, 0.023, 0xf4f3ef);
        b.box(u, 0.892, 7.974, 3.253, 0.032, 0.107, aluminium);
      }
      printer(b, -3.974, 0.422);
      break;
    case "3008":
      whiteboard(b, -1.762, 0.037, 3.413);
      whiteboard(b, 1.863, 0.037, 3.618);
      printer(b, -3.878, 0.422);
      for (const [x, z] of [
        [2.147, 2.343],
        [-1.981, 5.461],
      ])
        b.box(x, 1.916, z, 0.051, 2.207, 0.048, 0xc8c8bf);
      b.box(0.092, 2.785, 3.667, 0.064, 0.471, 0.064, graphite);
      b.box(0.092, 2.521, 3.667, 0.417, 0.162, 0.315, 0xd6d5ce);
      b.box(0.151, 2.512, 3.498, 0.096, 0.088, 0.044, graphite);
      break;
    case "3011":
      for (const [s, z] of [
        [-1, 5.473],
        [1, 2.136],
      ]) {
        b.box(s * 2.733, 1.514, z, 0.104, 0.892, 1.574, dark);
        b.box(s * 2.674, 1.514, z, 0.016, 0.812, 1.486, 0x25313a);
      }
      whiteboard(b, 0.429, 0.026, 2.706);
      break;
    case "3010":
      whiteboard(b, -0.472, 0.025, 3.131);
      break;
  }
}
