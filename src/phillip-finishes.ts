import type { SceneMesh } from "./types.ts";
import type { CanvasTexture } from "three";
import { canvas, textures } from "./build.ts";

// The four window types share one small atlas. Each outline in the tower
// model has a projecting sill and four real returns. The glazing bars,
// flyscreens and roller shades are too fine to warrant additional meshes.
let sashes: CanvasTexture;
// On a typical floor the narrow outer casement has its own opening sash.
// Two pairs share the wide punched openings. Above the lobby the much
// taller strip has narrow sidelights, opaque spandrels and return air.
function suiteLights() {
  return canvas(512, 512, (g) => {
    const shades = [
      [0, 64],
      [18, 109],
      [91, 91],
      [38, 43],
      [36, 88],
      [0, 0],
      [19, 116],
      [27, 30],
      [71, 33, 7, 7],
      [0, 3, 92, 81],
      [14, 21, 82, 107],
      [87, 87, 9, 9],
      [24, 4],
      [97, 20],
      [0, 4, 40, 13],
      [82, 50, 94, 0],
    ];
    function paint(
      c: string | CanvasGradient,
      x: number,
      y: number,
      w: number,
      h: number,
    ) {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    }
    shades.forEach((stops, id) => {
      g.save();
      g.translate((id % 4) * 128, Math.floor(id / 4) * 128);
      const wide = stops.length === 4;
      const gallery = id >= 14;
      const rails = gallery ? [22, 61, 86] : wide ? [23, 64, 105] : [45];
      const bar = wide ? 2.3 : 4;
      paint("#424b53", 0, 0, 128, 128);
      const edge = [5, ...rails, 123];
      stops.forEach((stop, i) => {
        const l = edge[i];
        const w = edge[i + 1] - l;
        const reflect = g.createLinearGradient(l, 5, l + 8, 123);
        reflect.addColorStop(0, "#394f61");
        reflect.addColorStop(0.48, (i + id) % 3 ? "#586f7a" : "#3a5468");
        reflect.addColorStop(1, "#354550");
        paint(reflect, l, 5, w, 118);
        if (stop > 5) {
          paint(i % 2 ? "#a4abae" : "#939fa6", l, 5, w, stop - 5);
          for (let y = 8; y < stop; y += 3) paint("#49555e33", l, y, w, 1);
          paint("#c1c6c5", l, stop - 1, w, 1);
          paint("#2c3d47", l, stop, w, 1.5);
        }
        // The second light in selected mechanical bays includes a grille.
        if (gallery && id === 15 && i === 1) {
          paint("#393d40", l, 62, w, 32);
          for (let y = 66; y < 93; y += 4) paint("#acb3b5", l, y, w, 2);
        }
        paint("#242e3f90", l, 6, w, 3);
        if (i === 0 || (i === 3 && !gallery)) {
          paint("#2c3845", l + 1, 65, w - 2, 3);
          paint("#d4d4cb", l + 1, 64, w - 2, 2);
          paint("#171f28", l + w / 2 - 2, 84, 5, 3);
        }
      });
      for (const x of edge) {
        paint("#232e36", x - bar / 2 - 1, 4, bar + 2.5, 120);
        paint("#a6aeb2", x - bar / 2, 4, bar, 120);
        paint("#e0e2df", x - bar / 2, 4, 0.8, 120);
      }
      for (const y of id >= 12 ? [4, 60, 92, 121] : [4, 88, 121]) {
        paint("#354049", 4, y - 1, 120, 6);
        paint("#b0b8bd", 4, y, 120, 3);
        paint("#e1e3dc", 4, y, 120, 0.8);
      }
      g.restore();
    });
  });
}

const coats: Record<string, number[]> = {
  "Warm white precast": [2.6, 2.45, 2.25],
  "Oat precast": [2.027, 1.809, 1.574],
  "Pier shadow": [1.47, 1.326, 1.184],
  "Cream return": [2.155, 2.044, 1.827],
};
export function phillipFinish(o: SceneMesh, name: string) {
  if (name === "Phillip windows") {
    if (!sashes) {
      sashes = suiteLights();
      sashes.flipY = false;
      // The towers stream independently, but every suite uses this atlas.
      sashes.userData.sharedCampus = true;
    }
    o.material.color.set(0xffffff);
    o.material.map = sashes;
    o.material.envMapIntensity = 0.92;
    o.material.metalness = 0.21;
    o.material.roughness = 0.26;
  } else if (name === "Copper elm soffit") {
    const m = textures.wood.clone();
    m.color.setRGB(1.34, 0.793, 0.535);
    m.normalScale.setScalar(0.081);
    m.roughness = 0.57;
    o.material = m;
  } else if (coats[name]) {
    const m = textures.pebbled.clone();
    m.color.setRGB(...(coats[name] as [number, number, number]));
    m.normalScale.setScalar(0.097);
    m.roughness = 0.864;
    o.material = m;
  }
}
