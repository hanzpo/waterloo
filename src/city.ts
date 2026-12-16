import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type {
  SceneMesh,
  CityTile,
  Detail,
  Edge,
  GroundSheet,
  StreetTile,
} from "./types.ts";
import type { Walls } from "./motion.ts";
import { onPlan } from "./plan.ts";
import { universityHazelPlanting } from "./university-hazel-fronts.ts";
import { brickerPlanting } from "./king-bricker.ts";
import { tibbitsTrees } from "./tibbits-city.ts";
import { rtStationPlanting } from "./rt-station-site.ts";
import { tobyJenkinsPlanting } from "./toby-jenkins-city.ts";
import { rtCommunityGround, rtCommunityPlanting } from "./rt-community-city.ts";
import { wesGrahamPlanting } from "./wes-graham-city.ts";
import { columbiaHallPlanting } from "./columbia-hall-city.ts";
import { evolv1Planting } from "./evolv1.ts";
import { factoryPlanting } from "./factory-square.ts";
import { midtownPlanting } from "./midtown-hospital-city.ts";
import { updateVisibleBranches } from "./render-budget.ts";
import { reserveCitySpace } from "./city-population.ts";
import {
  cyclePrints,
  groundIndices,
  layStreets,
  streetTile,
  streetWidths,
} from "./city-streets.ts";
import { boardwalkTile, boardwalkClear } from "./boardwalk-city.ts";
import { allenStation } from "./allen-station.ts";
import { kingWestShelters } from "./king-west-shelters.ts";
import { hospitalStation } from "./hospital-station.ts";
import { hospitalWire, kciWire } from "./hospital-wire.ts";
import { allenWire } from "./allen-wire.ts";
import { ionWayfinding } from "./ion-uptown-finish.ts";
import { boardwalkStation } from "./boardwalk-station.ts";
import { boardwalkShelters } from "./boardwalk-shelters.ts";
import { boardwalkPlaza } from "./boardwalk-plaza.ts";
import {
  boardwalkPlazaLevel,
  boardwalkPlazaPlanting,
  boardwalkPlazaTile,
} from "./boardwalk-plaza-plan.ts";
import { cityLayout } from "./city-layout.ts";
import { northTrackRibbon } from "./ion-north-track-city.ts";
import { kingUniversityLevel } from "./king-university.ts";
import { philsCut } from "./phils.ts";
import { underAird } from "./music-building.ts";
import { athleticCut } from "./athletic-complex.ts";
import { laurierLevel } from "./laurier.ts";
import { villageGrade } from "./village-grade.ts";
import { surveyLimit } from "./university-grade.ts";
import * as T from "three";
import { asset } from "./asset.ts";
import { cityBlocks, cityBuildingMaterial } from "./city-buildings.ts";
import { kingFrontageLot } from "./king-frontage-grade.ts";
import { weberDeck, weberLevel } from "./weber-bridge.ts";
import { weberBridge, weberCycles } from "./weber-bridge-mesh.ts";
import { bauerDrive } from "./bauer-drive.ts";
import { kingFrontage } from "./king-frontage.ts";
import { roadsideShelters } from "./grt-market.ts";
import { westStopPad } from "./grt-west-pads.ts";
import { westRoadOutline } from "./grt-west-paving.ts";
import { texture, kingStreetAtlas, textures } from "./build.ts";
import { tileSize, roadWidths, wayID } from "./city-plan.ts";
import { lakeGrade } from "./clv-grade.ts";
import { tompaSheet } from "./hagey-tompa.ts";
import { villagePlanting, villageSheet } from "./clv-city.ts";
import { conestogaLot, conestogaPaving } from "./conestoga-city.ts";
import { cityExtent } from "./city-extent.ts";
import { inUptown } from "./uptown-floor.ts";
import { eastGrade } from "./east-grade.ts";
import { columbiaNorth, columbiaEnd } from "./columbia-ties.ts";
import { columbiaStart } from "./columbia-west-grade.ts";
import { drape } from "./paving.ts";
import { offsetLine } from "./ring-paving.ts";
import { seagramPlanting } from "./seagram-east.ts";
import { kingHighway } from "./king-highway-mesh.ts";
import { highwayLevel } from "./king-highway.ts";
import { harperSkateCuts } from "./harper-skate-grade.ts";
import { northfieldCut, northfieldLevel } from "./northfield-bridge.ts";
import {
  farmersMarketLanes,
  farmersMarketLot,
} from "./farmers-market-grounds.ts";
import { northfieldApproaches } from "./northfield-bridge-city.ts";
import { northfieldBridge } from "./northfield-bridge-mesh.ts";
import { kingGrade } from "./king-floor.ts";
import { streetHeight } from "./ion-uptown-city.ts";
import { parkTile } from "./park-city.ts";
import { parkArea, parkGrade } from "./park-grade.ts";
import { treeBatches } from "./grounds.ts";
import { distanceBatches } from "./detail.ts";
import { groundY } from "./motion.ts";

