import type { SceneMesh } from "./types.ts";
import type { WebGLProgramParametersWithUniforms } from "three";
import type { CanvasTexture, MeshStandardMaterial } from "three";
import { courtFinish } from "./uwp-court-finish.ts";
import { canvas } from "./build.ts";

export function finishUWPlace(
  mesh: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
) {
  if (name === "UW Place • court signs") courtFinish(mesh.material);
  if (name === "Slate broadloom") {
    mesh.material = textures.broadloom.clone();
    mesh.material.color.set(0xa69c93);
  }
  if (name === "Court brown brick") {
    mesh.material = textures.brick.clone();
    mesh.material.color.setRGB(1.161, 0.977, 0.884);
    mesh.material.normalScale.setScalar(0.278);
  }
  if (name === "Court • vinyl tile" || name === "Court • cocoa tile") {
    mesh.material = textures.terrazzo.clone();
    mesh.material.color.setRGB(
      ...((name.endsWith("vinyl tile")
        ? [1.786, 2.051, 2.461]
        : [1.017, 1.172, 1.445]) as [number, number, number]),
    );
  }
  if (name === "UWP • Island turf") mesh.material = textures.grass;
  if (name === "UWP • apron") mesh.material = textures.path;
  if (name === "Grit finish") mesh.material = textures.road;
  if (name === "UW Place • carpet" || name === "UW Place • rubber runner") {
    mesh.material = textures.broadloom.clone();
    mesh.material.color.set(name.endsWith("carpet") ? 0xe2dacb : 0x9b9083);
  }
  if (
    name === "UW Place • laundry terrazzo" ||
    name === "UW Place • kitchen tile"
  ) {
    mesh.material = textures.terrazzo.clone();
    const kitchen = name.endsWith("tile");
    mesh.material.color.setRGB(
      ...((kitchen ? [0.41, 0.536, 0.702] : [1.574, 2.12, 2.824]) as [
        number,
        number,
        number,
      ]),
    );
    mesh.material.roughness = 0.429;
    // Emphasise the existing eight joints on the stone texture at walking distance.
    mesh.material.onBeforeCompile = (
      shader: WebGLProgramParametersWithUniforms,
    ) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
          vec2 grid = vMapUv * 8.;
          vec2 edge = abs(fract(grid + .5) - .5);
          vec2 pixel = fwidth(grid);
          vec2 seam = (1. - smoothstep(vec2(.002), vec2(.012) + pixel, edge))
                    * (1. - smoothstep(vec2(.012), vec2(.089), pixel));
          diffuseColor.rgb *= 1. - .29 * max(seam.x, seam.y);`,
      );
    };
  }
  if (name === "Maple brown tile") {
    mesh.material = textures.terrazzo.clone();
    mesh.material.color.setRGB(0.939, 0.536, 0.378);
  }
  if (name === "Millar ironspot brick")
    mesh.material.color.setRGB(0.688, 0.775, 0.768);
  if (name === "UWP brown aggregate" || name === "UWP precast panels")
    towerPanel(mesh.material);
  if (name === "UW Place • joinery") towerFinish(mesh.material);
}

// The two towers share a single sheet. The complete upper ribbons each
// sample several cells, including the narrow returns into the corner bays.
let sheet: CanvasTexture;
function towerFinish(material: MeshStandardMaterial) {
  sheet ??= canvas(1024, 1024, draw);
  sheet.flipY = false;
  sheet.userData.sharedCampus = true;
  material.map = sheet;
  material.color.set(0xffffff);
}

// Fine vertical formwork lines on the pale surrounds and on the
// aggregate spandrels. Fade below one screen pixel at distant angles.
function towerPanel(material: MeshStandardMaterial) {
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
        float repeatX = vMapUv.x * 8.41;
        float edgeX = abs(fract(repeatX + .5) - .5);
        float pixel = fwidth(repeatX);
        float seam = 1. - smoothstep(.012, .038 + pixel, edgeX);
        diffuseColor.rgb *= 1. - .32 * seam * (1. - smoothstep(.031, .33, pixel));`,
    );
  };
}

