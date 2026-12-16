import type { SceneMesh } from "./types.ts";
import type { WebGLProgramParametersWithUniforms } from "three";
import type { Edge } from "./types.ts";
import type { CanvasTexture } from "three";
import { RepeatWrapping } from "three";
import { canvas } from "./build.ts";

// Streaming a building out releases the canvas behind each map.
let inscriptions: CanvasTexture,
  terrazzo: CanvasTexture,
  cladding: CanvasTexture,
  frit: CanvasTexture;

// UVs on the fitted surfaces, from the name above the court to the little
// switches beside the doors. All the heights below are atlas coordinates.
function lettering() {
  const map = canvas(1536, 1024, (g) => {
    const steel = "#d5d4d0";
    g.textAlign = "center";
    g.textBaseline = "middle";
    function fill(
      color: string | CanvasGradient,
      x: number,
      y: number,
      w: number,
      h: number,
    ) {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    }
    function type(
      s: string,
      size: number,
      color: string | CanvasGradient,
      x: number,
      y: number,
      max: number,
    ) {
      g.fillStyle = color;
      g.font = "900 " + size + "px Arial";
      g.fillText(s, x, y, max);
    }
    function tint(y: number, h: number, colors: any) {
      const blend = g.createLinearGradient(0, y, 0, y + h);
      colors.forEach((c: string, i: number) =>
        blend.addColorStop(i / (colors.length - 1), c),
      );
      return blend;
    }

    fill("#24232a", 0, 0, 1536, 1024);
    fill(tint(0, 86, ["#b4b3b9", "#dededc", "#c4c4c6"]), 0, 0, 1536, 86);
    for (let i = 1; i < 8; i++) fill("#54545a", 8 + 190 * i, 0, 1.25, 86);
    const name = "PEARL SULLIVAN ENGINEERING BUILDING";
    type(name, 60, "#59575ac0", 767, 49, 1487);
    type(name, 60, "#18181e", 768, 45, 1487);
    type(
      name,
      60,
      tint(24, 42, ["#47474e", "#25242b", "#2f2d34"]),
      768,
      43,
      1487,
    );

    // Charcoal enamel return inside the canopy.
    fill(tint(102, 408, ["#25272b", "#353439", "#222328"]), 6, 102, 481, 408);
    for (let i = 1; i < 4; i++) fill("#0e0e13", 12 + 117.5 * i, 103, 1.7, 410);
    fill("#131318", 12, 265, 470, 1.6);
    const brushed = tint(326, 65, ["#f7f4e7", "#999c9a", "#e8e4d8", "#989892"]);
    for (const [s, y] of [
      ["WATERLOO", 341],
      ["ENGINEERING", 372],
    ] as [string, number][]) {
      type(s, 33, "#131315", 238, y + 3, 188);
      type(s, 33, brushed, 240, y, 188);
    }
    type("E7 FRONT ENTRANCE", 7.2, steel, 190, 394, 93);

    // Campus marker and the accessible operating switch on each post.
    fill("#15161a", 489, 99, 137, 412);
    for (let i = 0; i < 4; i++)
      fill(
        ["#fff8b5", "#ffe77d", "#ffdc3e", "#f3b91e"][i],
        496 + i * 31,
        136,
        31,
        21,
      );
    type("E7", 34, "#ffcf35", 558, 209, 85);
    type("Pearl Sullivan", 13, steel, 558, 242, 101);
    type("Engineering", 13, steel, 558, 257, 101);
    fill("#0d161c", 840, 101, 126, 234);
    fill("#273b5d", 850, 112, 106, 132);
    type("♿", 88, "#f8f9fb", 903, 180, 93);
    type("PUSH", 18, steel, 903, 273, 77);
    fill("#56c599", 877, 305, 51, 5);

    fill("#108a51", 626, 99, 208, 112);
    fill("#f6f4dc", 695, 112, 68, 88);
    fill("#108a51", 703, 122, 50, 79);
    g.fillStyle = "#fcfffa";
    g.beginPath();
    g.arc(734, 133, 7.5, 0, 2 * Math.PI);
    g.fill();
    g.lineWidth = 8;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = "#fcfffa";
    g.beginPath();
    g.moveTo(711, 151);
    g.lineTo(724, 146);
    g.lineTo(741, 157);
    g.lineTo(750, 154);
    g.moveTo(727, 147);
    g.lineTo(719, 165);
    g.lineTo(736, 172);
    g.lineTo(731, 187);
    g.moveTo(719, 165);
    g.lineTo(710, 178);
    g.lineTo(694, 174);
    g.moveTo(775, 157);
    g.lineTo(811, 157);
    g.moveTo(797, 144);
    g.lineTo(811, 157);
    g.lineTo(797, 170);
    g.stroke();

    // Satin stainless lift doors and four finishes for the closed
    // rooms. The handle, frame and vision slit have their own reveals.
    const reflection = g.createLinearGradient(966, 0, 1112, 0);
    for (const [v, c] of [
      [0, "#9a9b9d"],
      [0.25, "#b5b6b6"],
      [0.58, "#d1d0ce"],
      [0.68, "#b7b6b4"],
      [1, "#9a9a9a"],
    ] as [number, string][])
      reflection.addColorStop(v, c);
    fill(reflection, 972, 113, 137, 390);
    for (let i = 0; i < 392; i++)
      if ((i * 7) % 19 < 7) fill("#3935300c", 972, 113 + i, 137, 1);
    for (const [x, bottom, top] of [
      [1126, "#bb8b62", "#cfaa80"],
      [1230, "#35353a", "#44434a"],
      [1333, "#bebcb8", "#dfdfdb"],
      [1435, "#d3cfbf", "#dfdcd3"],
    ] as [number, string, string][]) {
      fill(tint(776, 244, [top, bottom]), x - 3, 776, 103, 245);
      if (x === 1126)
        for (let i = 0; i < 102; i++) {
          const j = (i * 17) % 13;
          fill(
            j < 4 ? "#542e0d15" : "#ffedbe14",
            x - 2 + i,
            778 + j,
            1,
            185 + j * 4,
          );
        }
      fill("#14121360", x, 780, 98, 3);
      fill("#14121337", x, 780, 3, 233);
      fill("#14121337", x + 95, 780, 3, 233);
      fill("#b1aba2", x + 82, 890, 9, 20);
      fill("#777879", x + 84, 890, 4, 3);
      fill("#292b30", x, 1009, 98, 5);
      fill("#9e9c95", x + 4, 992, 89, 16);
    }

    // Brass display. Keep the density and line lengths of the engraved
    // and illuminated rows without including individual donor names.
    fill(
      tint(514, 510, ["#93745a", "#a98966", "#b59366", "#8c6c52"]),
      4,
      513,
      1108,
      511,
    );
    for (let i = 0; i < 47; i++) {
      const y = 518 + i * 10.7;
      fill("#44372d55", 6, y, 1102, 0.74);
      fill("#ead1a83f", 6, y + 1.1, 1102, 0.68);
    }
    fill(
      tint(866, 63, ["#b1a18a", "#dfd1ad", "#e4d9b7", "#d8cba9"]),
      9,
      866,
      1096,
      63,
    );
    for (let i = 0; i < 11; i++) {
      const x = 62 + i * 99.1;
      fill("#4e403859", x - 50, 518, 1, 500);
      for (let j = 0; j < 11; j++) {
        const width = 18 + ((i * 17 + j * 19) % 42);
        fill("#7a695d", x - width * 0.5, 873 + j * 4.5, width, 0.84);
        fill("#d8cba9", x + ((j % 3) - 1) * 4, 873 + j * 4.5, 1.6, 0.84);
      }
      for (let j = 0; j < 7 + ((i * 13) % 8); j++) {
        const width = 20 + ((i * 29 + j * 11) % 37),
          y = 839 - j * 8;
        fill("#fbeeb331", x - width * 0.5 - 1, y - 2, width + 2, 6);
        fill("#fffbdf", x - width * 0.5, y, width, 2.1);
        fill("#aa8861", x + ((j % 3) - 1) * 7, y, 2.2, 2.1);
      }
    }
    // Feather the light across each glass panel, with a little spill on
    // the neighbouring unlit one. Preserve the actual metal perimeter.
    for (const [y, colors] of [
      [103, ["#b9b0a1", "#e7e2d0", "#f2efdc", "#ddd8c9", "#b0a899"]],
      [356, ["#afa69c", "#9e9890", "#98918b", "#a49a90", "#c4baa8"]],
    ] as [number, string[]][]) {
      fill(tint(y, 248, colors), 1121, y, 415, 248);
      const edge = g.createLinearGradient(1122, 0, 1530, 0);
      for (const [x, c] of [
        [0, "#6d625774"],
        [0.11, "#fff6e800"],
        [0.9, "#fff6e800"],
        [1, "#6d625781"],
      ] as [number, string][])
        edge.addColorStop(x, c);
      fill(edge, 1122, y, 411, 248);
    }

    // Grey nosing, grooved grip and warm side wash on the stair.
    fill(tint(615, 92, ["#847e7a", "#aea8a0", "#bdb7af"]), 1120, 615, 416, 96);
    fill(tint(706, 63, ["#746960", "#b3aaa2", "#80756c"]), 1120, 707, 416, 61);
    fill("#514b46", 1120, 676, 416, 10);
    for (const y of [677, 680, 683]) fill("#aaa49f", 1120, y, 416, 1);
    const edges = g.createLinearGradient(1128, 0, 1520, 0);
    for (const [x, c] of [
      [0, "#fff4d8"],
      [0.033, "#ffebc98a"],
      [0.157, "#ffefdf0d"],
      [0.5, "#ffefdf00"],
      [0.843, "#ffefdf0d"],
      [0.967, "#ffebc98a"],
      [1, "#fff4d8"],
    ] as [number, string][])
      edges.addColorStop(x, c);
    fill(edges, 1122, 619, 407, 142);
  });
  map.flipY = false;
  return map;
}

