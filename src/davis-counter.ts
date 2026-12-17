import type { Store } from "./types.ts";
import type { Build } from "./build.ts";
import * as T from "three";
import { textures as t, canvas, PI } from "./build.ts";
import { cupMaterials } from "./paper-cups.ts";
import { front, pickup } from "./coffee-order.ts";

export const barDetail = {
  file: "DC-Coffee",
  x: 208.38,
  z: -106.02,
  radius: 31,
  minY: 0,
  install(scene: T.Group, fitUniform?: (cap: T.Object3D) => void) {
    const cap = scene.getObjectByName("CoffeeCap");
    if (cap) {
      cap.removeFromParent();
      fitUniform?.(cap);
    }
    scene.name = "DC · Tim Hortons fittings";
    scene.position.set(barDetail.x, 0, barDetail.z);
    scene.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = !o.material.emissive.getHex();
      o.receiveShadow = true;
    });
    return scene;
  },
};

// The four suspended monitors in Waterloo's Food on Campus film are close
// together, on one rail. All four menus share a single lazily printed image.
function menus(store: Store) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    const W = w / 4;
    g.fillStyle = "#181719";
    g.fillRect(0, 0, w, h);
    for (let j = 0; j < 4; j++) {
      g.save();
      g.translate(W * j, 0);
      g.fillStyle = "#fbf4e6";
      g.fillRect(4, 4, W - 8, h - 8);
      g.textAlign = "left";
      g.fillStyle = "#872129";
      g.font = "bold 18px Arial";
      g.fillText(
        ["GOOD MORNING", "HOT DRINKS", "COLD DRINKS", "BAKERY"][j],
        16,
        29,
      );
      g.fillStyle = "#d89e73";
      g.fillRect(17, 40, W - 36, 2);
      const item = store.menu[[4, 0, 1, 3][j]];
      g.fillStyle = "#422923";
      g.font = "bold 18px Arial";
      g.fillText(item.title, 17, 68, W * 0.579);
      g.textAlign = "right";
      g.fillText("$" + item.cost.toFixed(2), W - 16, 68);
      g.textAlign = "left";
      g.fillStyle = "#762429";
      g.font = "bold 14px Arial";
      const sub = [
        ["Freshly toasted", "Prepared to order"],
        ["Original blend", "2 cream, 2 sugar"],
        ["Iced coffee blend", "Served with a straw"],
        [
          store.menu[2].title + "   $" + store.menu[2].cost.toFixed(2),
          "Freshly glazed",
        ],
      ][j];
      g.fillText(sub[0], 17, h - 47);
      g.fillText(sub[1], 17, h - 25);
      g.translate(W - 51, h - 43);
      g.rotate(-0.11);
      g.fillStyle = "#dac5b5";
      g.beginPath();
      g.ellipse(5, 23, 29, 5, 0, 0, PI * 2);
      g.fill();
      if (j === 0 || j === 3) {
        const dough = ["#a14f1e", "#f2b355", "#804944", "#be7b43"];
        for (const [k, [x, y]] of (j
          ? [
              [0, 1],
              [-17, 4],
              [13, -4],
              [-4, -13],
            ]
          : [[0, 0]]
        ).entries()) {
          g.fillStyle = dough[k];
          g.beginPath();
          g.arc(x, y, j ? 12 : 25, 0, PI * 2);
          g.fill();
          g.fillStyle = "#fbcb7e";
          g.beginPath();
          g.ellipse(x - 4, y - 6, 8, 4, -0.3, 0, PI * 2);
          g.fill();
          if (!j) {
            g.fillStyle = "#6d371d";
            g.beginPath();
            g.arc(0, 0, 8, 0, PI * 2);
            g.fill();
          }
        }
      } else {
        g.fillStyle = j === 1 ? "#aa2028" : "#ac7c54";
        g.beginPath();
        g.moveTo(-19, -25);
        g.lineTo(18, -25);
        g.lineTo(14, 24);
        g.lineTo(-13, 24);
        g.fill();
        g.fillStyle = "#383334";
        g.fillRect(-21, -29, 42, 6);
        if (j === 2) {
          g.fillStyle = "#b11f31";
          g.fillRect(-5, -41, 5, 16);
        }
        g.fillStyle = "#fff";
        g.font = "italic bold 12px Georgia";
        g.fillText("Tims", -13, 6);
      }
      g.restore();
    }
  };
}