function tileHeight(x: number, z: number) {
  if (x <= -1000 && z <= -400) return lakeGrade(x, z) ?? 0;
  if (z >= 550) return parkGrade(x, z) ?? 0;
  return x > 642 || (x > columbiaStart && z < columbiaEnd)
    ? (eastGrade(x, z) ?? 0)
    : 0;
}

// Low-detail OpenStreetMap blocks, streets and land cover for the city
// around campus. Tiles load around the player and leave when far away.
const reach = { load: 560, drop: 760 };
function layer(base: T.MeshStandardMaterial, order: number, colour?: number) {
  const mat = base.clone();
  if (colour !== undefined) mat.color.set(colour);
  mat.polygonOffset = true;
  // A slope bias of several pixels can lift a whole footpath above a
  // raised crossing at eye level. Physical heights and depth units agree.
  mat.polygonOffsetFactor = 0;
  mat.polygonOffsetUnits = -order;
  return mat;
}
let shared: {
  paint: T.MeshStandardMaterial;
  ground: T.MeshStandardMaterial;
  areas: T.MeshStandardMaterial[];
  rail: T.MeshStandardMaterial;
  path: T.MeshStandardMaterial;
  road: T.MeshStandardMaterial;
  building: T.MeshStandardMaterial;
  cycle?: T.MeshStandardMaterial;
};
function materials() {
  if (shared) return shared;
  const water = new T.MeshStandardMaterial({
    color: 0x3f6470,
    roughness: 0.18,
    metalness: 0.1,
  });
  const road = layer(textures.road, 8);
  road.color.setRGB(1.12, 1.1, 1.12);
  const paint = layer(textures.pebbled, 9);
  paint.normalScale.setScalar(0.24);
  paint.vertexColors = true;
  shared = {
    paint,
    ground: textures.grass,
    areas: [
      layer(textures.grass, 1, 0xe8ffe0),
      layer(textures.grass, 2, 0x7d9a6a),
      layer(textures.grass, 3, 0xd4ffc8),
      layer(textures.road, 4, 0xd8d8d8),
      layer(water, 5),
    ],
    rail: layer(textures.ballast, 6),
    path: layer(textures.path, 7),
    road,
    building: cityBuildingMaterial(texture("art/CityFacades")),
  };
  return shared;
}

export class Sheet implements GroundSheet {
  declare scale: number;
  position: number[] = [];
  uv: number[] = [];
  index: number[] = [];
  constructor(scale = 1) {
    this.scale = scale;
  }
  point(x: number, y: number, z: number) {
    this.position.push(x, y, z);
    this.uv.push(x / this.scale, z / this.scale);
    return this.position.length / 3 - 1;
  }
  polygon(ring: number[][], y: number) {
    const flat = ring.map(
      ([x, z]) => new T.Vector2(Math.fround(x), Math.fround(z)),
    );
    const tris = T.ShapeUtils.triangulateShape(flat, []);
    const base = this.position.length / 3;
    for (const [x, z] of ring) this.point(x, y, z);
    for (const [a, b, c] of tris) this.index.push(base + a, base + c, base + b);
  }
  ribbon(line: number[][], half: number, y: number) {
    for (let i = 0; i < line.length - 1; i++) {
      const [x0, z0] = line[i],
        [x1, z1] = line[i + 1];
      const d = Math.hypot(x1 - x0, z1 - z0);
      if (d < 0.01) continue;
      const nx = ((z1 - z0) / d) * half,
        nz = (-(x1 - x0) / d) * half;
      const a = this.point(x0 + nx, y, z0 + nz),
        b = this.point(x1 + nx, y, z1 + nz),
        c = this.point(x1 - nx, y, z1 - nz),
        e = this.point(x0 - nx, y, z0 - nz);
      this.index.push(a, c, b, a, e, c);
    }
    for (const [x, z] of line.slice(1, -1)) {
      const centre = this.point(x, y, z),
        rim: number[] = [];
      for (let k = 0; k < 8; k++)
        rim.push(
          this.point(
            x + Math.cos((k * Math.PI) / 4) * half,
            y,
            z + Math.sin((k * Math.PI) / 4) * half,
          ),
        );
      for (let k = 0; k < 8; k++)
        this.index.push(centre, rim[(k + 1) % 8], rim[k]);
    }
  }
  mesh(material: T.Material) {
    if (!this.index.length) return null;
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.position, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(this.uv, 2));
    g.setIndex(groundIndices(g.attributes.position.array, this.index));
    g.computeVertexNormals();
    const m = new T.Mesh(g, material);
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    return m;
  }
}

