// Construct the real scene and collider tables in Node without a renderer.
// Give the sign painters an empty canvas. Only its dimensions are meaningful
// here. Never use this fixture to check lettering, pixels or visual quality.

import type { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { existsSync, readFileSync } from "node:fs";
import { Texture, TextureLoader } from "three";
import type { Group } from "three";
import type {
  CityTile,
  SceneMesh,
  StreetTile,
  TownTile,
} from "../src/types.ts";
import { campusPlan } from "../src/footprints.ts";

export async function offlineWorld({
  withBuildings = false,
  withCars = false,
  withTown = true,
  withTrees = false,
  cityArea,
}: {
  withBuildings?: boolean | string[];
  withCars?: boolean;
  withTown?: boolean;
  withTrees?: boolean;
  cityArea?: number[];
} = {}) {
  const context = new Proxy(
    { measureText: (s: string) => ({ width: s.length * 10 }) },
    {
      get: (target, prop: string) =>
        target[prop as keyof typeof target] ?? (() => context),
    },
  );
  const originalSelf = globalThis.self;
  const original = TextureLoader.prototype.load;
  globalThis.document = {
    createElement: () => ({ getContext: () => context }),
  } as unknown as Document;
  globalThis.Path2D = function () {
    return context;
  } as unknown as typeof Path2D;
  TextureLoader.prototype.load = function (url: string) {
    const map = new Texture();
    map.name = url;
    return map;
  } as unknown as typeof original;
  try {
    const { prepare, textures } = await import("../src/build.ts");
    prepare();
    const { outdoors } = await import("../src/grounds.ts");
    const { installMath } = await import("../src/math.ts");
    const { installCampusLifts } = await import("../src/campus-lifts.ts");
    const { installLibrary } = await import("../src/library.ts");
    const { installStudent } = await import("../src/student-centre.ts");
    const { installPAC } = await import("../src/pac-hall.ts");
    const { installDoors } = await import("../src/doors.ts");
    const file = new URL("../public/campus.json", import.meta.url);
    const campus = campusPlan(
      JSON.parse(readFileSync(file) as unknown as string),
    );
    const world = outdoors(campus, { city: !!cityArea });
    const trees = campus.trees.map(([x, z]) => [x, z]);
    if (cityArea) {
      const { buildCityTile, outskirts } = await import("../src/city.ts");
      const { mergeMallPaving } = await import("../src/conestoga-city.ts");
      const { parkTile } = await import("../src/park-city.ts");
      const { tileSize } = await import("../src/city-plan.ts");
      const [x0, z0, x1, z1] = cityArea;
      if (x0 < -1400 || z0 < -1400 || x1 > 1400 || z1 > 1400)
        world.group.add(outskirts());
      const json = <V>(file: string | URL): V =>
        JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
      const streets = new Set(json<string[]>("../src/street-tiles.json"));
      for (const key of json<{ tiles: string[] }>("../public/city/index.json")
        .tiles) {
        const [x, z] = key.split("_").map((n) => +n * tileSize);
        if (x > x1 || z > z1 || x + tileSize < x0 || z + tileSize < z0)
          continue;
        const raw = parkTile(
          key,
          json<CityTile>(`../public/city/t/${key}.json`),
        );
        const detail = streets.has(key)
          ? json<StreetTile>(`../public/city/streets/${key}.json`)
          : undefined;
        const mall = new URL(
          `../public/city/conestoga/${key}.json`,
          import.meta.url,
        );
        const roads = existsSync(mall)
          ? mergeMallPaving(detail!, json<StreetTile>(mall))
          : detail;
        const tile = buildCityTile(
          key,
          raw,
          withTrees ? 1400 : 0,
          withTrees ? [] : null,
          roads,
          withTown
            ? json<TownTile>(`../public/city/town/${key}.json`)
            : undefined,
        );
        world.group.add(tile.group);
        for (const [x, z] of tile.trees) trees.push([x, z]);
        for (const [
          a,
          b,
          c,
          d,
          r = 0.04,
          bottom = -0.2,
          top = 300,
        ] of tile.edges)
          world.walls.between(bottom, top).add([a, b], [c, d], r);
      }
    }
    const mathHall = installMath(world);
    const library = installLibrary(world);
    const elevators = installCampusLifts(world, library);
    installStudent(world);
    const athletics = installPAC(world);
    for (const { group } of athletics.areas) group.visible = true;
    const doors = installDoors(world);
    if (withBuildings || withCars) {
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
      const { MeshoptDecoder } =
        await import("three/addons/libs/meshopt_decoder.module.js");
      const { loadModels, models } = await import("../src/models.ts");
      const parser = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      globalThis.self = globalThis as unknown as typeof self;
      parser.setKTX2Loader({
        load: (_: string, done: (texture: Texture) => void) =>
          done(new Texture()),
      } as KTX2Loader);
      const loader = {
        loadAsync(path: string) {
          const buf = readFileSync(
            new URL("../public" + path, import.meta.url),
          );
          return parser
            .parseAsync(
              buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length),
              "",
            )
            .then((model) => {
              // Retain the Blender slot names for offline sightline checks.
              model.scene.traverse((o) => {
                if (o.isMesh) o.userData.surface = o.material.name;
              });
              return model;
            });
        },
      };
      if (withCars) {
        const { garage } = await import("../src/garage.ts");
        const { dress } = await import("../src/set-dressing.ts");
        world.fleet = garage(world, textures.contact);
        dress(
          world,
          await Promise.all(
            ["city-bicycle", "family-sedan-v1", "suv-v1", "hazel-shrub"].map(
              (name) => loader.loadAsync("/art/" + name + ".glb"),
            ),
          ),
        );
      }
      const subset = !withBuildings
        ? {}
        : Array.isArray(withBuildings)
          ? Object.fromEntries(
              withBuildings.map((id) => [
                id,
                models[id as keyof typeof models],
              ]),
            )
          : models;
      if (subset.PAC) {
        const { pacMillwork } = await import("../src/pac-service.ts");
        const { poolDetail } = await import("../src/pac-pool.ts");
        const { exerciseKits } = await import("../src/fitness-gear.ts");
        const { arenaDetail } = await import("../src/pac-court.ts");
        for (const item of [
          pacMillwork,
          arenaDetail,
          poolDetail,
          ...exerciseKits,
        ]) {
          const file = await loader.loadAsync("/art/" + item.file + ".glb");
          const model = item.install(
            file.scene as unknown as SceneMesh & Group,
          );
          // High bays, stands and equipment occlude baked light without
          // adding these casters to the moving sun shadow on the phone.
          model.traverse((o) => {
            if (
              o.isMesh &&
              !o.material.transparent &&
              !(o.material.emissiveIntensity > 1.1)
            )
              o.castShadow = true;
          });
          world.group.add(model);
        }
      }
      if (subset.DC) {
        const { barDetail } = await import("../src/davis-counter.ts");
        const bar = await loader.loadAsync("/art/" + barDetail.file + ".glb");
        world.group.add(barDetail.install(bar.scene));
      }
      if (subset.MC)
        mathHall.furnish(await loader.loadAsync("/art/comfy-chair.glb"));
      if (withBuildings)
        world.group.add(
          ...(await loadModels(loader, subset, { hasDistant: true })),
        );
    }
    return {
      world,
      doors,
      textures,
      library,
      elevators,
      trees,
      ...elevators.cars,
    };
  } finally {
    if (originalSelf === undefined)
      delete (globalThis as Partial<typeof globalThis>).self;
    else globalThis.self = originalSelf;
    delete (globalThis as Partial<typeof globalThis>).document;
    delete (globalThis as Partial<typeof globalThis>).Path2D;
    TextureLoader.prototype.load = original;
  }
}
