import type { SceneMesh } from "./types.ts";
import type { CanvasTexture, MeshStandardMaterial } from "three";
import { DoubleSide, RepeatWrapping } from "three";
import { canvas } from "./build.ts";
import { text } from "./cif-sports.ts";
import { optSheet } from "./opt-art.ts";

// The library and the theatre share a continuous run of facade glass.
// The broad white bands on the front of the lecture rows thin out to
// clear vision strips above the commons and the display cases.
function frit(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "rgba(109,151,155,.29)";
  g.fillRect(0, 0, w, h);
  const bay = w / 17;
  const pitch = h / 22;
  for (let i = 0; i < 17; i++) {
    const width = bay + 1;
    const x = bay * i;
    for (let j = 0; j < 22; j++) {
      const top = j * pitch;
      const solid =
        i < 6 || j === 0 || j === 1 || (j > 8 && j < 14) || j === 21;
      const clear =
        (i < 2 && j > 9 && j < 13) ||
        (i >= 5 && i <= 6 && j >= 14 && j < 17) ||
        (i >= 8 && j > 13 && j < 21) ||
        (i > 6 && j >= 2 && j <= 8);
      const band = g.createLinearGradient(x, top, x, top + pitch);
      band.addColorStop(0, "rgba(138,167,167,.77)");
      band.addColorStop(0.22, "rgba(207,220,215,.92)");
      band.addColorStop(1, "rgba(235,240,233,.87)");
      g.fillStyle = band;
      if (!clear) g.fillRect(x, top, width, pitch * (solid ? 0.727 : 0.481));
      else if (j % 3 === 2) g.fillRect(x, top, width, pitch * 0.157);
    }
  }
}

// Draw the amber radial fibres behind the reception counter directly
// into its two-storey wall. The balcony interrupts the lettering above.
function iris(g: CanvasRenderingContext2D, w: number, h: number) {
  const base = g.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, "#fff2c7");
  base.addColorStop(0.32, "#d6a349");
  base.addColorStop(0.56, "#ab672c");
  base.addColorStop(0.85, "#713520");
  base.addColorStop(1, "#40271d");
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  let state = 917;
  const sample = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 504; i++) {
    const t = sample();
    const curl = 0.103 * Math.sin(31 * t);
    g.lineWidth = 1 + sample() ** 4 * 34;
    g.strokeStyle = ["#411e16", "#f5d87b", "#752d18", "#ffd47a", "#ffffbf"][
      i % 5
    ];
    g.globalAlpha = 0.052 + sample() * 0.173;
    g.beginPath();
    g.moveTo((t * 1.366 - 0.183) * w, 0);
    g.bezierCurveTo(
      (t + curl) * w,
      0.36 * h,
      (t - curl * 0.38) * w,
      0.64 * h,
      (0.18 + t * 0.669) * w,
      h,
    );
    g.stroke();
  }
  g.globalAlpha = 1;
  text(
    g,
    "WATERLOO EYE INSTITUTE",
    w * 0.502,
    h * 0.655,
    w * 0.542,
    h * 0.042,
    "#2c1b16",
  );
}

function bays(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#787572";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#e9e6d8";
  g.fillRect(0, 0, w * 0.037, h);
  g.fillRect(0, 0, w, h * 0.0185);
  let seed = 538;
  for (let i = 0; i < 6842; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    g.fillStyle = i % 2 ? "#e6ddd618" : "#261f1d1b";
    g.fillRect((seed >>> 10) % w, (seed >>> 2) % h, 1.6, 1.7);
  }
}

// The daycare, school and parking signs read the same sheet. Keep one
// allocation until the last of those independently streamed models leaves.
let sheet: CanvasTexture | undefined,
  uses = 0;
function lettering(m: MeshStandardMaterial) {
  if (!sheet) {
    sheet = canvas(1536, 1536, optSheet);
    sheet.userData.sharedCampus = true;
    sheet.flipY = false;
  }
  uses++;
  const release = () => {
    m.removeEventListener("dispose", release);
    if (--uses) return;
    sheet!.dispose();
    sheet!.image.width = sheet!.image.height = 0;
    sheet = undefined;
  };
  m.addEventListener("dispose", release);
  return sheet;
}
export function finishOpt(
  mesh: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
) {
  const kind = name.slice(6);
  let m = mesh.material;
  switch (kind) {
    case "lettering":
      m.map = lettering(m);
      m.color.set(0xffffff);
      break;
    case "chestnut":
      m = mesh.material = textures.brick.clone();
      m.color.setRGB(0.853, 0.661, 0.794);
      m.roughness = 0.817;
      break;
    case "grilles":
      m.map = canvas(16, 192, (g, w, h) => {
        const tint = g.createLinearGradient(0, 0, 0, h / 8);
        tint.addColorStop(0, "#3d4244");
        tint.addColorStop(0.44, "#697072");
        tint.addColorStop(0.61, "#a2a6a5");
        tint.addColorStop(1, "#c4c5bd");
        for (let i = 0; i < 8; i++) {
          g.fillStyle = tint;
          g.fillRect(0, 0, w, h / 8);
          g.translate(0, h / 8);
        }
      });
      m.map.wrapS = m.map.wrapT = RepeatWrapping;
      m.color.set(0xffffff);
      break;
    case "retina":
      m.map = canvas(1024, 512, iris);
      m.map.flipY = false;
      m.color.set(0xffffff);
      m.emissiveMap = m.map;
      m.emissive.set(0x614026);
      break;
    case "frit":
      m.map = canvas(1530, 308, frit);
      m.map.flipY = false;
      m.transparent = true;
      m.depthWrite = false;
      m.side = DoubleSide;
      m.forceSinglePass = true;
      m.metalness = 0.123;
      m.roughness = 0.288;
      m.color.set(0xffffff);
      break;
    case "bays":
      m.map = canvas(128, 256, bays);
      m.map.flipY = false;
      m.map.wrapS = m.map.wrapT = RepeatWrapping;
      m.normalMap = textures.road.normalMap;
      m.normalScale.setScalar(0.149);
      m.color.set(0xffffff);
      break;
    case "smoke":
      m = mesh.material = textures.glass.clone();
      m.color.set(0x474844);
      m.roughness = 0.254;
      m.metalness = 0.53;
      break;
  }
}