// Match the same triangles as the terrain on the slope behind Lester.
// The two original city tiles also contain flat streets beyond this block.
class UniversitySheet extends Sheet {
  face(points: number[][], material: unknown, uv: number[][], index: number[]) {
    const base = this.position.length / 3;
    for (const [x, y, z] of points) this.point(x, y, z);
    for (const i of index) this.index.push(i + base);
  }
  floor(points: number[][], height: number) {
    super.polygon(points, height);
  }
  polygon(outline: number[][], height: number) {
    if (touchesSlope(outline)) drape(this, outline, height);
    else super.polygon(outline, height);
  }
  ribbon(line: number[][], half: number, y: number) {
    if (!touchesSlope(line)) return super.ribbon(line, half, y);
    const points = line.filter(
      ([x, z]: number[], i: number) =>
        !i || x !== line[i - 1][0] || z !== line[i - 1][1],
    );
    if (points.length < 2) return;
    const left = offsetLine(points, half),
      right = offsetLine(points, -half);
    for (let i = 1; i < points.length; i++)
      this.polygon([left[i - 1], left[i], right[i], right[i - 1]], y);
  }
}
function touchesSlope(points: number[][]) {
  return points.some(
    ([x, z]) =>
      x < surveyLimit(z) + 8 &&
      z > columbiaNorth &&
      z < 358 &&
      (x > 642 || (x > columbiaStart && z < columbiaEnd)),
  );
}

const hash = (n: number) => {
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return (n ^ (n >>> 16)) >>> 0;
};
const unpack = (list: number[], [ox, oz]: number[]) => {
  const out: number[][] = [];
  for (let i = 0; i < list.length; i += 2)
    out.push([ox + list[i] / 10, oz + list[i + 1] / 10]);
  return out;
};

const chartTones = ["#22342d", "#1d3028", "#2a3d33", "#3a4644", "#366778"];
function chart(data: CityTile, origin: number[], px: number) {
  const c = document.createElement("canvas");
  c.width = c.height = px;
  const g = c.getContext("2d")!;
  const k = px / tileSize;
  g.scale(k, k);
  g.translate(-origin[0], -origin[1]);
  const trace = (flat: number[]) => {
    g.beginPath();
    for (const [x, z] of unpack(flat, origin)) g.lineTo(x, z);
  };
  for (const [kind, ...flat] of data.a) {
    trace(flat);
    g.fillStyle = chartTones[kind];
    g.fill();
  }
  g.lineCap = g.lineJoin = "round";
  for (const [cls, ...flat] of [...data.r].sort((a, b) => b[0] - a[0])) {
    if (cls === 9) continue;
    trace(flat);
    g.lineWidth = Math.max(roadWidths[cls] * 0.81, 2 / k);
    g.strokeStyle = cls >= 6 ? "#3f4d49" : "#65716d";
    g.stroke();
  }
  g.fillStyle = "#5c6866";
  for (const [, ...flat] of data.b) {
    trace(flat);
    g.fill();
  }
  return c;
}

// University Avenue crosses tile boundaries. The neighbouring tile can own
// the road, so keep the curbs clear even without its detailed street data.
const universityRoad = [
  [1022, 163],
  [1190, 163],
  [1510, 164],
  [1690, 164],
  [1890, 168],
  [2100, 165],
  [2345, 169],
  [2550, 147],
  [2690, 131],
  [2800, 117],
  [2985, 89],
  [2985, 104],
  [2860, 131],
  [2600, 166],
  [2445, 184],
  [2360, 190],
  [2020, 190],
  [1740, 189],
  [1490, 188],
  [1022, 188],
];

// Street trees along the verges and in woods and parks, kept off roads
// and out of buildings by a coarse occupancy grid of the tile.
const cell = 3,
  span = Math.ceil(tileSize / cell) + 2;
