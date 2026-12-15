import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { axes } from "./plan.js";

const images = {
  red: [0, 0, 4, 4], siding: [4, 0, 4, 4], steel: [8, 0, 4, 4], block: [12, 0, 4, 4],
  stucco: [16, 0, 4, 4], bronze: [20, 0, 4, 4], shingle: [24, 0, 4, 4], roof: [28, 0, 4, 4],
  orange: [0, 4, 3, 3], lime: [3, 4, 3, 3], plaster: [6, 4, 3, 3], rib: [9, 4, 3, 3],
  casing: [12, 4, 3, 3], hedge: [15, 4, 3, 3], pavers: [18, 4, 4, 3], pad: [22, 4, 4, 3],
  asphalt: [26, 4, 4, 3], grille: [30, 4, 2, 3], hrsBrick: [0, 7, 4, 3], hrsStair: [4, 7, 3, 3],
  hrsWhite: [7, 7, 3, 3], hrsCorner: [10, 7, 3, 3], hrsTall: [13, 7, 2, 3], bricks: [15, 7, 3, 3],
  squares: [18, 7, 3, 3], silver: [21, 7, 3, 3], marq: [24, 7, 3, 3], marqBay: [27, 7, 3, 3],
  core: [30, 7, 2, 3], king: [0, 10, 5, 4], stone: [5, 10, 4, 4], darkStone: [9, 10, 5, 4],
  stair: [14, 10, 3, 4], whitePair: [17, 10, 3, 4], sash: [20, 10, 2, 4], walkUp: [22, 10, 3, 4],
  gold: [25, 10, 3, 4], wide: [28, 10, 4, 4], entry: [0, 14, 3, 4], maison: [3, 14, 3, 4],
  court: [6, 14, 3, 4], glassDoor: [9, 14, 3, 4], bow: [12, 14, 5, 4], basement: [17, 14, 4, 2],
  sill: [17, 16, 4, 2], bay: [21, 14, 5, 4], flat: [26, 14, 3, 4], gable: [29, 14, 3, 4],
  arch: [0, 18, 2, 4], pairDoor: [2, 18, 3, 4], service: [5, 18, 2, 4], farahDoor: [7, 18, 2, 4],
  food: [9, 18, 5, 4], chem: [14, 18, 5, 4], takeout: [19, 18, 5, 4], sideShop: [24, 18, 4, 4],
  panelDoor: [28, 18, 4, 4], farah: [0, 22, 7, 2], pharmacy: [7, 22, 7, 2], pizza: [14, 22, 6, 2],
  ink: [20, 22, 4, 2], eyes: [24, 22, 8, 2], pylon: [0, 24, 5, 6], unit: [0, 30, 4, 2],
  house: [4, 30, 2, 1], mail: [4, 31, 2, 1], stoneWhite: [5, 24, 5, 3], datum: [10, 24, 4, 3],
  panel: [14, 24, 3, 3], dark: [17, 24, 3, 3], wall: [20, 24, 4, 3], brickShop: [24, 24, 4, 3],
  brown: [28, 24, 4, 3], glassCase: [5, 27, 3, 3], walkSidelight: [8, 27, 2, 3],
  garden: [10, 27, 5, 4], weed: [15, 27, 3, 4], dormer: [18, 27, 4, 4], dormerEnd: [22, 27, 4, 4],
  ashlar: [26, 27, 6, 4], white: [31, 31, 1, 1],
};
const { point } = axes(1532.01, 494.28, -0.3118);
const shops = new Set([171172473, 198725497, 3090432919]);
const tones = [0xffffff, 0xf7f8fc, 0xfcfbf7, 0xf3f2ef, 0xf7f7f7];
const fascia = 0x424044, trim = 0xd2d1c8, sill = 0xa7a8a5;
let material;

function ring(list) {
  return list.map(([x, z]) => point(x, z));
}

