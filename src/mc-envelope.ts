import { own } from "./rho-own.ts";
import type { CanvasTexture, MeshStandardMaterial } from "three";
import type { SceneMesh } from "./types.ts";
import { canvas } from "./build.ts";

// Each form liner occupies a different band of U on a common 2.4 m grid.
// The facing next to the stairs is ribbed, while the cantilevers over the
// bike courts are flat. Filter the grooves down to their average at a distance.
const formedConcrete = own("formedConcrete");

// The integral UVs index individual bays. The fractional part is local to
// the visible glass inside each gasket, so a blind can't cross a mullion.
const ribbon = own("ribbon");

const fabric = own("fabric");

let marker: CanvasTexture;
function alumniLane() {
  if (marker) return marker;
  marker = canvas(512, 248, (g, w, h) => {
    g.fillStyle = "#c28662";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < h; i++) {
      g.fillStyle = i % 3 === 0 ? "#4b2d2110" : "#fff3da0a";
      g.fillRect(0, i, w, 1);
    }
    g.fillStyle = "#35251d";
    g.textAlign = "center";
    g.font = "bold 40px Arial";
    g.fillText("ALUMNI LANE", w / 2, 55);
    g.font = "22px Arial";
    g.fillText("A distinct species of tree", w / 2, 94);
    g.fillText("donated by each graduating class", w / 2, 121);
    g.font = "italic bold 24px Arial";
    g.fillText("Discover yours", w / 2, 163);
    g.fillRect(51, 180, w - 102, 1.25);
    g.font = "16px Arial";
    g.fillText("University of Waterloo Alumni Association", w / 2, 206);
  });
  marker.flipY = false;
  return marker;
}

export function mcConcrete(t: Record<string, MeshStandardMaterial>) {
  const face = t.pebbled.clone();
  face.normalScale.setScalar(0.161);
  face.color.setRGB(2.595, 2.777, 3.146);
  face.aoMapIntensity = 0.41;
  face.onBeforeCompile = formedConcrete;
  return face;
}

export function finishMath(
  o: SceneMesh,
  name: string,
  t: Record<string, MeshStandardMaterial>,
) {
  if (name === "Board formed concrete") {
    o.material = mcConcrete(t);
  } else if (name === "Ribbon glazing") {
    o.material = t.glass.clone();
    o.material.color.set(0x53616b);
    o.material.roughness = 0.146;
    o.material.envMapIntensity = 1.066;
    o.material.onBeforeCompile = ribbon;
  } else if (name === "Orientation tie") {
    o.material.onBeforeCompile = fabric;
  } else if (name === "Alumni Lane") {
    o.material.map = alumniLane();
    o.material.color.setHex(0xffffff);
  } else if (name === "Membrane") {
    o.material = t.pebbled.clone();
    o.material.color.setRGB(1.214, 1.33, 1.61);
    o.material.normalScale.setScalar(0.09);
  } else if (name === "Brick") {
    o.material = t.brick.clone();
    o.material.normalScale.setScalar(0.317);
    o.material.onBeforeCompile = own("mcBrick");
  }
}