function trees(
  data: CityTile,
  origin: number[],
  seed: number,
  limit: number,
  widths: number[],
  streets: StreetTile,
) {
  const verge = streets?.verge ?? [];
  const busy = new Uint8Array(span * span);
  // Include the lanes and walks from adjacent ways that entered this tile.
  for (let i = 0; i < verge.length; i += 2)
    busy.fill(1, verge[i], verge[i + 1]);
  const at = (x: number, z: number) => {
    const i = Math.floor((x - origin[0]) / cell) + 1,
      j = Math.floor((z - origin[1]) / cell) + 1;
    return i < 0 || j < 0 || i >= span || j >= span ? -1 : i + j * span;
  };
  const mark = (x: number, z: number, r: number) => {
    for (let dx = -r; dx <= r; dx += cell)
      for (let dz = -r; dz <= r; dz += cell) {
        const k = at(x + dx, z + dz);
        if (k >= 0) busy[k] = 1;
      }
  };
  reserveCitySpace(origin, mark);
  // Rebuilt Laurel Trail forks at Research & Technology station.
  if (origin[0] === 400 && origin[1] === -1200) {
    mark(422.16, -1132.4, 3);
    mark(414.45, -1067.99, 3);
  }
  const lines = data.r.map(([cls, ...flat], i) => [
    cls,
    unpack(flat, origin),
    widths?.[i] || roadWidths[cls],
  ]);
  for (const [, line, width] of lines)
    for (let i = 0; i < (line as number[][]).length - 1; i++) {
      const [x0, z0] = (line as number[][])[i],
        [x1, z1] = (line as number[][])[i + 1];
      const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2);
      for (let k = 0; k <= n; k++)
        mark(
          x0 + ((x1 - x0) * k) / n,
          z0 + ((z1 - z0) * k) / n,
          (width as number) / 2 + 1.5,
        );
    }
  for (const [, ...flat] of data.b) {
    const ring = unpack(flat, origin);
    const xs = ring.map((p) => p[0]),
      zs = ring.map((p) => p[1]);
    for (let x = Math.min(...xs) - 1.5; x <= Math.max(...xs) + 1.5; x += cell)
      for (
        let z = Math.min(...zs) - 1.5;
        z <= Math.max(...zs) + 1.5;
        z += cell
      ) {
        const k = at(x, z);
        if (k >= 0) busy[k] = 1;
      }
  }
  let state = seed || 1;
  const random = () =>
    ((state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>>
      0) /
    4294967296;
  const spots: number[][] = [];
  const planted = streets?.mallTrees;
  if (limit && planted)
    for (let i = 0; i < planted.length; i += 3)
      spots.push([
        origin[0] + planted[i] / 50,
        origin[1] + planted[i + 1] / 50,
        planted[i + 2] / 100,
      ]);
  const plant = (x: number, z: number, size: number, wood = false) => {
    const k = at(x, z);
    if (k < 0 || busy[k] || spots.length >= limit) return;
    // The long Northfield rail way begins in the neighbouring tile.
    if (x >= 1598 && x < 2230.4 && z >= -2669 && z <= -2657) return;
    if (x >= 453 && x < 1024 && z > -559 && z < columbiaEnd) return;
    // The avenue has individual tree pits along the measured curbs.
    if (x > 642 && x < 1022 && z > 147 && z < 212) return;
    if (
      x >= 1022 &&
      x < 2985 &&
      z > 88 &&
      z < 191 &&
      onPlan(x, z, universityRoad)
    )
      return;
    // Access lanes east of Marsland and behind the Carter walk-ups.
    if (x > 2451 && x < 2458 && z > 117 && z < 138) return;
    if (x > 2708 && x < 2744 && z > 171 && z < 189) return;
    if (x > 675 && x < 785 && z >= 212 && z < 294) return;
    if (x >= 785 && x < 916 && z >= 212 && z < 278) return;
    if (highwayLevel(x, z, 8) !== undefined) return;
    if (streetHeight(x, z) !== undefined) return;
    if (inUptown(x, z)) return;
    if (northfieldLevel(x, z) !== undefined) return;
    if (underAird(x, z) || laurierLevel(x, z) !== undefined) return;
    if (
      conestogaLot(x, z) ||
      parkArea(x, z) ||
      seagramPlanting(x, z) ||
      villagePlanting(x, z)
    )
      return;
    if (villageGrade(x, z) !== undefined) return;
    if (
      kingGrade(x, z) !== undefined ||
      kingUniversityLevel(x, z) !== undefined
    )
      return;
    if (farmersMarketLot(x, z)) return;
    if (
      kingFrontageLot(x, z) ||
      boardwalkClear(x, z) ||
      boardwalkPlazaLevel(x, z) !== undefined
    )
      return;
    if (weberLevel(x, z, 10) !== undefined) return;
    busy[k] = 1;
    spots.push([x, z, size, +wood]);
  };
  for (const [cls, line, width] of lines) {
    if ((cls as number) < 2 || (cls as number) > 5) continue;
    for (let i = 0; i < (line as number[][]).length - 1; i++) {
      const [x0, z0] = (line as number[][])[i],
        [x1, z1] = (line as number[][])[i + 1];
      const d = Math.hypot(x1 - x0, z1 - z0);
      const nx = (z1 - z0) / d,
        nz = -(x1 - x0) / d;
      const off = (width as number) / 2 + 3.4;
      for (let t = random() * 6; t < d; t += 9 + random() * 7)
        for (const side of [1, -1]) {
          if (random() < 0.3) continue;
          const x = x0 + ((x1 - x0) * t) / d + nx * side * off,
            z = z0 + ((z1 - z0) * t) / d + nz * side * off;
          plant(x, z, 0.8 + random() * 0.5);
        }
    }
  }
  for (const [kind, ...flat] of data.a) {
    if (kind > 1) continue;
    const ring = unpack(flat, origin);
    const xs = ring.map((p) => p[0]),
      zs = ring.map((p) => p[1]);
    const [ax, az, bx, bz] = [
      Math.min(...xs),
      Math.min(...zs),
      Math.max(...xs),
      Math.max(...zs),
    ];
    const count = ((bx - ax) * (bz - az)) / (kind === 1 ? 45 : 700);
    for (let n = 0; n < count; n++) {
      const x = ax + random() * (bx - ax),
        z = az + random() * (bz - az);
      let inside = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, zi] = ring[i],
          [xj, zj] = ring[j];
        if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi)
          inside = !inside;
      }
      if (inside) plant(x, z, 0.9 + random() * 0.6, true);
    }
  }
  if (limit && origin[0] === 0 && origin[1] === -1200) {
    evolv1Planting(spots, limit);
    tobyJenkinsPlanting(spots, limit);
    rtStationPlanting(spots, limit, 0);
  }
  if (limit && origin[0] === 400 && origin[1] === -1200) {
    factoryPlanting(spots, limit);
    rtStationPlanting(spots, limit, 1);
  }
  if (limit && origin[0] === -400 && origin[1] === -1200) {
    wesGrahamPlanting(spots, limit);
    rtCommunityPlanting(spots, limit);
  }
  if (limit && origin[0] === 1200 && origin[1] === 400)
    brickerPlanting(spots, limit);
  if (limit && origin[0] === -2400 && origin[1] === -800)
    columbiaHallPlanting(spots, limit);
  if (limit && origin[0] === 1600 && origin[1] === 2400)
    midtownPlanting(spots, limit);
  if (limit && origin[1] === 0 && (origin[0] === 800 || origin[0] === 1200))
    universityHazelPlanting(spots, limit, origin[0]);
  if (limit && origin[1] === 0 && (origin[0] === 2000 || origin[0] === 2400))
    tibbitsTrees(spots, limit, origin[0] / 400);
  if (limit && origin[0] === -3200 && origin[1] === 2800)
    boardwalkPlazaPlanting(spots, limit);
  // Street trees are maples and birches. Woods and parks add spruce.
  const groups = new Map<string, T.Matrix4[]>();
  const up = new T.Vector3(0, 1, 0),
    q = new T.Quaternion(),
    v = new T.Vector3();
  const heights = spots.map(([x, z]) => groundY(x, z));
  for (const [i, [x, z, size, wood]] of spots.entries()) {
    const pick = random();
    const species =
      pick < (wood ? 0.4 : 0.6) ? 0 : pick < (wood ? 0.6 : 1) ? 1 : 2;
    const key = Math.floor(x / 100) + "," + Math.floor(z / 100) + "," + species;
    if (!groups.has(key)) groups.set(key, []);
    groups
      .get(key)!
      .push(
        new T.Matrix4().compose(
          v.set(x, heights[i], z),
          q.setFromAxisAngle(up, random() * Math.PI * 2),
          new T.Vector3().setScalar(size * 0.72),
        ),
      );
  }
  return { groups, spots, heights };
}

