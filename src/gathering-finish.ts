import type { SceneMesh } from "./types.ts";
import type { CanvasTexture, MeshStandardMaterial } from "three";
import { FrontSide } from "three";
import { canvas } from "./build.ts";
import { maple } from "./door-panels.ts";

// The diamond courses run from the red lip of the oculus to a band of
// blue-green hanging scales. The Blender UVs narrow toward the ridge.
// Each row is painted on the same sheet, including the few isolated reds
// on the bottom band. The four wings take staggered cuts from the sheet.
const courses = [
  "uruxrcxryrcurorcxucrrurxroucx",
  "xurroyruxurxcrruorxcruurxrucr",
  "roxccruxrcxrcocrryccxruxcrurx",
  "cxrurcrrxutyrcuxrotxyrurcrocc",
  "xrxyrccuzrcruroxrcucxcrouorrc",
  "rurcoxurxcryxcsczcycorrcxrcoy",
  "ocrocyxuruorxocroyrxurocyxcoz",
  "rcrocxuyorgcxoroycxocuxrzxrcu",
  "xrycouxorcgroczxyruxcyrxcorrc",
  "oyurcxororycozryorxugrorycxro",
  "cgxyorxrcgoxosorxyocmoxoycrxo",
  "ocyoxgrcyroxorcmrocoxoyucmzoy",
  "yozxorygoxrygorpycxrocyxsyoyc",
  "mxoygoxoyzgroyorxgycpryxrgoyx",
  "yrgmzypomgyroycypszoycoxsgopz",
  "zxygsorgxmypxygyozsgyozpmoxrg",
  "srzygryzsgporgmymzsyopxygoysg",
  "ogysmxgpsmzroypymgszygysmpzoy",
  "zgomsypmrysggyzpmtzpygomsrpmo",
  "mtpygmsmzpgtmysmxygpzsmygptms",
  "smygpztmyszymgzpmtsygmptszpgr",
  "gmspymtmygtszpmygptxgsmzpymts",
  "stpmygmzptmgszpgmystpmsmgzptm",
  "mgtsmpytympyrsptgmsgpymztgszp",
  "psztsmtdgptmzgsmpytmsgrmptzsm",
  "mgtpzmtgstmszpmrtpmdztsmgpsyt",
  "tmspgtydmstsgtdpsmgtpmtstmsdt",
  "dmtgptmdtgmpstdmstpdtsgmdtsmt",
  "tdstmdtmtgdmsdmtmtdmstmdtmdst",
];
const chips: Record<string, string> = {
  u: "#873433",
  r: "#bd3d2b",
  c: "#9f4734",
  x: "#b45935",
  o: "#c87d3d",
  y: "#d8b65e",
  p: "#e6d5a1",
  g: "#909867",
  s: "#96ac86",
  z: "#678570",
  m: "#487e73",
  t: "#0e6061",
  d: "#194a50",
};
let enamel: CanvasTexture;
function scales(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = "#362b22";
  c.fillRect(0, 0, w, h);
  for (const [j, row] of courses.entries()) {
    for (let i = 0; i < row.length; i++) {
      const x = i * 24 - 12 * (j % 2),
        y = j * 12;
      c.beginPath();
      c.moveTo(x, y - 12);
      c.lineTo(x + 12, y);
      c.lineTo(x, y + 12);
      c.lineTo(x - 12, y);
      c.closePath();
      c.fillStyle = chips[row[i]];
      c.fill();
      c.lineWidth = 0.79;
      c.strokeStyle = "#392920";
      c.stroke();
      c.beginPath();
      c.moveTo(x - 11, y);
      c.lineTo(x, y + 11);
      c.lineTo(x + 11, y);
      c.strokeStyle = "#ffdc937a";
      c.stroke();
    }
  }
}

export function gatheringFinish(
  o: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
) {
  if (name.startsWith("Enamel •")) {
    if (!enamel) {
      enamel = canvas(648, 336, scales);
      enamel.flipY = false;
    }
    o.material.map = enamel;
    o.material.color.set(0xffffff);
    o.material.envMapIntensity = 0.49;
    return;
  }
  const finishes: Record<string, [string, number, number, number, number]> = {
    "Pale yellow cedar": ["cedar", 0.739, 0.69, 0.659, 0.393] satisfies [
      string,
      number,
      number,
      number,
      number,
    ],
    "Cedar soffit": ["cedar", 0.766, 0.562, 0.423, 0.365] satisfies [
      string,
      number,
      number,
      number,
      number,
    ],
    "Cedar chevron": ["cedar", 0.926, 0.786, 0.595, 0.369] satisfies [
      string,
      number,
      number,
      number,
      number,
    ],
    "Crushed clay": ["pebbled", 2.809, 1.149, 0.814, 0.75] satisfies [
      string,
      number,
      number,
      number,
      number,
    ],
    "Mulched beds": ["humus", 0.767, 0.621, 0.549, 0.734] satisfies [
      string,
      number,
      number,
      number,
      number,
    ],
    "Granite screenings": ["pebbled", 1.981, 1.935, 1.765, 0.76] satisfies [
      string,
      number,
      number,
      number,
      number,
    ],
    "Circle asphalt": ["road", 1.238, 1.202, 1.159, 0.475] satisfies [
      string,
      number,
      number,
      number,
      number,
    ],
    "Precast pads": ["pebbled", 1.984, 1.938, 2.053, 0.272] satisfies [
      string,
      number,
      number,
      number,
      number,
    ],
    Gneiss: ["pebbled", 2.135, 2.262, 2.414, 0.962] satisfies [
      string,
      number,
      number,
      number,
      number,
    ],
  };
  const finish = finishes[name];
  if (!finish) return;
  const [key, r, g, b, normal] = finish;
  const surface = key === "cedar" ? maple() : textures[key];
  const material = surface.clone();
  material.side = FrontSide;
  material.color.setRGB(r, g, b);
  material.normalScale.setScalar(normal);
  material.roughness = 0.89;
  material.envMapIntensity = 0.28;
  o.material = material;
}