function draw(g: CanvasRenderingContext2D) {
  const black = "#171819",
    gold = "#f5c933",
    steel = "#c1c3be",
    white = "#f1efe6",
    grey = "#545958";
  function wash(a: string, b: string, horizontal = false) {
    const gradient = g.createLinearGradient(
      0,
      0,
      horizontal ? 124 : 0,
      horizontal ? 0 : 128,
    );
    gradient.addColorStop(0, a);
    gradient.addColorStop(1, b);
    return gradient;
  }
  function fill(
    colour: string | CanvasGradient,
    x: number,
    y: number,
    w: number,
    h: number,
  ) {
    g.fillStyle = colour;
    g.fillRect(x, y, w, h);
  }
  function label(
    s: string,
    x: number,
    y: number,
    size: number,
    w: number,
    colour = white,
  ) {
    g.fillStyle = colour;
    g.font = "bold " + size + "px Arial";
    g.textBaseline = "middle";
    g.fillText(s, x, y, w);
  }
  function tile(
    x: number,
    y: number,
    w: number,
    h: number,
    bg: string,
    paint: () => void,
  ) {
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.rect(0, 0, w, h);
    g.clip();
    fill(bg, 0, 0, w, h);
    paint();
    g.restore();
  }
  function disc(colour: string, x: number, y: number, r: number) {
    g.fillStyle = colour;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  // Separate anodised mullions and a header shadow run behind the reveal.
  // Pair partial blinds across neighbouring lights, as in the long elevation.
  const drop = [
    97, 113, 24, 15, 76, 93, 94, 91, 68, 19, 34, 36, 122, 121, 101, 80, 68, 49,
    38, 16, 71, 118, 121, 119, 77, 0, 4, 3, 115, 121, 96, 115,
  ];
  for (const [i, open] of drop.entries()) {
    const x = (i % 8) * 128,
      y = Math.floor(i / 8) * 128;
    tile(x, y, 128, 128, "#787a76", () => {
      const reverse = (i & 2) !== 0;
      fill(
        wash(i % 3 ? "#839299" : "#677479", i % 4 ? "#34434a" : "#273738"),
        4,
        3,
        120,
        121,
      );
      const tint = ["#d4d2c2", "#c9c8bf", "#acb6b5", "#969e9c"][(i >> 1) % 4];
      for (let j = 0; j < open; j += 9) {
        const u = reverse ? 115 - j : 4 + j;
        fill(tint, u, 6, 9, 116);
        fill("#f1f3ed39", u, 6, 2, 116);
        fill("#494a4857", u + 7, 6, 2, 116);
      }
      fill(wash("#19303964", "#adb8c21f"), 4, 2, 120, 121);
      fill("#1319175b", 5, 3, 118, 7);
      fill("#edf2e774", 3, 122, 121, 2);
      fill("#d2d6cd", 125, 2, 2, 123);
      fill("#383b36", 3, 1, 2, 123);
      if (i % 4 === 2 || i % 4 === 3) {
        fill("#4d5551", 5, 90, 118, 3);
        fill(steel, 5, 91, 118, 1);
      }
    });
  }

  for (const [i, hall] of ["Eby", "Beck"].entries()) {
    tile(i * 128, 512, 128, 256, black, () => {
      fill(gold, 0, 17, 128, 23);
      for (let k = -1; k <= 8; k++) {
        g.save();
        g.translate(k * 15, 28.5);
        g.rotate(Math.PI / 4);
        fill("#956a22", -3.9, -3.9, 7.8, 7.8);
        g.restore();
      }
      label(i ? "BH" : "EH", 17, 71, 28, 94, gold);
      label(hall + " Hall", 17, 106, 16, 94);
      fill("#656863", 17, 122, 91, 1);
      label("UW Place", 17, 138, 10, 80);
    });
  }
  tile(256, 512, 128, 256, "#6b6f69", () => {
    fill(wash("#999d98", "#dfdfd6", true), 7, 18, 114, 235);
    fill(grey, 63, 18, 2, 233);
    fill(white, 65, 18, 1, 233);
    fill(black, 42, 4, 44, 11);
    label("1", 60, 10, 11, 13, "#f48743");
    fill(steel, 6, 249, 116, 2);
  });
  for (const [i, bg] of [
    "#8f9189",
    "#865734",
    "#518b76",
    "#737875",
  ].entries()) {
    const stair = i === 2;
    const height = i === 1 ? 186 : 256;
    tile([384, 512, 768, 896][i], 512, 128, height, grey, () => {
      g.scale(1, height / 256);
      fill(bg, 8, 9, 112, 240);
      fill(steel, 8, 227, 112, 20);
      if (i === 1) {
        fill(black, 33, 51, 62, 46);
        fill(gold, 33, 51, 62, 4);
        label("WC", 50, 68, 18, 28);
        label("All-gender", 39, 86, 10, 51);
      }
      if (stair) {
        fill(steel, 24, 41, 42, 80);
        fill(wash("#79919b", "#304047"), 28, 45, 34, 72);
        fill("#223c32", 8, 142, 110, 16);
        fill(steel, 7, 142, 111, 9);
        label("STAIR", 74, 93, 10, 39);
      } else {
        fill(steel, 104, 122, 9, 29);
        fill(white, 87, 131, 24, 4);
      }
      if (i === 3) {
        fill(black, 21, 179, 82, 31);
        for (let y = 180; y < 210; y += 4) fill(grey, 22, y, 80, 2);
      }
    });
  }
  tile(512, 698, 128, 70, "#252931", () => {
    g.strokeStyle = "#d5d7d1";
    g.lineWidth = 1.45;
    g.beginPath();
    for (let x = -80; x <= 224; x += 30) {
      g.moveTo(x, 0);
      g.lineTo(x + 70, 70);
      g.moveTo(x, 0);
      g.lineTo(x - 70, 70);
    }
    g.stroke();
  });
  // Flush square dryer doors. The handle, sloped control panel and top
  // loader lids have independent profiles in the model.
  tile(640, 512, 128, 171, "#deded7", () => {
    fill(wash("#eeede6", "#cdcec8"), 4, 4, 120, 163);
    fill("#8d938f", 4, 13, 120, 2);
    fill(white, 9, 16, 109, 114);
    fill("#787c7a", 10, 17, 106, 111);
    fill("#bcbeba", 11, 19, 104, 109);
    fill(wash("#f4f3ec", "#deded7"), 13, 19, 100, 105);
    fill("#a6a9a2", 3, 142, 122, 2);
    for (const y of [38, 93]) {
      fill(grey, 8, y, 6, 17);
      fill(steel, 9, y, 3, 16);
    }
    label("DRYER", 83, 154, 8, 33, grey);
  });
  tile(640, 683, 128, 85, "#a7a9a6", () => {
    for (let i = 0; i < 3; i++) {
      const x = 5 + i * 40;
      fill(white, x, 5, 38, 75);
      fill(i === 0 ? "#045f8c" : grey, x, 6, 38, 9);
      fill(i === 1 ? gold : "#78aabf", x, 15, 38, 3);
      for (let k = 0; k < 3; k++) {
        const y = 21 + k * 19;
        fill("#216b8a", x + 3, y, 11, 11);
        label(String(k + 1), x + 6, y + 6, 8, 8);
        for (let j = 0; j < 3; j++) fill(grey, x + 16, y + j * 4, 17, 1.7);
      }
    }
  });
  tile(0, 768, 256, 128, "#48453f", () => {
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j < 7; j++) {
        const x = i * 20.5 + 5,
          y = 6 + j * 16.7;
        fill((i + j) % 5 ? "#aca89a" : "#96948c", x, y, 19.4, 15.4);
        fill("#4f4e47", x + 3, y + 2, 14, 2);
        fill(white, x + 5, y + 8, 5, 3);
        disc(black, x + 15, y + 9, 1.4);
      }
    }
  });
  tile(256, 768, 256, 128, black, () => {
    label("UW Place", 13, 21, 17, 184, gold);
    fill(gold, 13, 37, 228, 2);
    label("Grand Commons", 13, 60, 21, 220);
    label("Lounge  •  Laundry", 13, 96, 14, 211);
  });
  tile(512, 768, 256, 128, "#8f6747", () => {
    for (let i = 0; i < 6; i++) {
      const x = i * 39 + 10,
        y = 11 + ((i * 23) % 46);
      fill([white, "#ccd6ae", "#ecc550", "#bcdbed"][i % 4], x, y, 36, 59);
      fill("#35616a", x + 4, y + 5, 28, 8);
      for (let k = 0; k < 6; k++) fill("#625849", x + 5, y + 19 + 5 * k, 23, 2);
      disc("#a52721", x + 18, y + 3, 2.7);
    }
  });
  tile(768, 768, 256, 128, "#665f56", () => {
    for (let y = 7; y < 124; y += 7) {
      fill("#343638", 7, y, 242, 6);
      fill("#989896", 7, y, 242, 2);
    }
    fill("#77746e", 125, 6, 5, 116);
  });
  tile(0, 896, 256, 128, black, () => {
    fill("#3b4547", 11, 7, 162, 97);
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 6; j++) {
        const x = 17 + 26 * j,
          y = 10 + 15 * i;
        fill(
          ["#de5342", "#d99728", "#236394", "#4e9962"][(i + j) % 4],
          x,
          y,
          20,
          11,
        );
        fill(white, x + 3, y + 2, 14, 4);
      }
    }
    fill("#efefee", 15, 8, 155, 2);
    fill("#343a38", 28, 112, 126, 7);
    fill("#528f96", 189, 23, 48, 8);
    for (let x = 190; x < 239; x += 17)
      for (let y = 40; y < 56; y += 5) fill(white, x, y, 10, 3);
  });
  tile(256, 896, 256, 128, black, () => {
    label("UW Place", 15, 24, 18, 120, gold);
    label("Grand Commons", 15, 64, 29, 222);
    fill(gold, 15, 96, 226, 5);
  });
  tile(512, 896, 256, 128, black, () => {
    label("←", 13, 25, 32, 42, gold);
    label("→", 13, 57, 32, 42, gold);
    for (const [row, title] of ["Beck Hall", "Eby Hall", "CMH"].entries())
      label(title, 58, 25 + row * 32, 22, 169);
  });
  tile(768, 896, 256, 64, "#e5e6de", () => {
    fill("#404345", 4, 7, 248, 50);
    fill("#1d2022", 7, 11, 145, 43);
    fill("#384f49", 13, 14, 57, 21);
    label("1:00", 22, 26, 16, 47, "#b7dfb4");
    fill("#9b9a8d", 14, 41, 124, 2);
    for (let i = 0; i < 5; i++) {
      const x = 80 + i * 13;
      disc(steel, x, 26, 4.7);
      disc(i === 1 ? "#a5e1ae" : grey, x, 17, 1.8);
      fill(white, x - 4, 46, 9, 2.5);
    }
    fill(steel, 163, 11, 82, 42);
    fill(grey, 168, 14, 66, 34);
    fill(black, 176, 29, 48, 7);
    fill(white, 179, 25, 42, 4);
    disc("#b6ec98", 240, 24, 3);
  });
  tile(768, 960, 256, 64, black, () => {
    for (const [i, title] of ["Containers", "Paper", "Garbage"].entries()) {
      const x = i * 85;
      fill(["#286c9b", "#38836b", "#323838"][i], x + 1, 1, 83, 62);
      if (i === 0) {
        fill(white, x + 25, 17, 14, 21);
        fill(white, x + 29, 8, 6, 10);
        fill(white, x + 44, 14, 13, 24);
        fill(steel, x + 44, 17, 13, 2);
      } else if (i === 1) {
        fill(steel, x + 27, 14, 23, 26);
        fill(white, x + 32, 9, 23, 27);
        for (let j = 0; j < 4; j++) fill(grey, x + 36, 14 + 5 * j, 15, 2);
      } else {
        fill(white, x + 32, 18, 22, 21);
        fill(white, x + 29, 13, 28, 3);
        fill(white, x + 38, 9, 9, 5);
        for (let j = 0; j < 3; j++) fill(grey, x + 36 + 6 * j, 21, 2, 15);
      }
      g.textAlign = "center";
      label(title, x + 42, 51, 12, 76);
    }
  });
}