const VillageSheet = villageSheet(Sheet);
const TompaSheet = tompaSheet(Sheet);
function layRibbon(
  sheet: Sheet,
  key: string,
  cls: number,
  line: number[][],
  half: number,
  height: number,
) {
  const outline = westRoadOutline(key, cls, line, half);
  if (outline) sheet.polygon(outline, height);
  else sheet.ribbon(line, half, height);
}

export function buildCityTile(
  key: string,
  raw: CityTile,
  limit: number,
  models: [...GLTF[], FontFaceSet] | null | undefined,
  streets?: StreetTile,
) {
  const data = boardwalkPlazaTile(
    key,
    boardwalkTile(key, cityLayout(key, raw)),
  );
  const Surface =
    key === "0_-2"
      ? TompaSheet
      : /^-[34]_-[23]$/.test(key)
        ? VillageSheet
        : /^[12]_(0|-1|-2)$/.test(key)
          ? UniversitySheet
          : Sheet;
  const origin = key.split("_").map((n) => +n * tileSize);
  const seed = hash(origin[0] * 31 + origin[1]);
  const mats = materials();
  const group = new T.Group();
  group.name = "City " + key;
  const areas = mats.areas.map((m) => new Surface(m.userData.scale ?? 2.5));
  for (const [kind, ...flat] of rtCommunityGround(key, data.a))
    areas[kind].polygon(unpack(flat, origin), 0.004 + kind * 0.002);
  const road = new Surface(textures.road.userData.scale),
    path = new Surface(textures.path.userData.scale),
    rail = new Surface(textures.ballast.userData.scale);
  const frontage: [number, number, number, number, number, number, number][] =
    [];
  if (key === "3_5") allenWire(group, frontage, ionWayfinding());
  if (key === "4_6") hospitalWire(group, frontage, ionWayfinding());
  if (key === "4_7" || key === "5_7")
    kciWire(key, group, frontage, ionWayfinding());
  const weber = key === "3_-6";
  if (weber)
    group.add(weberBridge(road, areas[0], path, rail, mats.paint, frontage));
  if (streets?.highway)
    group.add(kingHighway(road, areas[0], path, mats.paint, frontage));
  if (key === "4_-7")
    group.add(northfieldBridge(road, areas[0], path, mats.paint, frontage));
  areas.forEach((sheet, i) => {
    const m = sheet.mesh(mats.areas[i]);
    if (m) group.add(m);
  });
  const widths = streetWidths(data.r, streets);
  if (streets) {
    const paint = layStreets(
      streets,
      origin,
      Surface,
      Surface === Sheet || Surface === TompaSheet,
      road,
      path,
      mats.paint,
      tileHeight,
    );
    if (paint) group.add(paint);
  }
  if (streets?.cycles?.length || weber) {
    mats.cycle ??= new T.MeshStandardMaterial({
      alphaTest: 0.38,
      roughness: 0.91,
      map: kingStreetAtlas(),
    });
    if (streets?.cycles?.length)
      group.add(
        cyclePrints(streets.cycles, origin, Sheet, tileHeight, mats.cycle!),
      );
    if (weber)
      group.add(
        cyclePrints(
          weberCycles(),
          [0, 0],
          Sheet,
          weberDeck as (x: number, z: number) => number,
          mats.cycle!,
        ),
      );
  }
  const ribbons = farmersMarketLanes(key, northfieldApproaches(key, data.r));
  for (let i = 0; i < ribbons.length; i++) {
    if (!ribbons[i] || widths?.[i]) continue;
    const [cls, ...flat] = ribbons[i]!;
    if (cls === 9 && northTrackRibbon(data.r[i])) continue;
    const tails = streets?.tails?.[wayID(data.r[i])];
    // The footway follows the Waterloo Spur east of King. Keep the surface
    // heights in the same order as the depth offsets, even at crossings.
    const half = roadWidths[cls] / 2;
    const sheet = cls === 9 ? rail : cls >= 6 ? path : road;
    const height = cls === 9 ? 0.016 : cls >= 6 ? 0.019 : 0.022;
    if (tails) {
      for (const run of tails)
        layRibbon(sheet, key, cls, unpack(run, origin), half, height);
    } else layRibbon(sheet, key, cls, unpack(flat, origin), half, height);
  }
  westStopPad(key, path);
  const host: { details: Detail[] } = { details: [] };
  if (key === "3_5" && streets?.allen)
    allenStation(group, frontage, host.details);
  kingWestShelters(key, group, frontage, host.details);
  if (key === "4_6") hospitalStation(group, frontage, host.details);
  boardwalkShelters(key, group, frontage, host.details);
  if (key === "-8_7") {
    boardwalkStation(group, frontage, host.details);
    boardwalkPlaza(group, frontage, host.details);
  }
  if (key === "1_2") bauerDrive(group, frontage);
  const blocks = kingFrontage(
    key,
    data,
    group,
    frontage,
    host.details,
    road,
    path,
  );
  if (key === "2_-11" || key === "16_3")
    roadsideShelters(key, group, frontage, host.details);
  for (const [sheet, mat] of [
    [rail, mats.rail],
    [path, mats.path],
    [road, mats.road],
  ] as [Sheet, T.Material][]) {
    const m = sheet.mesh(mat);
    if (m) group.add(m);
  }
  limitWalls(frontage, group);
  const { mesh, edges } = cityBlocks(
    key,
    blocks,
    origin,
    tileHeight,
    mats.building,
  );
  for (const edge of frontage) edges.push(edge);
  if (mesh) group.add(mesh);
  const grove = trees(
    data,
    origin,
    seed,
    models ? limit : 0,
    widths!,
    streets!,
  );
  for (const batch of models ? treeBatches(grove.groups, models) : []) {
    group.add(batch);
    distanceBatches(host, batch, "tree");
  }
  grove.spots.forEach(([x, z, size], i) => {
    const y = grove.heights[i];
    edges.push([x, z, x, z, 0.16 * size, y - 0.2, y + 4 * size]);
  });
  return { group, edges, details: host.details };
}