function block(m, corners, y, top, skin, lid = "roof") {
  for (let i = 0; i < corners.length; i++)
    m.wall(corners[i], corners[(i + 1) % corners.length], y, top, skin);
  m.cap(corners, top, lid);
}

function unit(m, x, z, w, d, y, top, skin = "grille") {
  block(m, ring([[x, z], [x, z + d], [x + w, z + d], [x + w, z]]), y, top, skin, sill);
}

function post(m, face, u, d, y, top, width, skin) {
  const r = width / 2;
  face.box(u - r, u + r, y, top, d - r, d + r, skin, skin, true);
  m.collision(face.point(u, d), face.point(u, d), r, y, top);
}

function facade(m, a, b, height) {
  const f = m.face(a, b);
  f.stop(0, f.length, 0, 0.04, -0.2, height);
  return f;
}

function gable(m, f, l, r, back, front, y, ridge, skin) {
  const mid = (r + l) / 2, p = f.point;
  m.quad(p(l, back), p(l, front), p(mid, front), p(mid, back), y, ridge, "shingle");
  m.quad(p(mid, back), p(mid, front), p(r, front), p(r, back), ridge, y, "shingle");
  f.deck(l, r, front, back, y, trim);
  for (const [d, a, b] of [[front, l, r], [back, r, l]]) {
    const h = Math.sign(b - a) * 0.01;
    m.quad(p(a, d), p(b, d), p(mid + h, d), p(mid - h, d), y, ridge, skin);
  }
}

