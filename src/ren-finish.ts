import type { SceneMesh } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import { DoubleSide, RepeatWrapping } from "three";
import { canvas } from "./build.ts";
import { catalogue } from "./bookcase.ts";

// Thin courses with a broken bond. Replicate the west residence stone across
// the sign pier at the same physical scale as its courses on the lower wall.
function coursing(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  courses: number,
) {
  let seed = 4591;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const depth = h / courses;
  g.fillStyle = "#8c7d70";
  g.fillRect(0, 0, w, h);
  for (let row = 0, y = 0; row < courses; row++, y += depth) {
    const n = Math.round((0.26 * w) / depth) + (row % 2);
    const stagger = random() * depth * 2;
    let x = -stagger;
    for (let i = 0; i < n; i++) {
      const dx =
        i + 1 === n
          ? w - stagger - x
          : Math.min(
              w - stagger - x - (n - i - 1) * depth * 1.94,
              (2.41 + 2.41 * random()) * depth,
            );
      const size = Math.max(0, dx - 1.4);
      const c = 166 + random() * 44;
      const warm = random() * 17;
      for (const u of x < 0 ? [x, x + w] : [x]) {
        g.fillStyle = `rgb(${c} ${c - 20 - warm} ${c - 39 - warm})`;
        g.fillRect(u, y, size, depth - 1.5);
        g.fillStyle = "#fce7c354";
        g.fillRect(u, y, size, 1.6);
        g.fillStyle = "#6546316e";
        g.fillRect(u, y + depth - 2.3, size, 1);
      }
      for (let j = 0; j < 41; j++) {
        const u = x + 0.6 + random() * size;
        g.fillStyle = j % 2 ? "#51341a17" : "#fff1bf24";
        g.fillRect(
          (u + w) % w,
          y + random() * depth,
          random() * depth * 0.49,
          1 + random() * depth * 0.26,
        );
      }
      x += dx;
    }
  }
}

// Whole north plane of the tower. The letters and shield are baked into
// its UVs so that the sign covers neither a second wall nor a second skin.
function pier(g: CanvasRenderingContext2D, w: number, h: number) {
  coursing(g, w, h, 67);
  g.save();
  g.translate(0, 154);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "bold 66px Georgia, serif";
  g.shadowColor = "#261712";
  g.shadowOffsetX = -5;
  g.shadowOffsetY = 6;
  g.shadowBlur = 4;
  g.fillStyle = "#f7f2e6";
  [..."RENISON"].forEach((c, i) => g.fillText(c, 144, 30 + i * 85, 83));
  g.translate(362, 0);
  g.scale(1.27, 1);
  g.fillStyle = "#14282c";
  g.fill(new Path2D("M-57 0 H57 V64 Q55 124 0 141 Q-55 124 -57 64Z"));
  g.shadowColor = "transparent";
  g.fillStyle = "#fcf5e7";
  g.fill(new Path2D("M-39 16 H39 V64 Q37 111 0 121 Q-37 111 -39 64Z"));
  g.fillStyle = "#112228";
  g.fill(new Path2D("M-46 9 H-20 L44 80 L31 105 L-46 34Z"));
  g.fillStyle = "#bf3024";
  for (const [x, y] of [
    [-12, 75],
    [19, 23],
  ]) {
    g.save();
    g.translate(x, y);
    g.fill(
      new Path2D(
        "M0 0 L4 7 L7 5 L6 14 L12 10 L12 13 L17 13 L14 19 L16 20 L6 26 L8 29 L1 28 L1 34 H-1 V28 L-8 29 L-6 26 L-16 20 L-14 19 L-17 13 L-12 13 L-12 10 L-6 14 L-7 5 L-4 7Z",
      ),
    );
    g.restore();
  }
  g.fillStyle = "#f1ece5";
  g.fill(new Path2D("M-65 124 Q0 170 65 124 L71 141 Q0 188 -71 141Z"));
  g.restore();
}

function tiles(g: CanvasRenderingContext2D, w: number) {
  g.fillStyle = "#afa993";
  g.fillRect(0, 0, w, w);
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 8; i++) {
      g.fillStyle = (i + j) % 2 ? "#597163" : "#d5d2be";
      g.fillRect((i * w) / 8, (j * w) / 8, w / 8 - 1, w / 8 - 1);
    }
}