// The long word reads southward under the first red stair. The larger
// squares in the mosaic follow the same joints as the fine field tiles.
function inlay() {
  const map = canvas(504, 2604, (g) => {
    g.scale(12, 12);
    const block = (x: number, y: number, a: number, b: number, c: string) => {
      g.fillStyle = c;
      g.fillRect(x, y, a, b);
    };
    const mid = "#99938f",
      dark = "#756e69",
      light = "#c6c0b8",
      chalk = "#ddd7ca";
    block(0, 0, 42, 217, mid);
    for (let row = 0; row < 20; row++) {
      const y = 4 + row * 11;
      for (let col = 0; col < 5; col++) {
        const x = col * 10 - 3,
          k = (row * 7 + col * 3) % 11;
        block(x, y, 9, 10, k < 5 ? dark : k < 9 ? light : mid);
        if (k < 6) block(x + 1, y + 1, k + 3, 8, mid);
        if (k % 3 === 0) block(x + 5, y + 3, 4, 7, dark);
        if (k === 8) block(x, y + 1, 9, 2, mid);
        if (k % 4 === 0) block(x + 5, y + 4, 1, 1, chalk);
        block(x + 9, y - 1, 1, 1, k % 2 ? light : dark);
      }
    }
    block(17, 59, 10, 80, dark);
    g.save();
    g.translate(21.8, 99);
    g.rotate(Math.PI * 0.5);
    g.scale(1 / 12, 1 / 12);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = chalk;
    g.font = "900 152px Arial";
    for (const [i, letter] of [..."WATERLOO"].entries())
      g.fillText(letter, (i - 3.5) * 117, 4, 116);
    g.restore();
    for (let y = 0; y < 217; y++) {
      for (let x = 0; x < 42; x++) {
        const r = (x * 23 + y * 17 + x * y * 11) % 13;
        if (r < 4) block(x, y, 1, 1, "#1f16120a");
        else if (r > 9) block(x, y, 1, 1, "#fff8ec09");
      }
      block(0, y, 42, 0.065, "#4438327a");
    }
    for (let x = 0; x < 42; x++) block(x, 0, 0.065, 217, "#4438327a");
  });
  map.flipY = false;
  return map;
}

