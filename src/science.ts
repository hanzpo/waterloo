import type { Walls } from "./motion.ts";
import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import { clubs } from "./stc-clubs.ts";
import { clubPanels } from "./club-posters.ts";
import { biologyClassrooms } from "./biology-classrooms.ts";
import { biologyOneSigns } from "./biology-one.ts";
import { biologySigns } from "./biology-two.ts";
import { scienceCourt } from "./science-court.ts";
import { commons } from "./science-commons.ts";
import { lecture } from "./lecture.ts";
import { exhibits } from "./science-exhibits.ts";
import { teachingRooms } from "./science-labs.ts";
import { axes } from "./plan.ts";
import { site } from "./site.ts";
import { textures as t, PI } from "./build.ts";
import { staircase, rail } from "./staircase.ts";
import { scienceWalls, scienceStairs } from "./science-floor.ts";
import { rails } from "./stc-floors.ts";
import { stcDoors, closedRooms } from "./stc-walls.ts";
import { scienceFloors, scienceDatum } from "./science-levels.ts";
import { outlets } from "./directory.ts";
const [basement, g, m, h] = scienceFloors;
const silver = 0xafb6b5,
  white = 0xe4e3d9,
  night = 0x162235,
  timber = 0xb68757;

function label(
  b: Build,
  x: number,
  y: number,
  z: number,
  r: number,
  w: number,
  text: string,
  light = false,
) {
  const front = (d: number): [number, number, number] => [
    x + d * Math.sin(r),
    y,
    z + d * Math.cos(r),
  ];
  b.box(...front(0.008), w, 0.326, 0.069, light ? 0xdddcd6 : night, r);
  b.sign(
    ...front(0.047),
    w - 0.031,
    0.295,
    r,
    text,
    light ? "#263146" : "#f7f7f3",
    light ? "#dddcd6" : "#162235",
  );
}
export function science(b: Build, data: Campus) {
  scienceWalls(b.walls);
  scienceCourt(b, data);
  biologyOneSigns(b);
  biologyClassrooms(b);
  biologySigns(b);
  for (const f of scienceStairs) staircase(b, f);
  for (const [a, q, y] of rails) rail(b, a, q, y as number);
  for (const [x, z, r, w] of [
    [-18.503, 43.406, -PI / 2, 4.079],
    [43.85, 93.656, 0, 3.641],
  ]) {
    label(b, x, g + 2.766, z, r, w, "SCIENCE TEACHING COMPLEX");
  }
  const mat = (x: number, z: number, w: number, d: number) =>
    b.floor(
      [
        [x, z],
        [x + w, z],
        [x + w, z + d],
        [x, z + d],
      ],
      g + 0.014,
      t.broadloom,
    );
  mat(-18.251, 41.019, 5.288, 4.779);
  mat(40.652, 90.946, 6.101, 2.451);
  label(b, 25.861, m + 2.797, 45.945, PI, 2.226, "STC   ·   LEVEL 2");
  label(b, 30.411, h + 2.769, 49.98, 0, 1.789, "BIOLOGY 2");
  label(b, -6.37, h + 2.747, 62.511, PI, 2.441, "NEEDLES HALL");
  label(b, 34.241, g + 2.732, 46.018, PI, 3.145, "1012   →      1019   →");
  for (const side of [-1, 1])
    b.sign(
      27.319,
      m + 2.896,
      60.445 + side * 8.887,
      0.436,
      0.211,
      -PI / 2,
      "EXIT",
      "#f6e1d5",
      "#ab2628",
    );
  for (const d of stcDoors) {
    if (d.kind !== "lecture" && d.name !== "1013") continue;
    const x = d.x + 0.168 * Math.sin(d.angle),
      z = d.z + 0.168 * Math.cos(d.angle);
    const name = d.name.slice(0, 4);
    const club = clubs.find((c) => c.number === d.name);
    label(
      b,
      x,
      d.y + 2.743,
      z,
      d.angle,
      club ? 1.449 : 1.037,
      club ? name + "  ·  " + club.name : "STC   " + name,
    );
    if (name === "1012" || name[0] === "0") {
      b.sign(
        d.x - 0.164 * Math.sin(d.angle),
        d.y + 2.747,
        d.z - 0.164 * Math.cos(d.angle),
        0.414,
        0.183,
        d.angle + PI,
        "EXIT",
        "#89342a",
        "#ffebd8",
      );
    }
  }
  for (const [name, x, z, y, r] of closedRooms) {
    const section = site(b, axes(x, z as number, r as number));
    section.box(0, y + 1.113, 0, 1.083, 2.225, 0.068, 0x6d6d6b);
    section.box(0, y + 1.081, 0.048, 0.957, 2.132, 0.064, 0xc89b65);
    section.box(0.321, y + 1.062, 0.117, 0.181, 0.026, 0.123, silver);
    section.box(-0.207, y + 1.511, 0.086, 0.287, 0.861, 0.018, 0x455764);
    section.sign(0.185, y + 1.561, 0.088, 0.286, 0.122, 0, name);
  }
  lecture(b);
  teachingRooms(b);
  commons(b);
  clubPanels(b, g);
  scienceCoffee(b.raised(scienceDatum), b.walls.between(g - 0.31, g + 2.11));
  exhibits(b, basement);
}
function scienceCoffee(b: Build, floor: Walls) {
  // Side-facing espresso bar beside the door. The north side is kept clear
  // for the approach from the student club hallway.
  const store = outlets.STC[0];
  b.actions.push({
    building: "STC",
    store,
    name: "Order at " + store.name,
    x: 18.843,
    y: g,
    z: 76.212,
    face: -PI / 2,
  });
  b.layout.push([21.435, 76.411, 3.371, 5.806]);
  floor.rect(21.435, 76.405, 3.474, 5.818);
  const scene = axes(20.311, 76.412, -PI / 2);
  const work = site(b, scene);
  const point = (u: number, v: number) => scene.point(0.871 * u, v);
  const box = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    ...more: (number | MeshStandardMaterial)[]
  ) =>
    work.box(
      0.871 * u,
      y,
      v,
      0.871 * w,
      h,
      d,
      ...(more as [number | MeshStandardMaterial]),
    );
  const pole = (u: number, y: number, v: number, ...more: number[]) =>
    work.pole(0.871 * u, y, v, ...(more as [number, number, number]));
  const dark = 0x251e1d,
    dry = 0x4e382c,
    chestnut = 0x865f45,
    milk = 0xe9dfc6,
    green = 0x11604b;
  const fixture = (u: number, v: number, y: number) => {
    pole(u, y, v, 0.169, 0.066, dark);
    const [x, z] = point(u, v);
    b.pole(x, y - 0.038, z, 0.134, 0.021, white, 0, 0, 0, t.lit);
  };
  // A continuous walnut return. Only the left section projects into the aisle.
  box(0.065, 1.792, -2.734, 6.752, 3.566, 0.113, dark);
  box(0.202, 0.518, -2.222, 6.422, 0.998, 0.866, dry);
  box(0.215, 1.046, -2.209, 6.443, 0.062, 0.926, milk);
  box(0.29, 1.66, -2.642, 6.029, 1.114, 0.054, 0x392c22);
  box(0.657, 0.461, 0.021, 4.783, 0.814, 0.848, dark);
  box(0.613, 0.967, 0.017, 4.819, 0.083, 0.922, milk);
  for (const u of [-1.157, -0.017, 1.116, 2.261]) {
    box(u, 0.534, 0.464, 1.126, 0.802, 0.074, chestnut);
    for (let j = 0; j < 6; j++)
      box(u, 0.192 + j * 0.13, 0.507, 1.117, 0.008, 0.006, dry);
  }
  for (const x of [-0.39, 0.717, 1.824]) {
    box(x, 2.001, -2.356, 0.066, 1.747, 0.569, dry);
    for (const y of [1.37, 1.891, 2.412, 2.879])
      box(x + 0.555, y, -2.344, 1.114, 0.053, 0.615, dry);
  }
  for (const [u, y, c] of [
    [-0.14, 2.44, chestnut],
    [0.099, 2.44, milk],
    [0.503, 2.44, 0xa59868],
    [1.009, 2.44, green],
    [1.331, 2.44, chestnut],
    [0.267, 1.926, 0xcb8567],
    [0.998, 1.926, 0xb2704c],
    [1.376, 1.926, milk],
    [1.61, 1.926, green],
    [0.097, 1.406, milk],
    [0.423, 1.406, dry],
  ]) {
    box(u, y + 0.133, -2.211, 0.19, 0.29, 0.146, c);
    box(u, y + 0.117, -2.125, 0.143, 0.075, 0.021, milk);
  }
  // Illuminated upright on the side facing the clubs, matching the
  // perpendicular lettering on the narrow end of the canopy.
  box(-3.118, 1.787, -1.226, 0.338, 3.477, 2.747, dark);
  box(0.127, 3.294, -1.161, 6.826, 0.52, 3.446, dark);
  for (let k = 0; k < 13; k++)
    box(-2.948 + k * 0.478, 3.005, -1.013, 0.145, 0.191, 2.815, dry);
  for (const u of [-2.222, -1.289, -0.322, 0.608, 1.562, 2.546]) {
    fixture(u, -0.211, 2.979);
    fixture(u, -1.762, 2.979);
  }
  // Shallow bow in plan. Individual enamel letters follow the curve instead
  // of a flat sign that would sit proud at both ends.
  const letters = "STARBUCKS COFFEE";
  const arc = (u: number) => 0.783 - 0.029 * u * u;
  for (let i = 0; i < letters.length; i++) {
    const u = 0.361 * (i - 7.5),
      a = Math.atan(0.058 * u);
    box(u, 3.194, arc(u), 0.367, 0.436, 0.117, dark, a);
  }
  // One curved mesh for the lightbox so every letter shares an atlas.
  const label = b.panel(
    0,
    0,
    0,
    5.722,
    0.391,
    -PI / 2,
    (ctx, W, H) => {
      ctx.fillStyle = "#fffefa";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 " + H * 0.97 + "px Arial";
      for (let i = 0; i < letters.length; i++)
        ctx.fillText(
          letters[i],
          ((i + 0.5) * W) / letters.length,
          H * 0.555,
          (W / letters.length) * 0.95,
        );
    },
    1536,
  );
  const geo = new (label.geometry.constructor as any)(5.019, 0.412, 32, 1);
  label.geometry.dispose();
  label.geometry = geo;
  const loc = geo.getAttribute("position");
  for (let i = 0; i < loc.count; i++)
    loc.setZ(i, arc(loc.getX(i) / 0.871) + 0.069);
  label.position.set(20.311, 3.195 + scienceDatum, 76.412);
  const [sx, sz] = point(-3.305, -0.22);
  b.panel(
    sx,
    1.716,
    sz,
    0.384,
    2.935,
    PI,
    (ctx, W, H) => {
      ctx.fillStyle = "#211b1b";
      ctx.fillRect(0, 0, W, H);
      ctx.translate(W, 0);
      ctx.rotate(PI / 2);
      ctx.fillStyle = "white";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 " + Math.round(W * 0.721) + "px Arial";
      ctx.fillText(letters, H * 0.498, W * 0.54, H * 0.956);
    },
    128,
  );
  // Lit bakery case, drinks and the low wire rack built into its plinth.
  box(-2.282, 0.414, -0.18, 1.35, 0.722, 0.232, dark);
  for (const end of [-2.943, -1.624])
    box(end, 0.414, 0.126, 0.072, 0.72, 0.969, dark);
  box(-2.282, 0.118, 0.127, 1.349, 0.133, 0.984, dark);
  for (const y of [0.177, 0.434, 0.766, 1.029, 1.318]) {
    box(-2.287, y, 0.134, 1.361, 0.039, 0.969, 0x302d2a);
    if (y > 0.76)
      box(-2.287, y - 0.037, 0.528, 1.256, 0.036, 0.028, white, 0, t.lit);
  }
  for (const end of [-2.943, -1.624]) {
    box(end, 1.064, 0.053, 0.03, 0.524, 0.807, 0x1d2021);
    box(end, 1.017, 0.519, 0.052, 0.489, 0.113, dark);
  }
  const [u0, v0] = point(-2.28, 0.596);
  b.box(
    u0,
    0.932,
    v0,
    1.323,
    0.283,
    0.014,
    0xa8ced3,
    -PI / 2,
    0,
    0,
    t.insideGlass,
  );
  b.box(
    u0 + 0.058,
    1.201,
    v0,
    1.319,
    0.276,
    0.015,
    0xa8ced3,
    -PI / 2,
    -0.395,
    0,
    t.insideGlass,
  );
  for (let i = 0; i < 10; i++) {
    const u = -2.809 + i * 0.116;
    pole(
      u,
      0.569,
      0.379,
      0.093,
      0.205,
      i < 3 ? 0x46616c : i < 6 ? 0x8ba54b : 0x442d26,
    );
    pole(u, 0.688, 0.379, 0.049, 0.057, 0x384751);
    pole(u, 0.572, 0.379, 0.099, 0.097, i < 6 ? 0xd2d1b8 : 0xc26641);
    box(u, 0.288, 0.457, 0.101, 0.167, 0.17, i < 5 ? 0x848d5f : 0xc78c50);
  }
  for (const u of [-2.689, -2.292, -1.893])
    for (const y of [0.792, 1.065]) {
      box(u, y, 0.351, 0.332, 0.021, 0.269, white);
      pole(u, y + 0.035, 0.331, 0.204, 0.058, y > 1 ? 0xb87841 : 0xc79854);
      pole(
        u + 0.05,
        y + 0.087,
        0.324,
        0.183,
        0.053,
        y > 1 ? 0xe0bc89 : 0xb06b36,
      );
      box(u, y + 0.044, 0.479, 0.135, 0.07, 0.025, 0x353632);
    }
  // Register, cold cup rack, two coffee units and the pendant by the door.
  box(-0.797, 1.053, 0.166, 0.599, 0.081, 0.391, night);
  box(-0.802, 1.179, 0.103, 0.079, 0.222, 0.088, night);
  box(-0.795, 1.293, 0.119, 0.481, 0.252, 0.039, dark);
  box(-0.795, 1.296, 0.141, 0.419, 0.199, 0.011, 0x637676);
  for (let k = 0; k < 6; k++) {
    pole(0.126 + k * 0.094, 1.124, -0.167, 0.071, 0.239, milk);
    pole(0.126 + k * 0.094, 1.26, -0.167, 0.081, 0.046, white);
  }
  for (const q of [1.706, 2.397]) {
    box(q, 1.263, -0.167, 0.634, 0.506, 0.557, silver);
    box(q, 1.259, 0.119, 0.607, 0.285, 0.043, 0x43372f);
    pole(q, 1.578, -0.195, 0.314, 0.123, dark);
    box(q, 1.106, 0.159, 0.58, 0.057, 0.366, silver);
  }
  for (const [x, y0] of [
    [-2.254, 1.526],
    [-1.414, 1.471],
  ]) {
    box(x, y0, -2.208, 0.565, 0.775, 0.683, silver);
    box(x, y0, -1.855, 0.509, 0.614, 0.041, dark);
  }
  box(-0.297, 1.377, 0.227, 2.365, 0.693, 0.017, 0xc3d2db, 0, t.insideGlass);
  for (const u of [-1.479, 0.866])
    box(u, 1.376, 0.226, 0.026, 0.72, 0.031, silver);
  pole(3.024, 1.821, 0.185, 0.572, 3.546, 0xb7b3a9);
  const [px, pz] = point(-1.769, -2.01);
  b.panel(
    px,
    2.405,
    pz,
    2.451,
    0.954,
    -PI / 2,
    (ctx, W, H) => {
      ctx.fillStyle = "#282729";
      ctx.fillRect(0, 0, W, H);
      for (const [i, title] of ["ESPRESSO", "COFFEE", "BAKERY"].entries()) {
        ctx.fillStyle = "#ebd8b9";
        ctx.font = "bold 30px Arial";
        ctx.fillText(title, 23 + (W / 3) * i, 60);
        ctx.fillStyle = "#c9c3bc";
        ctx.font = "22px Arial";
        let item = store.menu[i];
        ctx.fillText(item.title, 22 + (W / 3) * i, 112, W * 0.189);
        ctx.fillText("$" + item.cost.toFixed(2), (W * (i + 0.71)) / 3, 112);
        ctx.fillRect(22 + (W / 3) * i, 79, W / 3 - 44, 1);
      }
    },
    1024,
  );
  b.contact(20.145, 76.389, 3.18, 6.92, 0.067);
  b.contact(19.851, 74.51, 2.126, 2.26, 0.069);
}