// DC 01, looking from the clock. Counter right is grid west (-X).
// Counter heights include 46 mm for the hall floor. The stainless cups
// are held in tilted wells BEHIND the screen, clear of the pickup shelf.
export function davisCounter(b: Build, store: Store) {
  const metal = 0x403c3b,
    stone = 0xd6d6ec,
    cream = 0xeee9de,
    dark = 0x232226;
  const centre = 208.584;
  // Honed, fine speckle with no joints under the two payment devices.
  const quartz = t.pebbled.clone();
  quartz.normalScale?.setScalar(0.127);
  quartz.roughness = 0.41;
  quartz.aoMapIntensity = 0.26;
  function bay(
    l: number,
    r: number,
    lo: number,
    hi: number,
    n: number,
    f: number,
    color: number,
    mat?: T.MeshStandardMaterial,
  ) {
    b.box(
      (l + r) / 2,
      (hi + lo) / 2,
      (n + f) / 2,
      r - l,
      hi - lo,
      f - n,
      color,
      0,
      0,
      0,
      mat,
    );
  }
  bay(204.22, 212.56, 2.702, 3.719, -106.14, -105.864, cream);
  bay(204.22, 205.47, 0.046, 2.702, -106.135, -105.718, cream);
  bay(211.7, 212.56, 0.046, 2.702, -106.135, -105.718, cream);
  bay(205.47, 211.7, 2.691, 2.722, -106.151, -106.11, 0x575354, t.zinc);
  // Shutter rails and fluted wall on the library return.
  for (const x of [205.49, 211.682]) {
    b.box(x, 1.373, -106.016, 0.036, 2.63, 0.032, metal, 0, 0, 0, t.zinc);
    b.box(x, 1.383, -106.04, 0.027, 2.633, 0.01, 0x9e9891, 0, 0, 0, t.zinc);
  }
  bay(205.22, 205.47, 0.046, 2.703, -105.718, -103.149, cream);
  bay(211.7, 211.93, 0.046, 2.703, -105.718, -103.15, cream);
  bay(205.47, 211.7, 0.046, 2.713, -103.375, -103.168, 0xe2d9c7);
  const glaze = canvas(256, 208, (g, w, h) => {
    g.fillStyle = "#c6b9aa";
    g.fillRect(0, 0, w, h);
    for (let row = 0; row < 4; row++) {
      for (let k = -1; k < 2; k++) {
        const x = k * 128 + (row % 2) * 64,
          y = row * 52;
        g.fillStyle = (k + row) % 2 ? "#fffbf1" : "#fff9eb";
        g.fillRect(x + 1, y + 1, 126, 50);
        g.fillStyle = "#eee4d7";
        g.fillRect(x + 1, y + 1, 126, 1);
      }
    }
  });
  glaze.wrapS = glaze.wrapT = T.RepeatWrapping;
  const tile = new T.MeshStandardMaterial({ map: glaze, roughness: 0.246 });
  b.face(
    [
      [211.693, 0.963, -103.379],
      [205.481, 0.963, -103.379],
      [205.481, 2.694, -103.379],
      [211.693, 2.694, -103.379],
    ],
    tile,
    [
      [0, 0],
      [10, 0],
      [10, 3.5],
      [0, 3.5],
    ],
  );
  bay(205.47, 211.7, 2.719, 2.751, -105.864, -103.375, cream);
  for (let k = 0; k < 9; k++) {
    b.box(205.837 + k * 0.683, 2.715, -104.617, 0.012, 0.007, 2.48, 0xb9afa2);
  }
  for (let k = 1; k <= 3; k++) {
    b.box(centre, 2.716, -105.871 + k * 0.631, 6.214, 0.004, 0.012, 0xbdb5ac);
  }
  for (const [x, z] of [
    [205.972, -105.575],
    [207.282, -105.575],
    [209.218, -105.575],
    [210.962, -105.575],
    [207.724, -104.295],
    [209.682, -104.295],
  ]) {
    b.box(x, 2.691, z, 0.632, 0.047, 0.556, 0xbab0a5);
    b.box(x, 2.664, z, 0.597, 0.009, 0.527, 0xffedce, 0, 0, 0, t.lit);
  }
  bay(205.517, 211.697, 0.05, 0.921, -104.058, -103.38, 0x544a40);
  bay(205.517, 211.697, 0.921, 1.011, -104.127, -103.38, 0xb0acb6, quartz);
  for (const x of [206.033, 207.831, 209.154, 210.941]) {
    b.box(x, 0.561, -104.065, 0.015, 0.692, 0.024, dark);
    b.box(
      x + 0.126,
      0.798,
      -104.081,
      0.169,
      0.021,
      0.024,
      0xaaa6a0,
      0,
      0,
      0,
      t.zinc,
    );
  }
  // Two quartz-ledged returns, with the deep illuminated showcase between.
  const cart = (l: number, r: number, z: number, top: number) => {
    const mid = (l + r) / 2;
    bay(l + 0.018, r - 0.018, 0.046, 0.191, z + 0.11, -105.571, 0x292422);
    bay(l, r, 0.19, top - 0.056, z + 0.027, -105.465, 0x585052);
    bay(l - 0.004, r + 0.004, top - 0.056, top, z, -105.444, stone, quartz);
    for (const y of [0.277, 0.673])
      b.box(
        mid,
        y,
        z + 0.02,
        r - l - 0.025,
        0.012,
        0.014,
        metal,
        0,
        0,
        0,
        t.zinc,
      );
  };
  cart(209.36, 211.583, -106.262, pickup.y);
  cart(206.35, 207.716, -106.289, 1.058);
  // The tilted wells face the glass. A paper nest seats 9 mm inside
  // each sleeve. The silver hand-off is separate, level and unobstructed.
  bay(209.39, 210.437, pickup.y, 1.592, -105.802, -105.393, 0x373336);
  for (const [x, y, h] of [
    [209.618, 1.146, 15],
    [209.913, 1.146, 21],
    [210.208, 1.146, 15],
    [209.717, 1.389, 21],
    [210.012, 1.389, 21],
    [210.307, 1.389, 21],
  ]) {
    const [geometry, material] = cupMaterials(canvas, true, h)!;
    b.shape(
      geometry as T.BufferGeometry,
      x,
      y,
      -105.837,
      1,
      1,
      1,
      0xffffff,
      0,
      -0.583,
      0.646,
      material as T.Material,
    );
  }
  const guard = new T.PlaneGeometry();
  b.shape(
    guard,
    208.537,
    0.933,
    -106.226,
    1.55,
    1.316,
    1,
    0xf9eece,
    PI,
    -0.0747,
    0,
    t.insideGlass,
  );
  b.shape(
    guard,
    209.923,
    1.352,
    -106.207,
    1.068,
    0.576,
    1,
    0xffffff,
    PI,
    0,
    0,
    t.insideGlass,
  );
  b.panel(
    206.947,
    1.309,
    -105.784,
    0.356,
    0.17,
    PI,
    (g, w, h) => {
      g.fillStyle = "#434865";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#a4bad5";
      g.fillRect(2, 3, w - 4, h - 6);
      g.fillStyle = "#31314b";
      g.textAlign = "center";
      g.font = "bold 11px Arial";
      g.fillText("Welcome", w / 2, h * 0.513);
    },
    128,
  );
  // Four thin black screen returns on one steel suspension.
  b.box(208.553, 2.306, -104.683, 3.377, 0.067, 0.069, dark);
  for (const x of [207.233, 209.877])
    b.box(x, 2.517, -104.683, 0.043, 0.391, 0.043, metal);
  b.box(208.553, 2.304, -104.792, 3.46, 0.501, 0.076, dark);
  b.panel(208.553, 2.304, -104.837, 3.431, 0.48, PI, menus(store), 1152);
  b.panel(
    211.692,
    1.904,
    -104.764,
    1.572,
    0.987,
    -PI / 2,
    (g, w, h) => {
      g.fillStyle = "#463531";
      g.textAlign = "center";
      for (const [s, y, font] of [
        ["Always", 0.328, "italic bold 107px Georgia"],
        ["FRESH", 0.609, "900 91px Arial"],
        ["Delicious", 0.882, "italic bold 91px Georgia"],
      ] satisfies [string, number, string][]) {
        g.font = font;
        g.fillText(s, w / 2, h * y, w * 0.9);
      }
    },
    512,
  );
  // A straight collision line along all three modules avoids catching
  // shoulders on the small step at the edge of the case.
  b.walls.add([206.35, -106.281], [211.62, -106.281], 0.038, false);
  b.walls.add([205.262, -106.127], [206.35, -106.281], 0.052);
  b.walls.add([204.219, -106.12], [205.262, -106.127]);
  b.walls.add([211.62, -106.281], [212.566, -106.12]);
  b.contact(208.917, -106.091, 6.418, 1.552, 0.051);
  return {
    ...front,
    building: "DC",
    name: "Order at " + store.name,
    store,
    coffee: true,
  };
}