// Walls without a height end at the top of the model beside them.
function limitWalls(walls: Edge[], group: T.Group) {
  const open = walls.filter((edge) => !(edge[6]! < 300));
  if (!open.length) return;
  const cells = new Map<number, Set<number>>();
  const tops = open.map(() => -Infinity);
  open.forEach(([x0, z0, x1, z1], i) => {
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2) || 1;
    for (let k = 0; k <= n; k++) {
      const x = Math.floor((x0 + ((x1 - x0) * k) / n) / 4),
        z = Math.floor((z0 + ((z1 - z0) * k) / n) / 4);
      for (let a = x - 1; a <= x + 1; a++)
        for (let c = z - 1; c <= z + 1; c++) {
          const key = a * 65536 + c;
          if (!cells.has(key)) cells.set(key, new Set());
          cells.get(key)!.add(i);
        }
    }
  });
  const v = new T.Vector3();
  group.updateMatrixWorld(true);
  group.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const p = o.geometry.attributes.position;
    for (let j = 0; j < p.count; j++) {
      v.fromBufferAttribute(p, j).applyMatrix4(o.matrixWorld);
      const near = cells.get(Math.floor(v.x / 4) * 65536 + Math.floor(v.z / 4));
      if (!near) continue;
      for (const i of near) {
        if (v.y <= tops[i]) continue;
        const [x0, z0, x1, z1] = open[i];
        const dx = x1 - x0,
          dz = z1 - z0;
        const t = T.MathUtils.clamp(
          ((v.x - x0) * dx + (v.z - z0) * dz) / (dx * dx + dz * dz || 1),
          0,
          1,
        );
        if (Math.hypot(v.x - x0 - dx * t, v.z - z0 - dz * t) < 0.6)
          tops[i] = v.y;
      }
    }
  });
  open.forEach((edge, i) => {
    edge[4] ??= 0.04;
    edge[5] ??= -0.2;
    edge[6] = Math.max(tops[i], edge[5] + 2.2);
  });
}

