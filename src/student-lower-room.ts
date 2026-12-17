import type { Build } from "./build.ts";

import * as T from "three";
import { canvas, textures as t } from "./build.ts";
import { pane } from "./door-joinery.ts";
import { axes } from "./plan.ts";
import { studentDoors, union, flex } from "./student-floor.ts";
import { chalk, frame } from "./student-room.ts";

// Recessed downlights only expose the housing and the diffuser from
// below. Omit both top caps and the hidden side of the diffuser.
const lip = new T.CylinderGeometry(0.5, 0.5, 1, 10, 1, true);
const reflector = new T.CircleGeometry(0.5, 10);
export function spot(b: Build, x: number, y: number, z: number) {
  b.shape(lip, x, y, z, 0.235, 0.043, 0.235, 0x656058);
  b.shape(
    reflector,
    x,
    y - 0.021,
    z,
    0.232,
    0.232,
    1,
    0xffffff,
    0,
    Math.PI / 2,
    0,
    t.lit,
  );
}

export const ceiling = 3.168;
export const whiteMetal = 0xdddcd5;
export const blackMetal = 0x29272a;

// Return the two masonry reveals in the same order as the leaf pair.
// The oblique bays don't line up with the room grid.
export function lowerBay(name: string) {
  const d = studentDoors.find((entry) => entry.name === name)!;
  const [u, v] = union.local(d.x, d.z);
  const angle = d.angle - union.angle;
  const { point } = axes(u, v, angle);
  return {
    u,
    v,
    angle,
    point,
    width: d.width,
    left: point(-d.width / 2, 0),
    right: point(d.width / 2, 0),
  };
}

export function lowerHeaders(b: Build) {
  for (const { y, internal, name } of studentDoors) {
    if (y !== flex || !internal || name === undefined) continue;
    const low = name.startsWith("01") ? 2.593 : 2.224;
    const { left, right } = lowerBay(name);
    b.line(left, right, (ceiling + low) / 2, 0.156, ceiling - low, chalk);
  }
}

// Shopfront glazing, one pane between each pair of extrusions. The top
// lights line up with the aluminium crown on the moving door assembly.
export function fixedLight(
  b: Build,
  a: number[],
  d: number[],
  colour: number,
  panes: number,
  sill = 0.123,
) {
  const dx = d[0] - a[0],
    dz = d[1] - a[1];
  const length = Math.hypot(dx, dz);
  const angle = -Math.atan2(dz, dx);
  const point = (s: number): [number, number] => [a[0] + dx * s, a[1] + dz * s];
  b.walls.add(a, d, 0.057);
  b.line(a, d, (ceiling + 2.593) / 2, 0.158, ceiling - 2.593, chalk);
  b.line(a, d, 2.558, 0.132, 0.07, colour);
  b.line(a, d, 2.175, 0.124, 0.076, colour);
  b.line(a, d, sill / 2, 0.122, sill, colour);
  const [u, v] = point(0.5);
  pane(
    b,
    u,
    (sill + 2.523) / 2,
    v,
    length - 0.038,
    2.523 - sill,
    t.insideGlass,
    0xffffff,
    angle,
  );
  for (let i = 0; i <= panes; i++) {
    const [x, z] = point(i / panes);
    b.box(x, 1.295, z, 0.052, 2.59, 0.119, colour, angle);
  }
}

export function plaque(
  b: Build,
  x: number,
  y: number,
  z: number,
  angle: number,
  room:
    | string
    | number
    | {
        add: (
          a: number[],
          b: number[],
          r?: number,
          high?: boolean,
          travel?: number,
        ) => {
          x: number;
          z: number;
          dx: number;
          dz: number;
          r: number;
          high: boolean;
          lowY: number;
          highY: number;
        };
        rect: (
          x: number,
          z: number,
          w: number,
          d: number,
          high?: boolean,
        ) => void;
      },
  label: string,
) {
  b.box(x, y, z, 0.249, 0.263, 0.019, 0x161619, angle);
  b.panel(
    x + Math.sin(angle) * 0.012,
    y,
    z + Math.cos(angle) * 0.012,
    0.247,
    0.26,
    angle,
    (g, w, h) => {
      g.fillStyle = "#171719";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#f4ca35";
      g.fillRect(0, 0.715 * h, w, 3);
      g.fillStyle = "#f9f9f8";
      g.font = "10px Arial";
      g.fillText("Waterloo Undergraduate Student Association", 9, 17, w - 18);
      g.font = "bold 24px Arial";
      label
        .split("\n")
        .forEach((line, i) => g.fillText(line, 8, 55 + i * 27, w - 16));
      g.font = "bold 17px Arial";
      g.fillText("SLC " + room, 9, h - 21);
    },
    192,
  );
}

