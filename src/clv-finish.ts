import type { SceneMesh } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import { DoubleSide, RepeatWrapping } from "three";
import { facade } from "./clv-facades.ts";
import { canvas } from "./build.ts";

// The little fabric flags use a single sheet. Draw the fields, crosses and
// roundels at texture resolution to keep each pennant a single quadrilateral.
function nations(g: CanvasRenderingContext2D) {
  const r = "#bd3540",
    w = "#f5efe2",
    b = "#1e4b83",
    y = "#f5bd2c";
  const k = "#222427",
    v = "#137759",
    o = "#e98428",
    sky = "#43a6cc";
  const fields = [
    [r, w, r],
    [b, w, r],
    [v, w, r],
    [v, w, o],
    [k, y, r],
    [b, y, r],
    [v, w, v],
    [r, y, v],
    [r, w],
    [w, r],
    [k, r, y],
    [r, w, b],
    [y, v, r],
    [r, w, r],
    [sky, w, sky],
    [b, y],
    [b, y],
    [r, w],
    [w, b],
    [w, r],
    [r, b, w],
    [b, r, w],
    [w, r, b],
    [b, w],
    [w, r],
    [v, r],
    [sky, y],
    [r, w],
    [r, w],
    [r, w],
    [b, y],
    [w, b],
  ];
  fields.forEach((colours, i) => {
    g.save();
    g.translate((i % 8) * 128, Math.floor(i / 8) * 84);
    const [base, mark] = colours;
    if (i < 16) {
      colours.forEach((colour, j) => {
        g.fillStyle = colour;
        const length = (i < 8 ? 128 : 84) / colours.length;
        if (i < 8) g.fillRect(j * length, 0, length + 0.5, 84);
        else g.fillRect(0, j * length, 128, length + 0.5);
      });
    } else {
      g.fillStyle = base;
      g.fillRect(0, 0, 128, 84);
      g.fillStyle = mark;
      if (i < 24) {
        const axis = i === 19 ? 64 : 45;
        const border = colours.length === 3 ? 7 : 0;
        if (border) {
          g.fillStyle = colours[2];
          g.fillRect(axis - 14, 0, 28, 84);
          g.fillRect(0, 28, 128, 28);
        }
        g.fillStyle = mark;
        g.fillRect(axis - 7, 0, 14, 84);
        g.fillRect(0, 35, 128, 14);
      } else if (i === 27) {
        g.fillRect(54, 14, 20, 56);
        g.fillRect(36, 32, 56, 20);
      } else if (i === 28) {
        g.fillRect(0, 27, 128, 30);
      } else if (i === 29) {
        g.fillRect(0, 34, 128, 16);
      } else if (i === 30) {
        g.fillRect(0, 28, 128, 28);
      } else if (i === 31) {
        g.fillRect(0, 28, 128, 28);
        g.fillStyle = r;
        g.fillRect(0, 56, 128, 28);
      } else {
        g.beginPath();
        g.arc(i === 25 ? 58 : 64, 42, 24, 0, 2 * Math.PI);
        g.fill();
      }
    }
    if (i === 0) {
      g.fillStyle = r;
      g.fill(
        new Path2D(
          "M64 17L70 29L76 26L72 42L81 37L79 46L84 47L69 58L65 58L65 68L62 68L62 58L58 58L44 47L49 46L47 37L56 42L52 26L59 29Z",
        ),
      );
    }
    g.restore();
  });
}

function siding(g: CanvasRenderingContext2D) {
  for (let y = 0; y < 512; y += 32) {
    g.fillStyle = "#ded9ce";
    g.fillRect(0, y, 512, 32);
    g.fillStyle = "#a8a398";
    g.fillRect(0, y, 512, 3);
    g.fillStyle = "#bfb7a8";
    g.fillRect(0, y + 3, 512, 4);
    g.fillStyle = "#ebe4d7";
    g.fillRect(0, y + 30, 512, 2);
  }
}