// The grass beyond the campus ground, which ends at 1400 m.
export function outskirts() {
  const [x0, z0, x1, z1] = cityExtent.map((v, i) => v + (i < 2 ? -900 : 900));
  const shape = new T.Shape([
    new T.Vector2(x0, z0),
    new T.Vector2(x1, z0),
    new T.Vector2(x1, z1),
    new T.Vector2(x0, z1),
  ]);
  shape.holes.push(
    new T.Path([
      new T.Vector2(-1400, -1400),
      new T.Vector2(-1400, -1000),
      new T.Vector2(-1600, -1000),
      new T.Vector2(-1600, -400),
      new T.Vector2(-1400, -400),
      new T.Vector2(-1400, 1400),
      new T.Vector2(1400, 1400),
      new T.Vector2(1400, -1400),
    ]),
    new T.Path(athleticCut.map(([x, z]) => new T.Vector2(x, z))),
    new T.Path(philsCut.map(([x, z]) => new T.Vector2(x, z))),
    new T.Path(northfieldCut.map(([x, z]) => new T.Vector2(x, z))),
    ...harperSkateCuts.map(
      (ring) => new T.Path(ring.map(([x, z]) => new T.Vector2(x, z))),
    ),
  );
  const g = new T.ShapeGeometry(shape);
  g.rotateX(Math.PI / 2);
  const p = g.attributes.position,
    uv = g.attributes.uv,
    scale: number = textures.grass.userData.scale;
  for (let i = 0; i < p.count; i++) {
    p.setY(i, -0.018);
    uv.setXY(i, p.getX(i) / scale, p.getZ(i) / scale);
  }
  g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) g.index!.array.reverse();
  g.computeVertexNormals();
  const m = new T.Mesh(g, textures.grass);
  m.receiveShadow = true;
  m.name = "City outskirts";
  return m;
}

// A part of the town around the player. The map draws `chart`.
interface Tile {
  key: string;
  group: T.Group | null;
  edges: ReturnType<Walls["add"]>[];
  dropped: boolean;
  details?: ReturnType<typeof buildCityTile>["details"];
  origin?: number[];
  chart?: HTMLCanvasElement;
}