let block: T.MeshStandardMaterial, squares: T.MeshStandardMaterial;
// The pale running bond on the Imprint wall has a half-height, shallow
// mortar joint. Write the repeat into the material to keep the stair
// sightline free of thin overlapping geometry.
export function limestone() {
  if (block) return block;
  const map = canvas(512, 256, (g) => {
    g.fillStyle = "#aaa298";
    g.fillRect(0, 0, 512, 256);
    const colours = [
      "#dfd8cf",
      "#e0d9ce",
      "#d5cec3",
      "#ede6da",
      "#dcd7d1",
      "#ded6c9",
      "#e5e0d5",
    ];
    for (let i = 0; i < 8; i++)
      for (let j = -1; j < 8; j++) {
        const left = j * 64 + (i % 2) * 32;
        g.fillStyle =
          colours[(i * 11 + ((j + 8) % 8) * (i + 3)) % colours.length];
        g.fillRect(left + 1, i * 32 + 1, 62.7, 30.6);
        g.fillStyle = "#ffffff44";
        g.fillRect(left + 1, i * 32 + 1, 62.7, 1.3);
      }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(1, 2);
  block = new T.MeshStandardMaterial({
    map,
    roughness: 0.772,
    normalMap: t.stone.normalMap,
    normalScale: new T.Vector2(0.105, 0.105),
  });
  block.userData.scale = 2.728;
  return block;
}

export function studyRug() {
  if (squares) return squares;
  const map = canvas(384, 384, (g) => {
    g.fillStyle = "#786252";
    g.fillRect(0, 0, 384, 384);
    for (const [i, j, span, tone] of [
      [30, 36, 44, "#9c8270"],
      [125, 8, 19, "#c1a68c"],
      [208, 37, 92, "#907965"],
      [351, 25, 29, "#d2bda4"],
      [81, 122, 91, "#bda98e"],
      [340, 146, 56, "#967965"],
      [7, 212, 30, "#d4ba96"],
      [179, 175, 29, "#dfcba8"],
      [221, 240, 67, "#a88b75"],
      [308, 208, 17, "#c5a885"],
      [109, 281, 40, "#bda393"],
      [41, 324, 25, "#e2c7a7"],
      [295, 329, 44, "#c2ab94"],
      [357, 275, 16, "#baa288"],
    ] satisfies [number, number, number, string][]) {
      g.fillStyle = tone;
      g.fillRect(i, j, span, span);
      if (span < 37) continue;
      g.fillStyle = "#786352";
      g.fillRect(i + span * 0.17, j + span * 0.17, span * 0.66, span * 0.66);
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  squares = t.broadloom.clone();
  squares.map = map;
  squares.color.set(0xffffff);
  squares.userData.scale = 1.062;
  return squares;
}

export function privateLeaf(
  b: Build,
  x: number,
  z: number,
  a: number,
  width: number,
  tint = 0x858689,
) {
  const { point } = axes(x, z, a);
  const slab = (
    u: number,
    y: number,
    depth: number,
    w: number,
    h: number,
    thick: number,
    col: number,
  ) => {
    const [px, pz] = point(u, depth);
    b.box(px, y, pz, w, h, thick, col, a);
  };
  slab(0, 1.077, 0.008, width + 0.104, 2.154, 0.043, frame);
  slab(0, 1.046, 0.027, width, 2.091, 0.035, tint);
  slab(0, 0.148, 0.053, width - 0.024, 0.222, 0.013, 0x9c9b94);
  slab(width * 0.392, 1.003, 0.056, 0.052, 0.174, 0.021, 0xbab9ae);
  slab(width * 0.354, 1.012, 0.09, 0.124, 0.021, 0.053, 0x97988f);
}

// The Lower Atrium has a polished, poured finish. Use its local floor
// coordinates to reflect the nearest recessed fixture in the service
// corridor. This is a specular spot, without a second scene render or
// texture pass. The open atrium only gets the normal light volume.
export function pouredFloor() {
  const finish = t.pebbled.clone();
  finish.aoMap = null;
  finish.normalScale.setScalar(0.107);
  finish.roughnessMap = null;
  finish.roughness = 0.287;
  finish.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", "varying vec2 lowerUV;\nvoid main() {")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nlowerUV=position.xz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "varying vec2 lowerUV;\nvoid main() {")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        float aggregate=dot(diffuseColor.rgb,vec3(.3,.6,.1));
        diffuseColor.rgb=vec3(.304,.263,.112)*(.914+.246*aggregate);`,
      )
      .replace(
        "#include <lights_fragment_end>",
        `#include <lights_fragment_end>
        if(lowerUV.y > -23. && lowerUV.x < -7. && lowerUV.x > -16.) {
          vec3 reflected=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
          vec2 heading=mat2(.7289,-.6846,.6846,.7289)*reflected.xz;
          vec2 overhead=lowerUV+heading*(2.41/max(.09,reflected.y));
          vec2 nearLamp=vec2(-12.773,7.663);
          if(overhead.y < -10.7) nearLamp.y=-19.363;
          else if(overhead.y < 7.1) nearLamp=vec2(-9.494,-6.703);
          vec2 shift=overhead-nearLamp;
          shift.y-=3.104*clamp(floor(shift.y/3.104+.5),-1.,4.);
          float spot=.384/(1.+dot(shift,shift)*20.);
          reflectedLight.directSpecular+=vec3(1.,.863,.655)*spot*smoothstep(.08,.35,reflected.y);
        }`,
      );
  };
  return finish;
}
