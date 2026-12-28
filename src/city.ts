import { victoriaRail } from "./victoria-rail.ts";
import { victoriaStreet, victoriaTrees } from "./victoria-street.ts";
import { victoriaBridge } from "./victoria-bridge.ts";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type {
  SceneMesh,
  CityTile,
  Detail,
  Edge,
  GroundSheet,
  StreetTile,
  TownTile,
} from "./types.ts";
import type { Walls } from "./motion.ts";
import { rtCommunityGround } from "./rt-community-city.ts";
import { updateVisibleBranches } from "./render-budget.ts";
import {
  cyclePrints,
  groundIndices,
  layStreets,
  streetTile,
  streetWidths,
} from "./city-streets.ts";
import { layTown, townTile } from "./town.ts";
import { townThings } from "./town-things.ts";
import { groundY } from "./ground-height.ts";
import { boardwalkTile } from "./boardwalk-city.ts";
import { allenStation } from "./allen-station.ts";
import { kingWestShelters } from "./king-west-shelters.ts";
import { hospitalStation } from "./hospital-station.ts";
import { hospitalWire, kciWire } from "./hospital-wire.ts";
import { allenWire } from "./allen-wire.ts";
import { ionWayfinding } from "./ion-uptown-finish.ts";
import { boardwalkStation } from "./boardwalk-station.ts";
import { boardwalkShelters } from "./boardwalk-shelters.ts";
import { boardwalkPlaza } from "./boardwalk-plaza.ts";
import { boardwalkPlazaTile } from "./boardwalk-plaza-plan.ts";
import { cityLayout } from "./city-layout.ts";
import { northTrackRibbon } from "./ion-north-track-city.ts";
import { philsCut } from "./phils.ts";
import { athleticCut } from "./athletic-complex.ts";
import { surveyLimit } from "./university-grade.ts";
import * as T from "three";
import { asset } from "./asset.ts";
import { cityBlocks, cityBuildingMaterial } from "./city-buildings.ts";
import { weberRail, weberRailRoads, weberRailTracks } from "./weber-rail.ts";
import { weberVerge } from "./weber-verge.ts";
import { weberZion } from "./weber-zion.ts";
import { weberDeck } from "./weber-bridge.ts";
import { weberBridge, weberCycles } from "./weber-bridge-mesh.ts";
import { bauerDrive } from "./bauer-drive.ts";
import { noeckerDrives } from "./noecker.ts";
import { marshallDrives } from "./marshall.ts";
import { weberHouseDrives } from "./weber-houses.ts";
import { weberCorridor } from "./weber-corridor.ts";
import { weberStreet } from "./weber-street.ts";
import { lodgeStreet, lodgeTrees } from "./lodge-street.ts";
import { kitchenerStreets } from "./kitchener-streets.ts";
import { weberSignals } from "./weber-utilities.ts";
import { kingFrontage } from "./king-frontage.ts";
import { lincolnRoad, lincolnTrees, poolClearance } from "./lincoln-road.ts";
import { clearLots, placeLots } from "./lots.ts";
import { roadsideShelters } from "./grt-market.ts";
import { westStopPad } from "./grt-west-pads.ts";
import { westRoadOutline } from "./grt-west-paving.ts";
import { texture, kingStreetAtlas, textures } from "./build.ts";
import { tileSize, roadWidths, wayID } from "./city-plan.ts";
import { lakeGrade } from "./clv-grade.ts";
import { tompaSheet } from "./hagey-tompa.ts";
import { villageSheet } from "./clv-city.ts";
import { conestogaPaving } from "./conestoga-city.ts";
import { cityExtent } from "./city-extent.ts";
import { eastGrade } from "./east-grade.ts";
import { columbiaNorth, columbiaEnd } from "./columbia-ties.ts";
import { columbiaStart } from "./columbia-west-grade.ts";
import { drape } from "./paving.ts";
import { offsetLine } from "./ring-paving.ts";
import { kingHighway } from "./king-highway-mesh.ts";
import { harperSkateCuts } from "./harper-skate-grade.ts";
import { northfieldCut } from "./northfield-bridge.ts";
import { farmersMarketLanes } from "./farmers-market-grounds.ts";
import { northfieldApproaches } from "./northfield-bridge-city.ts";
import { northfieldBridge } from "./northfield-bridge-mesh.ts";
import { parkTile } from "./park-city.ts";
import { parkGrade } from "./park-grade.ts";
import { viewDistance } from "./graphics.ts";
import { addTreeViews } from "./tree-views.ts";
import { treeBatches } from "./grounds-trees.ts";
import { cityTrees, unpack } from "./city-trees.ts";
import { distanceBatches } from "./detail.ts";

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
  override polygon(outline: number[][], height: number) {
    if (touchesSlope(outline)) drape(this, outline, height);
    else super.polygon(outline, height);
  }
  override ribbon(line: number[][], half: number, y: number) {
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
  models: GLTF[] | null | undefined,
  streets?: StreetTile,
  town?: TownTile,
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
  const even = Surface === Sheet || Surface === TompaSheet;
  if (streets && town?.wrong) {
    const wrong = new Set(town.wrong);
    streets = {
      ...streets,
      surfaces: streets.surfaces!.map((polys, i) =>
        i === 5 ? polys.filter((_, j) => !wrong.has(j)) : polys,
      ),
    };
  }
  if (town) {
    town = weberRailTracks(key, town);
    const laid = layTown(
      noeckerDrives(key, marshallDrives(key, weberHouseDrives(key, town))),
      origin,
      Surface,
      even,
      road,
      path,
      mats.paint,
    );
    if (laid) group.add(laid);
  }
  if (streets) {
    const paint = layStreets(
      streets,
      origin,
      Surface,
      even,
      road,
      path,
      mats.paint,
      tileHeight,
    );
    if (paint) group.add(paint);
  }
  if (streets?.cycles?.length || town?.cycles?.length || weber) {
    mats.cycle ??= new T.MeshStandardMaterial({
      alphaTest: 0.38,
      roughness: 0.91,
      map: kingStreetAtlas(),
    });
    if (streets?.cycles?.length)
      group.add(
        cyclePrints(streets.cycles, origin, Sheet, tileHeight, mats.cycle),
      );
    if (town?.cycles?.length)
      group.add(
        cyclePrints(town.cycles, origin, Sheet, tileHeight, mats.cycle),
      );
    if (weber)
      group.add(
        cyclePrints(
          weberCycles(),
          [0, 0],
          Sheet,
          (x, z) => weberDeck(x, z)!,
          mats.cycle,
        ),
      );
  }
  const ribbons = weberRailRoads(
    key,
    farmersMarketLanes(key, northfieldApproaches(key, data.r)),
  );
  const paved = new Set(town?.ways);
  for (let i = 0; i < ribbons.length; i++) {
    if (!ribbons[i] || widths?.[i] || paved.has(wayID(data.r[i]))) continue;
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
  if (key === "23_8") victoriaBridge(group, frontage);
  const host: { details: Detail[] } = { details: [] };
  weberRail(key, group, frontage, host.details);
  weberZion(key, group, frontage);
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
  victoriaRail(key, group, frontage, host.details);
  const fronts = kingFrontage(
    key,
    data,
    group,
    frontage,
    host.details,
    road,
    path,
  );
  const { blocks, modeled: weberLots } = weberStreet(
    key,
    fronts,
    group,
    frontage,
    host.details,
    road,
  );
  const modeled = lincolnRoad(
    key,
    blocks,
    weberLots,
    group,
    frontage,
    host.details,
    path,
  );
  const lodge = lodgeStreet(
    key,
    blocks,
    group,
    frontage,
    host.details,
    road,
    modeled,
  );
  const properties = town?.houses
    ? { ...blocks, b: [...blocks.b, ...town.houses] }
    : blocks;
  const frontsModeled = lodge?.modeled ?? modeled;
  const kitchener = kitchenerStreets(
    key,
    properties,
    frontsModeled,
    group,
    frontage,
    host.details,
    path,
    road,
  );
  const victoria = victoriaStreet(
    key,
    properties,
    group,
    frontage,
    host.details,
    road,
    kitchener?.modeled ?? frontsModeled,
    path,
  );
  if (key === "2_-11" || key === "16_3")
    roadsideShelters(key, group, frontage, host.details);
  for (const [sheet, mat] of [
    [rail, mats.rail],
    [path, mats.path],
    [road, mats.road],
  ] satisfies [Sheet, T.Material][]) {
    const m = sheet.mesh(mat);
    if (m) group.add(m);
  }
  limitWalls(frontage, group);
  const corridor = weberCorridor(key, group, frontage, host.details);
  const { mesh, edges, lots } = cityBlocks(
    key,
    properties,
    origin,
    tileHeight,
    mats.building,
    town?.homes,
    victoria?.modeled ?? kitchener?.modeled ?? frontsModeled,
    kitchener && corridor
      ? (id, plan) => kitchener.facade(id, plan) ?? corridor.facade(id, plan)
      : (kitchener?.facade ?? corridor?.facade),
  );
  corridor?.finish();
  kitchener?.finish(edges);
  lodge?.walls(edges);
  victoria?.walls(edges);
  if (town?.things) {
    const things = townThings(weberSignals(key, town), origin, groundY);
    group.add(things.group);
    for (const edge of things.edges) edges.push(edge);
  }
  for (const edge of frontage) edges.push(edge);
  if (mesh) group.add(mesh);
  const grove = cityTrees(
    poolClearance(key, data),
    origin,
    seed,
    models ? limit : 0,
    widths,
    streets,
    victoriaTrees(
      origin,
      weberVerge(key, origin, lodgeTrees(key, origin, lincolnTrees(key, town))),
    ),
  );
  if (models?.length) addTreeViews(group, grove.groups);
  for (const batch of models?.length ? treeBatches(grove.groups, models) : []) {
    group.add(batch);
    distanceBatches(host, batch, "tree");
  }
  grove.spots.forEach(([x, z, size], i) => {
    const y = grove.heights[i];
    edges.push([x, z, x, z, 0.16 * size, y - 0.2, y + 4 * size]);
  });
  return { group, edges, lots, details: host.details, trees: grove.spots };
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

// Told about each part of the town that comes and goes.
export interface TileEvents {
  built?(group: T.Group, edges: Tile["edges"]): void;
  dropped?(group: T.Group, edges: Tile["edges"]): void;
}

export function city(
  scene: T.Scene,
  walls: Walls,
  { mobile = false, trees: models }: { mobile?: boolean; trees?: GLTF[] } = {},
) {
  const root = new T.Group();
  root.name = "City";
  scene.add(root);
  root.add(outskirts());
  const tiles = new Map<string, Tile>(),
    on: TileEvents = {};
  let known: Set<string> | null = null,
    version = "",
    townVersion = "",
    last: number[] | null = null;
  const ready = fetch(asset("/city/index.json"))
    .then((r) => r.json())
    .then((index: { v: string; town?: string; tiles: string[] }) => {
      version = index.v;
      townVersion = index.town ?? "";
      known = new Set(index.tiles);
    })
    .catch(() => (known = new Set()));
  const scale = mobile ? 0.8 : 1;
  // Fetch freely, but build at most one tile a frame so walking into a
  // new district does not stall the game.
  const waiting: [Tile, CityTile, StreetTile, TownTile | undefined][] = [];
  async function load(key: string) {
    const tile: Tile = { key, group: null, edges: [], dropped: false };
    tiles.set(key, tile);
    try {
      const [data, streets, town] = await Promise.all([
        fetch(`/city/t/${key}.json?v=${version}`).then((r): Promise<CityTile> =>
          r.json(),
        ),
        conestogaPaving(key, streetTile(key)),
        townTile(key, townVersion),
      ]);
      if (!tile.dropped) waiting.push([tile, data, streets, town]);
    } catch {
      if (!tile.dropped) tiles.delete(key);
    }
  }
  function settle([tile, raw, streets, town]: (typeof waiting)[number]) {
    const data = parkTile(tile.key, raw);
    const { group, edges, lots, details } = buildCityTile(
      tile.key,
      data,
      mobile ? 400 : 1400,
      models,
      streets,
      town,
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
    placeLots(tile.key, lots);
    on.built?.(group, tile.edges);
  }
  function drop(tile: Tile) {
    tile.dropped = true;
    tiles.delete(tile.key);
    for (const edge of tile.edges) walls.remove(edge);
    clearLots(tile.key);
    if (!tile.group) return;
    on.dropped?.(tile.group, tile.edges);
    tile.group.removeFromParent();
    tile.group.traverse((o: SceneMesh) => {
      if (o.isInstancedMesh) o.dispose();
      else o.geometry?.dispose();
    });
  }
  const range = reach.load * scale;
  const lead = Math.max(0, viewDistance + 96 - range);
  function update(x: number, z: number) {
    const moved = last ? Math.hypot(x - last[0], z - last[1]) : Infinity;
    if (!waiting.length && moved < 20) return;
    const gap = (i: number, j: number, px = x, pz = z) =>
      Math.hypot(
        Math.max(0, i * tileSize - px, px - (i + 1) * tileSize),
        Math.max(0, j * tileSize - pz, pz - (j + 1) * tileSize),
      );
    const distance = (tile: Tile) => {
      const [i, j] = tile.key.split("_").map(Number);
      return gap(i, j);
    };
    if (known && moved >= 20) {
      // On medium the stream barely clears the horizon. Fetch the next
      // blocks ahead of travel without widening the whole loaded ring.
      const ahead = last && moved < 100 ? lead / moved : 0;
      const px = x + (last ? (x - last[0]) * ahead : 0);
      const pz = z + (last ? (z - last[1]) * ahead : 0);
      last = [x, z];
      const r = Math.ceil((range + lead) / tileSize) + 1,
        ci = Math.floor(x / tileSize),
        cj = Math.floor(z / tileSize);
      for (let i = ci - r; i <= ci + r; i++)
        for (let j = cj - r; j <= cj + r; j++) {
          const key = i + "_" + j;
          if (!known.has(key) || tiles.has(key)) continue;
          if (gap(i, j) < range || (ahead && gap(i, j, px, pz) < range))
            void load(key);
        }
      for (const tile of tiles.values())
        if (distance(tile) > reach.drop * scale) drop(tile);
    }
    for (let i = waiting.length - 1; i >= 0; i--)
      if (waiting[i][0].dropped) waiting.splice(i, 1);
    if (waiting.length) {
      waiting.sort((a, b) => distance(b[0]) - distance(a[0]));
      settle(waiting.pop()!);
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
  return { root, update, tiles, chartAt, detail, on };
}