function universityShops(m, road, path) {
  const farah = ring([[18.45, -293.18], [18.45, -278.43], [32.88, -278.43],
    [32.61, -295], [20.26, -295]]);
  const pharmacy = ring([[21.9, -278.43], [21.9, -270.25], [33, -270.25], [32.88, -278.43]]);
  const pizza = ring([[21.9, -270.25], [21.9, -261.6], [33, -261.6], [33, -270.25]]);

  const shop = facade(m, farah[0], farah[1], 3.55);
  shop.bays(0, shop.length, -0.09, 2.71, 4, 1, "brickShop");
  shop.bays(0.51, 10.33, 0.39, 2.55, 2, 1, "food", 0.034, tones);
  shop.panel(11.3, 13.87, 0.66, 2.54, "food", 0.033);
  shop.panel(0, shop.length, 2.71, 3.55, "datum");
  shop.box(-0.09, shop.length + 0.09, 2.72, 3.63, 0, 1.18, "datum", sill);
  shop.panel(3.73, 10.61, 2.76, 3.59, "farah", 1.203);
  const door = facade(m, farah[4], farah[0], 3.55);
  door.panel(0, door.length, -0.1, 3.55, "brickShop");
  door.panel(0.39, door.length - 0.39, 0.025, 2.54, "glassDoor", 0.032);
  door.panel(0.11, door.length - 0.11, 2.8, 3.4, "farah", 0.033);
  const north = facade(m, farah[3], farah[4], 3.55);
  north.bays(0, north.length, -0.09, 3.55, 4, 1, "brickShop");
  north.panel(6.68, 11.79, 0.42, 2.52, "food", 0.037);
  north.panel(6.65, 11.83, 2.61, 3.49, "farah", 0.032);
  const end = facade(m, farah[1], pharmacy[0], 3.55);
  end.panel(0, end.length, -0.09, 3.55, "brickShop");
  m.cap(farah, 3.55);
  unit(m, 26.1, -291, 2.25, 1.48, 3.55, 4.77);
  unit(m, 29.1, -286.7, 1.3, 1.5, 3.55, 4.84);

  const rx = facade(m, pharmacy[0], pharmacy[1], 4.07);
  rx.bays(0, rx.length, -0.1, 4.07, 2, 1, "plaster");
  rx.panel(0.39, 2.42, 0.23, 2.65, "chem", 0.034);
  rx.panel(2.48, 4.28, 0.024, 2.65, "glassDoor", 0.031);
  rx.panel(4.34, 7.86, 0.23, 2.65, "chem", 0.034);
  rx.box(0.19, 8.04, 2.78, 3.99, 0, 0.215, "pharmacy", fascia);
  m.wall(pharmacy[3], pharmacy[0], 3.55, 4.07, "datum");
  m.cap(pharmacy, 4.07, "roof", 0xfffdf5);
  unit(m, 28.7, -276.3, 2.69, 1.94, 4.07, 5.73);

  const eyes = facade(m, pizza[0], pizza[1], 7.74);
  eyes.bays(0, eyes.length, -0.08, 3.96, 3, 1, "plaster");
  eyes.panel(0.32, 4.44, 0.07, 2.53, "takeout", 0.036);
  eyes.panel(4.71, 5.84, 0.025, 2.58, "farahDoor", 0.032);
  eyes.panel(6.03, 8.26, 0.16, 2.59, "sideShop", 0.032);
  eyes.box(0.26, 4.46, 2.68, 3.68, 0, 0.125, "pizza", fascia);
  eyes.panel(5.66, 8.32, 2.83, 3.62, "ink", 0.04);
  eyes.bays(0, eyes.length, 3.96, 7.74, 3, 1, "gable");
  eyes.panel(1.79, 6.88, 6.99, 7.72, "eyes", 0.049);
  const south = facade(m, pizza[1], pizza[2], 7.74);
  south.bays(0, south.length, -0.09, 3.78, 3, 1, "plaster");
  south.bays(0, south.length, 3.78, 7.74, 4, 1, "gable");
  south.panel(0.58, 2.37, 0.025, 2.41, "panelDoor", 0.038);
  m.wall(pizza[3], pizza[0], 4.07, 7.74, "plaster");
  gable(m, eyes, -0.16, eyes.length + 0.16, -11.27, 0.23, 7.74, 8.97, "plaster");
  for (const [a, b, y] of [[farah[2], farah[3], 3.55], [pharmacy[2], pharmacy[3], 4.07],
    [pizza[2], pizza[3], 7.74]]) {
    const f = facade(m, a, b, y);
    f.bays(0, f.length, -0.09, y, Math.round(f.length / 3.7), y > 6 ? 2 : 1, "brickShop");
    f.panel(1.32, 2.53, 0.023, 2.28, "service", 0.037);
    f.panel(3.16, 4.25, 1.52, 2.26, "grille", 0.039);
  }

  const pole = m.face(point(14.55, -278.48), point(17.39, -278.48));
  for (const u of [0.24, 2.6]) post(m, pole, u, 0, -0.08, 2.11, 0.146, fascia);
  pole.box(0, 2.84, 2.1, 5.64, -0.135, 0.135, "pylon", fascia);
  pole.panel(2.84, 0, 2.1, 5.64, "pylon", -0.135);

  // The concrete walk and south driveway are already in the street tiles.
  road.polygon(ring([[13.3, -297.53], [28.25, -299.04], [32.05, -299.85], [32.6, -295],
    [20.26, -295], [18.45, -293.18], [13.3, -293.18]]), 0.022);
  path.polygon(ring([[13.3, -293.18], [13.3, -292.916], [12.478, -292.65], [12.513, -285.994],
    [13.54, -282.032], [13.66, -267.93], [19.616, -268.022], [19.68, -261.6],
    [21.9, -261.6], [21.9, -278.43], [18.45, -278.43], [18.45, -293.18]]), 0.019);
}

export function kingBricker(key, data, group, edges, details, road, path) {
  if (key !== "4_0") return data;
  const b = data.b.filter(row => !shops.has(wayID(row)));
  if (b.length === data.b.length) return data;
  if (!material) {
    const map = texture("art/KingBricker");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.72, vertexColors: true });
  }
  const m = frontageMesh(group, edges, { images, material });
  universityShops(m, road, path);
  m.finish("University Pharmacy and King shops");
  return { ...data, b };
}