function standards(g: CanvasRenderingContext2D) {
  const bands = (x: number, y: number, colours: string[]) =>
    colours.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(
        x,
        y + (i * 256) / colours.length,
        512,
        1 + 256 / colours.length,
      );
    });
  bands(0, 0, [
    "#168461",
    "#168461",
    "#f7f6ef",
    "#f7f6ef",
    "#f7f6ef",
    "#168461",
    "#168461",
  ]);
  bands(512, 0, ["#f8f6ef"]);
  bands(0, 256, [
    "#e34130",
    "#da8127",
    "#efca31",
    "#2c8753",
    "#304597",
    "#8b4791",
  ]);
  bands(512, 256, ["#83c9e7", "#efa6ba", "#f9f5ef", "#efa6ba", "#83c9e7"]);
  g.fillStyle = "#c5211c";
  for (const x of [512, 896]) g.fillRect(x, 0, 128, 256);
  for (const [x, y, k] of [
    [768, 125, 1],
    [248, 124, 0.49],
  ]) {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.fill(
      new Path2D(
        "M0 -89 L15 -59 L30 -67 L23 -19 L43 -42 L47 -30 L72 -35 L65 -12 L76 -8 L31 29 L36 46 L3 40 L4 77 L-4 77 L-3 40 L-36 46 L-31 29 L-76 -8 L-65 -12 L-72 -35 L-47 -30 L-43 -42 L-23 -19 L-30 -67 L-15 -59 Z",
      ),
    );
    g.restore();
  }
}

export function finishRenison(
  o: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
) {
  const slot = o.material;
  if (name === "Renison • books") {
    o.material = catalogue();
    o.material.map!.userData.sharedCampus = true;
  }
  if (
    name === "Renison • tower" ||
    name === "Renison • split face" ||
    name === "Renison • chequerboard"
  ) {
    const sign = name === "Renison • tower";
    const tile = name === "Renison • chequerboard";
    slot.color.set(0xffffff);
    slot.map = canvas(
      512,
      sign ? 1024 : 512,
      sign ? pier : tile ? tiles : (g, w, h) => coursing(g, w, h, 15),
    );
    slot.map.flipY = false;
    slot.map.wrapS = slot.map.wrapT = RepeatWrapping;
    slot.normalMap = (tile ? textures.terrazzo : textures.pebbled).normalMap;
    slot.normalScale.setScalar(tile ? 0.117 : 0.388);
    slot.roughness = tile ? 0.351 : 0.751;
  }
  if (name === "Renison • precast") {
    o.material.normalMap = textures.pebbled.normalMap;
    o.material.color.set(0xd9d1c4);
    o.material.normalScale.setScalar(0.096);
  }
  if (name === "Renison • oak") {
    o.material = textures.wood.clone();
    o.material.color.setRGB(1.21, 0.848, 0.521);
    o.material.normalScale.setScalar(0.139);
  }
  if (name === "Renison • roof screen") {
    slot.map = canvas(256, 256, (g) => {
      g.fillStyle = "#e2e3e4";
      g.fillRect(0, 0, 256, 256);
      for (let v = 0; v < 256; v += 32) {
        for (let u = 0; u < 256; u += 32) {
          g.fillStyle = "#8b8581";
          g.fillRect(u + 6, v + 6, 21, 21);
          g.fillStyle = "#fbf9f2";
          g.fillRect(u + 6, v + 7, 21, 3);
          g.clearRect(u + 10, v + 10, 13, 13);
        }
      }
    });
    slot.map.wrapS = slot.map.wrapT = RepeatWrapping;
    slot.alphaTest = 0.52;
    slot.roughness = 0.44;
    slot.metalness = 0.17;
  }
  if (name === "Renison • flags") {
    slot.color.set(0xffffff);
    slot.map = canvas(1024, 512, standards);
    slot.map.flipY = false;
    slot.side = DoubleSide;
  }
  if (name === "Renison • cedar") {
    o.material = textures.wood.clone();
    o.material.color.setRGB(0.766, 0.695, 0.608);
    o.material.normalScale.setScalar(0.379);
  }
  if (name === "Renison • lawn") o.material = textures.grass;
  if (name === "Renison • washed pebble") o.material = textures.streambed;
  if (name === "Renison • leaf mould") o.material = textures.humus;
  if (name === "Renison • pavers") o.material = textures.pavers;
  if (name === "Renison • asphalt") o.material = textures.road;
  if (name === "Renison • plaza") o.material = textures.path;
}