export function city(
  scene: T.Scene,
  walls: Walls,
  {
    mobile = false,
    trees: models,
  }: { mobile?: boolean; trees: [...GLTF[], FontFaceSet] } = {} as {
    trees: [...GLTF[], FontFaceSet];
  },
) {
  const root = new T.Group();
  root.name = "City";
  scene.add(root);
  root.add(outskirts());
  const tiles = new Map<string, Tile>();
  let known: Set<string> | null = null,
    version = "",
    last: number[] | null = null;
  const ready = fetch(asset("/city/index.json"))
    .then((r) => r.json())
    .then((index: { v: string; tiles: string[] }) => {
      version = index.v;
      known = new Set(index.tiles);
    })
    .catch(() => (known = new Set()));
  const scale = mobile ? 0.8 : 1;
  // Fetch freely, but build at most one tile a frame so walking into a
  // new district does not stall the game.
  const waiting: [Tile, CityTile, StreetTile][] = [];
  async function load(key: string) {
    const tile: Tile = { key, group: null, edges: [], dropped: false };
    tiles.set(key, tile);
    try {
      const [data, streets] = await Promise.all([
        fetch(`/city/t/${key}.json?v=${version}`).then((r): Promise<CityTile> =>
          r.json(),
        ),
        conestogaPaving(key, streetTile(key)),
      ]);
      if (!tile.dropped) waiting.push([tile, data, streets]);
    } catch {
      tiles.delete(key);
    }
  }
  function settle([tile, raw, streets]: [Tile, CityTile, StreetTile]) {
    const data = parkTile(tile.key, raw);
    const { group, edges, details } = buildCityTile(
      tile.key,
      data,
      mobile ? 400 : 1400,
      models,
      streets,
    );
    tile.group = group;
    tile.details = details;
    tile.origin = tile.key.split("_").map((n) => +n * tileSize);
    tile.chart = chart(data, tile.origin, mobile ? 256 : 512);
    group.updateMatrixWorld = updateVisibleBranches;
    root.add(group);
    tile.edges = edges.map(
      ([x0, z0, x1, z1, r = 0.04, foot = -0.2, ceiling = 300]) =>
        walls.between(foot, ceiling).add([x0, z0], [x1, z1], r),
    );
  }
  function drop(tile: Tile) {
    tile.dropped = true;
    tiles.delete(tile.key);
    for (const edge of tile.edges) walls.remove(edge);
    if (!tile.group) return;
    tile.group.removeFromParent();
    tile.group.traverse((o: SceneMesh) => {
      if (o.isInstancedMesh) o.dispose();
      else o.geometry?.dispose();
    });
  }
  function update(x: number, z: number) {
    for (let i = waiting.length - 1; i >= 0; i--)
      if (waiting[i][0].dropped) waiting.splice(i, 1);
    if (waiting.length) {
      const near = (t: Tile) => {
        const [i, j] = t.key.split("_").map(Number);
        return Math.hypot((i + 0.5) * tileSize - x, (j + 0.5) * tileSize - z);
      };
      waiting.sort((a, b) => near(b[0]) - near(a[0]));
      settle(waiting.pop()!);
    }
    if (!known || (last && Math.hypot(x - last[0], z - last[1]) < 40)) return;
    last = [x, z];
    const gap = (i: number, j: number) =>
      Math.hypot(
        Math.max(0, i * tileSize - x, x - (i + 1) * tileSize),
        Math.max(0, j * tileSize - z, z - (j + 1) * tileSize),
      );
    const r = Math.ceil((reach.load * scale) / tileSize) + 1,
      ci = Math.floor(x / tileSize),
      cj = Math.floor(z / tileSize);
    for (let i = ci - r; i <= ci + r; i++)
      for (let j = cj - r; j <= cj + r; j++) {
        const key = i + "_" + j;
        if (known.has(key) && !tiles.has(key) && gap(i, j) < reach.load * scale)
          load(key);
      }
    for (const tile of [...tiles.values()]) {
      const [i, j] = tile.key.split("_").map(Number);
      if (gap(i, j) > reach.drop * scale) drop(tile);
    }
  }
  // The map can look across town without creating distant meshes, trees,
  // and collision bodies. Keep the 3D stream centred on the player.
  async function chartAt(key: string) {
    await ready;
    if (!known!.has(key)) return;
    const tile = tiles.get(key);
    if (tile?.chart) return tile.chart;
    const raw: CityTile = await (
      await fetch(`/city/t/${key}.json?v=${version}`)
    ).json();
    const origin = key.split("_").map((n) => +n * tileSize);
    return chart(parkTile(key, raw), origin, mobile ? 256 : 512);
  }
  function detail(pos: T.Vector3, phone: boolean) {
    for (const tile of tiles.values())
      for (const select of tile.details ?? []) select(pos, phone);
  }
  return { root, update, tiles, chartAt, detail };
}