// Stagger the porcelain joints across the high black returns. These UVs
// are in metres, so the tile course continues past the openings.
function blackTile() {
  const map = canvas(512, 512, (g) => {
    g.fillStyle = "#121317";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3; i++) {
      for (let j = -1; j < 2; j++) {
        const x = (i * 512) / 3 + 1.2,
          y = j * 256 + 1.2 + (i === 1 ? 128 : 0);
        const fade = g.createLinearGradient(x, y, x + 15, y + 260);
        fade.addColorStop(0, "#36353a");
        fade.addColorStop(0.5, (i + j) % 2 ? "#313136" : "#2f2f34");
        fade.addColorStop(1, "#2c2c30");
        g.fillStyle = fade;
        g.fillRect(x, y, 168.6, 253.9);
        g.fillStyle = "#545459";
        g.fillRect(x, y, 168.6, 0.87);
      }
    }
  });
  map.wrapS = map.wrapT = RepeatWrapping;
  map.flipY = false;
  return map;
}

// The two large inscriptions share the UVs of the actual glass. The
// zero coordinate is reserved for the clear area above and below.
function glassInk() {
  const map = canvas(1152, 304, (g) => {
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#c8beb693";
    g.font = "300 150px Arial";
    g.fillText("OUT   REACH", 576, 99, 1098);
    g.clearRect(0, 80, 1152, 33);
    g.font = "8px Arial";
    for (let i = 0; i < 4; i++) {
      g.fillText(
        "WATERLOO ENGINEERING OUTREACH    ".repeat(8),
        576,
        84 + 8 * i,
        1098,
      );
    }
    g.fillStyle = "#ece9dcb0";
    g.font = "bold 92px Arial";
    g.fillText("R O B O H U B", 576, 251, 1070);
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    for (let x = 12; x < 1140; x += 6) {
      for (let y = 198; y < 300; y += 6) {
        g.moveTo(x + 1.63, y);
        g.arc(x, y, 1.63, 0, Math.PI * 2);
      }
    }
    g.fill();
  });
  map.flipY = false;
  return map;
}

