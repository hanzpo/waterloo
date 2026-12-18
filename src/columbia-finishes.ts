import type { SceneMesh } from "./types.ts";
import type { CanvasTexture, Texture } from "three";
import { DoubleSide, RepeatWrapping } from "three";
import { canvas, texture, textures } from "./build.ts";

// The geometry uses metre-based UVs for shared finishes and a separate
// atlas for each block's printed panels, windows and fixed doors.
const finishes: Record<string, [string, number, number, number, number]> = {
  limestone: ["buff", 1.295, 1.307, 1.468, 0.193] satisfies [
    string,
    number,
    number,
    number,
    number,
  ],
  fieldstone: ["ironspot", 2.293, 2.124, 2.092, 0.232] satisfies [
    string,
    number,
    number,
    number,
    number,
  ],
  "graphite shingle": ["shingle", 0.616, 1.812, 3.916, 0.264] satisfies [
    string,
    number,
    number,
    number,
    number,
  ],
  "grey brick": ["buff", 0.467, 0.651, 0.839, 0.228] satisfies [
    string,
    number,
    number,
    number,
    number,
  ],
  "red brick": ["brick", 1.337, 0.926, 0.861, 0.233] satisfies [
    string,
    number,
    number,
    number,
    number,
  ],
  "honey brick": ["buff", 0.983, 0.994, 0.881, 0.254] satisfies [
    string,
    number,
    number,
    number,
    number,
  ],
  "buff brick": ["buff", 1.094, 1.214, 1.292, 0.235] satisfies [
    string,
    number,
    number,
    number,
    number,
  ],
  roofing: ["shingle", 0.957, 2.538, 4.34, 0.318] satisfies [
    string,
    number,
    number,
    number,
    number,
  ],
  "mansard shake": ["shingle", 0.731, 1.933, 3.211, 0.387] satisfies [
    string,
    number,
    number,
    number,
    number,
  ],
  splitface: ["ironspot", 2.336, 2.766, 3.185, 0.195] satisfies [
    string,
    number,
    number,
    number,
    number,
  ],
  "cream stucco": ["pebbled", 4.354, 4.197, 3.872, 0.096] satisfies [
    string,
    number,
    number,
    number,
    number,
  ],
};
// Eight lapped boards per metre-scaled texture repeat. The narrow
// shadow beneath each lip is filtered with the rest of the wall.
let siding: CanvasTexture;
function clapboard() {
  const profile = canvas(16, 256, (g) => {
    for (let y = 0; y < 256; y += 32) {
      const band = g.createLinearGradient(0, y, 0, y + 32);
      band.addColorStop(0, "#928e85");
      band.addColorStop(0.071, "#ccccca");
      band.addColorStop(0.164, "#e7e7e7");
      band.addColorStop(0.922, "#fbfbfb");
      band.addColorStop(1, "#ffffff");
      g.fillStyle = band;
      g.fillRect(0, y, 16, 32);
    }
  });
  profile.wrapT = RepeatWrapping;
  profile.wrapS = RepeatWrapping;
  // Houses on separate blocks stream in and out independently.
  profile.userData.sharedCampus = true;
  return profile;
}
const atlases = new Map<string, Texture>();
export function columbiaFinish(mesh: SceneMesh, name: string, code: string) {
  if (name === "Columbia • clapboard" || name.endsWith(" siding")) {
    mesh.material.map = siding ??= clapboard();
    return;
  }
  if (name === "Columbia • balustrade") {
    Object.assign(mesh.material, {
      side: DoubleSide,
      transparent: true,
      opacity: 0.43,
      depthWrite: false,
      forceSinglePass: true,
    });
    return;
  }
  // The Hub's store windows have thin mullions and two-sided vinyl.
  const hub =
    code === "ColumbiaHub" ||
    code === "ColumbiaSquare" ||
    code === "ColumbiaAlbert";
  if (
    ((hub || code === "ColumbiaCrossing") &&
      name === "Columbia • satin mullion") ||
    (hub && name === "Columbia • front")
  )
    mesh.material.side = DoubleSide;
  const prefix = "Columbia • ";
  const finish = name.startsWith(prefix) && finishes[name.slice(prefix.length)];
  if (finish) {
    const [base, r, g, b, strength] = finish;
    mesh.material = textures[base].clone();
    mesh.material.color.setRGB(r, g, b);
    mesh.material.normalScale.setScalar(strength);
    return;
  }
  if (
    name === "Columbia • print" ||
    name === "Columbia • front" ||
    name === "Columbia • fixed glass"
  ) {
    let key = hub ? "hub" : "homes";
    if (code === "ColumbiaStation") key = "prints";
    if (code === "ColumbiaOffices") key = "fronts";
    if (name === "Columbia • print") {
      if (code === "ColumbiaAlbert") key = "albert";
      if (code === "ColumbiaCrossing" || code === "ColumbiaBatavia")
        key = "crossing";
    }
    if (!atlases.has(key)) {
      const atlas = texture("art/Columbia-" + key);
      atlas.flipY = false;
      atlases.set(key, atlas);
    }
    mesh.material.map = atlases.get(key)!;
    mesh.material.color.setHex(0xffffff);
    if (name === "Columbia • fixed glass") mesh.material.envMapIntensity = 0.72;
  }
  if (name === "Columbia • heather brick") {
    mesh.material = textures.brick.clone();
    mesh.material.color.setRGB(1.021, 1.043, 1.073);
    mesh.material.normalScale.setScalar(0.25);
  }
  if (name === "Columbia • warm precast") {
    mesh.material = textures.pebbled.clone();
    mesh.material.color.setRGB(3.71, 3.43, 3.15);
    mesh.material.normalScale.setScalar(0.109);
  }
  if (name === "Columbia • painted block") {
    mesh.material = textures.buff.clone();
    mesh.material.color.setRGB(2.39, 2.78, 3.24);
    mesh.material.normalScale.setScalar(0.17);
  }
}
