import type { SceneMesh } from "./types.ts";
import type { CanvasTexture, MeshStandardMaterial } from "three";
import { FrontSide, RepeatWrapping } from "three";
import { canvas } from "./build.ts";
import { fieldWall, lettering } from "./cif-art.ts";
import { fieldHouse, ice, lot, maple, warriorField } from "./cif-sports.ts";

function block(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#c2c0b9";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) {
    for (let j = -1; j < 6; j++) {
      const x = ((j + (i % 2) * 0.5) * w) / 6;
      g.fillStyle = (i + 2 * j) % 5 ? "#f3f2ec" : "#efeee9";
      g.fillRect(x + 0.63, (i * h) / 12 + 0.78, w / 6 - 1.25, h / 12 - 1.49);
    }
  }
}

function flutes(g: CanvasRenderingContext2D, w: number, h: number) {
  const color = g.createLinearGradient(0, 0, w / 7, 0);
  for (const [i, c] of [
    [0, "#b3b2ad"],
    [0.086, "#dddddc"],
    [0.125, "#ffffff"],
    [0.44, "#fafafa"],
    [0.53, "#c5c4c0"],
    [0.64, "#d5d4cf"],
    [0.93, "#e2e1de"],
    [1, "#b3b2ad"],
  ] as [number, string][])
    color.addColorStop(i, c);
  g.fillStyle = color;
  for (let i = 0; i < 7; i++) {
    g.fillRect(0, 0, w / 7 + 0.5, h);
    g.translate(w / 7, 0);
  }
}

// All colours and markings are on the original wall or floor geometry.
// The repeats for the fine grain are independent of the court dimensions.
const prints = {
  lettering: [1536, 1536, lettering] as [
    number,
    number,
    (g: CanvasRenderingContext2D, w: number, h: number) => void,
  ],
  "gold wall": [1280, 520, fieldWall] as [
    number,
    number,
    (g: CanvasRenderingContext2D, w: number, h: number) => void,
  ],
  ice: [1536, 672, ice] as [
    number,
    number,
    (g: CanvasRenderingContext2D, w: number, h: number) => void,
  ],
  maple: [1280, 800, maple, "wood", 12, 9, 0.105] as [
    number,
    number,
    (g: CanvasRenderingContext2D, w: number, h: number) => void,
    string,
    number,
    number,
    number,
  ],
  pitch: [1280, 704, fieldHouse, "grass", 52, 28, 0.164] as [
    number,
    number,
    (g: CanvasRenderingContext2D, w: number, h: number) => void,
    string,
    number,
    number,
    number,
  ],
  "home turf": [2048, 1024, warriorField, "grass", 73, 36, 0.175] as [
    number,
    number,
    (g: CanvasRenderingContext2D, w: number, h: number) => void,
    string,
    number,
    number,
    number,
  ],
  parking: [1536, 864, lot, "road", 32, 18, 0.158] as [
    number,
    number,
    (g: CanvasRenderingContext2D, w: number, h: number) => void,
    string,
    number,
    number,
    number,
  ],
  fluted: [224, 8, flutes] as [
    number,
    number,
    (g: CanvasRenderingContext2D, w: number, h: number) => void,
  ],
  "painted block": [384, 384, block, "pebbled", 1, 1, 0.128] as [
    number,
    number,
    (g: CanvasRenderingContext2D, w: number, h: number) => void,
    string,
    number,
    number,
    number,
  ],
};

// The arena, field house and stands stream separately. Share only their
// lettering atlas, until the last material that uses it leaves the cache.
let atlas: CanvasTexture | undefined,
  readers = 0;
function atlasFor(material: MeshStandardMaterial, w: number, h: number) {
  if (!atlas) {
    atlas = canvas(w, h, lettering);
    atlas.userData.sharedCampus = true;
  }
  readers++;
  function release() {
    material.removeEventListener("dispose", release);
    if (--readers) return;
    atlas!.dispose();
    atlas!.image.width = atlas!.image.height = 0;
    atlas = undefined;
  }
  material.addEventListener("dispose", release);
  return atlas;
}

export function finishCif(
  mesh: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
) {
  const label = name.slice(6);
  if (label === "cedar vault" || label === "clay roof") {
    const timber = label === "cedar vault";
    const m = (mesh.material = (
      timber ? textures.wood : textures.shingle
    ).clone());
    m.color.setRGB(
      ...((timber ? [1.31, 1.47, 1.78] : [1.09, 0.981, 0.898]) as [
        number,
        number,
        number,
      ]),
    );
    m.normalScale.setScalar(timber ? 0.168 : 0.26);
    m.side = FrontSide;
    return;
  }
  if (label === "studio mirror") {
    const m = (mesh.material = textures.glass.clone());
    m.color.set(0xacc5c6);
    m.roughness = 0.128;
    m.envMapIntensity = 0.67;
    m.metalness = 0.619;
    return;
  }
  if (label === "blue floor") {
    const m = mesh.material;
    m.color.set(0x66a4bf);
    m.normalMap = textures.pebbled.normalMap;
    m.normalScale.setScalar(0.193);
    m.roughness = 0.561;
    return;
  }
  const key = label === "white fluted" ? "fluted" : label;
  if (!prints[key as keyof typeof prints]) return;
  const [w, h, draw, grain, u, v, strength] =
    prints[key as keyof typeof prints];
  const m = mesh.material;
  m.map = key === "lettering" ? atlasFor(m, w, h) : canvas(w, h, draw);
  m.map.flipY = false;
  if (key === "fluted" || key === "painted block")
    m.map.wrapS = m.map.wrapT = RepeatWrapping;
  m.side = FrontSide;
  if (key !== "fluted") m.color.set(0xffffff);
  if (grain && textures[grain].normalMap) {
    m.normalMap = textures[grain].normalMap.clone();
    m.normalMap.repeat.set(u!, v!);
    m.normalScale.setScalar(strength!);
    if (key !== "painted block") {
      m.aoMap = textures[grain].aoMap!.clone();
      m.aoMap.repeat.set(u!, v!);
      m.aoMapIntensity = 0.38;
    }
    m.addEventListener("dispose", () => {
      m.normalMap!.dispose();
      m.aoMap?.dispose();
    });
  }
}