export function finishLakeVillage(
  o: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
) {
  if (!name.startsWith("Village • ")) return;
  const slot = o.material;
  switch (name.slice(10)) {
    case "number plates":
    case "terrace glass":
    case "wood shutters":
    case "mist siding":
    case "shell siding":
    case "green siding":
    case "flax siding":
    case "white boards":
    case "ovolo":
      facade(slot, name.slice(10), textures, siding);
      break;
    case "mottled brick":
      o.material = textures.clay.clone();
      o.material.color.setRGB(1.052, 1.198, 1.334);
      o.material.normalScale.setScalar(0.29);
      break;
    case "slate shingles":
      o.material = textures.shingle.clone();
      o.material.color.setRGB(0.297, 0.766, 1.186);
      o.material.normalScale.setScalar(0.49);
      break;
    case "dusty shingles":
      o.material = textures.shingle.clone();
      o.material.color.setRGB(0.344, 0.807, 1.175);
      o.material.normalScale.setScalar(0.45);
      break;
    case "court concrete":
      o.material = textures.path.clone();
      o.material.color.multiplyScalar(0.882);
      o.material.normalScale.setScalar(0.178);
      break;
    case "worn concrete":
      o.material = textures.path.clone();
      o.material.color.multiplyScalar(0.918);
      break;
    case "wood fibre":
      o.material = textures.humus.clone();
      o.material.color.setRGB(1.739, 1.367, 0.911);
      break;
    case "driveway inlay":
      o.material = textures.pavers.clone();
      o.material.color.setRGB(0.73, 0.624, 0.587);
      break;
    case "claret brick":
      o.material = textures.brick.clone();
      o.material.color.setRGB(0.986, 0.699, 0.582);
      o.material.normalScale.setScalar(0.247);
      break;
    case "sand brick":
      o.material = textures.buff.clone();
      o.material.color.setRGB(1.222, 0.991, 0.832);
      o.material.normalScale.setScalar(0.251);
      break;
    case "umber shingles":
      o.material = textures.shingle.clone();
      o.material.color.setRGB(0.459, 0.664, 0.878);
      o.material.normalScale.setScalar(0.497);
      break;
    case "paths":
      o.material = textures.road.clone();
      o.material.color.multiplyScalar(1.23);
      break;
    case "flags":
      o.material = textures.path.clone();
      o.material.color.multiplyScalar(0.731);
      break;
    case "cedar":
    case "slat screen":
      o.material = textures.wood.clone();
      o.material.color.setRGB(0.834, 0.565, 0.417);
      o.material.normalScale.setScalar(0.25);
      break;
    case "red brick":
      o.material = textures.brick.clone();
      o.material.color.setRGB(1.212, 0.94, 0.796);
      o.material.normalScale.setScalar(0.269);
      break;
    case "brown shingles":
      o.material = textures.shingle.clone();
      o.material.color.setRGB(0.541, 0.794, 1.023);
      o.material.normalScale.setScalar(0.452);
      break;
    case "cast concrete":
    case "sandstone":
      slot.normalMap = textures.pebbled.normalMap;
      slot.normalScale.setScalar(0.319);
      break;
    case "nations":
      slot.map = canvas(1024, 336, nations);
      slot.map.flipY = false;
      slot.color.set(0xffffff);
      slot.side = DoubleSide;
      break;
    case "clapboard":
      slot.map = canvas(512, 512, siding);
      slot.map.wrapS = slot.map.wrapT = RepeatWrapping;
      slot.map.flipY = false;
      slot.color.set(0xf6f0e1);
      break;
    case "oak":
    case "hardwood":
    case "wood floor":
      o.material = textures.wood.clone();
      o.material.color.setRGB(1.257, 0.866, 0.661);
      o.material.normalScale.setScalar(0.151);
      break;
    case "drive":
      o.material = textures.road;
      break;
    case "pavers":
      o.material = textures.pavers;
      break;
    case "walk":
      o.material = textures.path;
      break;
    case "mulch":
      o.material = textures.humus;
      break;
  }
}