export function finishEngineering(mesh: SceneMesh, name: string) {
  const m = mesh.material;
  if (name === "PSE signwork" || name === "PSE illuminated panels") {
    m.color.set(0xffffff);
    if (!inscriptions?.image) inscriptions = lettering();
    m.map = inscriptions;
    if (name === "PSE illuminated panels") {
      m.emissiveMap = m.map;
      m.emissive.set(0xffffff);
      m.emissiveIntensity = 0.401;
    }
  }
  if (name === "PSE terrazzo inlay") {
    m.color.set(0xffffff);
    if (!terrazzo?.image) terrazzo = inlay();
    m.map = terrazzo;
  }
  if (name === "Clear interior glazing") {
    if (!frit?.image) frit = glassInk();
    m.map = frit;
    m.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `if (vMapUv.x > 0.001) {
          vec4 film = texture2D(map, vMapUv);
          diffuseColor.rgb = mix(diffuseColor.rgb, film.rgb, film.a);
          diffuseColor.a = max(diffuseColor.a, film.a);
        }`,
      );
    };
  }
  if (name === "PSE polished return") m.envMapIntensity = 1.61;
  if (name === "Black porcelain") {
    if (!cladding?.image) cladding = blackTile();
    m.map = cladding;
    m.color.set(0xffffff);
    m.roughness = 0.458;
    m.metalness = 0.189;
  }
  if (name === "Vermilion folded steel") {
    m.color.set(0xcd182e);
    m.roughness = 0.32;
    m.metalness = 0.229;
  }
}
