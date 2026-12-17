import type { SceneMesh } from "./types.ts";
import type { CanvasTexture, MeshStandardMaterial } from "three";
import { RepeatWrapping } from "three";
import { maple } from "./door-panels.ts";
import { canvas } from "./build.ts";

// The two residence halls have different arrangements of the same bedroom
// lights. Each group includes its metal infill and both blind tracks. The
// lower rows hold lettering and small details for the public rooms.
let sheet: CanvasTexture, leadlights: CanvasTexture, flutes: CanvasTexture;
function joinery(material: MeshStandardMaterial) {
  const map = (sheet ??= canvas(1024, 1024, (g) => {
    function rect(
      x: number,
      y: number,
      w: number,
      h: number,
      color: string | CanvasGradient,
    ) {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    }
    const center = (
      s: string,
      x: number,
      y: number,
      size: number,
      width: number,
      c: string,
    ) => {
      g.fillStyle = c;
      g.font = "bold " + size + "px Arial";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(s, x, y, width);
    };
    for (let i = 0; i < 8; i++) {
      g.save();
      g.translate(256 * (i % 4), 112 * (i >> 2));
      rect(0, 0, 256, 112, "#392e2e");
      for (let k = 0; k < 5; k++) {
        const x = 5 + 49 * k;
        rect(x, 5, 49, 102, "#4a4546");
        rect(x + 1, 5, 47, 100, ["#58565a", "#59585d", "#59565a"][(k + i) % 3]);
        if (!((i % 3) + k)) rect(x + 30, 9, 10, 4, "#29282a");
      }
      const starts = [
        [0, 4],
        [1, 3],
        [0, 3],
        [1, 4],
      ][i % 4];
      for (const k of starts) {
        const x = 6 + k * 49;
        rect(x - 1, 4, 49, 103, "#2e2a2a");
        const ref = g.createLinearGradient(x, 6, x + 38, 100);
        ref.addColorStop(0, "#8faaba");
        ref.addColorStop(0.65, "#526a77");
        ref.addColorStop(1, "#2a373f");
        rect(x + 1, 7, 45, 95, ref);
        const curtain = [43, 31, 14, 44, 27, 41, 9][(11 * i + 4 * k) % 7];
        for (let col = 0; col < Math.min(42, curtain); col += 4) {
          rect(x + col + 1, 7, 4, 94, "#c0c8d0");
          rect(x + col + 2, 7, 1.1, 94, "#dce4e7");
          rect(x + col + 4, 7, 1.2, 94, "#a2aeb7");
        }
        rect(x + 1, 7, 45, 8, "#14191f29");
        rect(x, 99, 47, 3, "#424343");
        rect(x, 105, 47, 2, "#8a8787");
      }
      g.restore();
    }

    // Directory at Sweeney Hall, coloured by wing as on the campus guide.
    rect(0, 224, 252, 224, "#e8e7e2");
    center("ST. JEROME’S", 126, 242, 20, 225, "#59483f");
    center("U N I V E R S I T Y", 126, 260, 11, 204, "#59483f");
    const wings = [
      ["Main Entry & Sweeney Hall", "#ac3356", "↑"],
      ["Classrooms & Library  •  SJ1", "#744669", "→"],
      ["J.R. Finn", "#87ab52", "→"],
      ["Letson Community Centre", "#12725c", "→"],
      ["Louis Hall", "#43718c", "→"],
      ["Notre Dame Chapel", "#6f3c63", "→"],
      ["Academic Centre  •  SJ2", "#d28b38", "↖"],
    ];
    wings.forEach(([text, color, arrow], i) => {
      const y = 276 + i * 24;
      rect(11, y, 21, 19, color);
      center(arrow, 21, y + 9, 17, 19, "#ffffff");
      g.fillStyle = "#2d3633";
      g.textAlign = "left";
      g.font = "bold 15px Arial";
      g.fillText(text, 40, y + 10, 201);
    });
    // Pressed glass blocks on the covered approach to Finn.
    rect(252, 224, 319, 224, "#a5aaa3");
    for (let j = 0; j < 9; j++) {
      for (let i = 0; i < 24; i++) {
        const x = 254 + 13.1 * i,
          y = 226 + j * 24.1;
        const lens = g.createRadialGradient(
          x + 5,
          y + 13,
          3,
          x + 5,
          y + 13,
          11,
        );
        lens.addColorStop(0, (i + j) % 2 ? "#81918c" : "#96a49e");
        lens.addColorStop(0.6, "#65786a");
        lens.addColorStop(0.82, "#ceccb6");
        lens.addColorStop(1, "#45504b");
        rect(x, y, 12, 23, lens);
        rect(x + 1, y + 3, 1, 18, "#c0c9be");
      }
    }
    // Hanging banners above the bridge and the gallery.
    for (let i = 0; i < 2; i++) {
      const x = 572 + i * 135,
        c = i ? "#545454" : "#235246";
      rect(x, 224, 135, 224, "#f3f1e9");
      g.beginPath();
      g.moveTo(x + 34, 279);
      g.lineTo(x + 100, 279);
      g.quadraticCurveTo(x + 100, 348, x + 67, 362);
      g.quadraticCurveTo(x + 34, 347, x + 34, 279);
      g.fillStyle = c;
      g.fill();
      g.save();
      g.translate(x + 66, 311);
      g.rotate(-0.47);
      rect(-26, -6, 52, 11, "#cf9e3c");
      rect(-21, 9, 42, 3, "#dbc490");
      g.restore();
      center(i ? "WATERLOO" : "ST. JEROME’S", x + 67, 385, 16, 113, c);
      center("U N I V E R S I T Y", x + 67, 402, 10, 98, c);
    }
    rect(842, 224, 182, 224, "#175044");
    center("S J U", 933, 277, 41, 158, "#fdf6e3");
    for (const [j, text] of [
      "Welcome to",
      "St. Jerome’s",
      "University",
    ].entries())
      center(text, 933, 339 + 29 * j, 22, 155, "#fffbee");

    const labels = [
      "SIEGFRIED HALL",
      "RYAN HALL",
      "RESIDENCE ENTRY",
      "ST. JEROME’S UNIVERSITY",
      "ST. JEROME’S UNIVERSITY",
      "SWEENEY HALL",
      "JRF  –  J.R. Finn",
      "DOUGLAS R. LETSON COMMUNITY CENTRE",
      "SJ1   •   CLASSROOMS & LIBRARY",
      "THE FUNCKEN",
      "Notre Dame Chapel",
      "SJ2   •   ACADEMIC CENTRE",
      "Welcome",
      "Group Study",
      "GRILL",
      "DELI",
    ];
    labels.forEach((text, i) => {
      const x = (i % 2) * 512,
        y = 448 + 44 * (i >> 1);
      const color = [
        "#61392f",
        "#61392f",
        "#353233",
        "#824335",
        "#654237",
        "#424646",
        "#69726e",
        "#3f4446",
        "#1e5041",
        "#33332e",
        "#4f453a",
        "#164c3c",
        "#dedcd5",
        "#e1dfd8",
        "#363538",
        "#363538",
      ][i];
      rect(x, y, 512, 44, color);
      center(text, x + 257, y + 24, 34, 488, "#10141a5a");
      center(
        text,
        x + 256,
        y + 22,
        34,
        488,
        i === 12 || i === 13 ? "#403f3d" : "#fffdf6",
      );
    });

    // Book spines are a single surface inside the library shelving.
    const palette = [
      "#a5875b",
      "#563b31",
      "#345050",
      "#3b4156",
      "#7a342d",
      "#644435",
      "#36484e",
      "#af9e82",
    ];
    for (let j = 0; j < 6; j++) {
      const y = 800 + 37 * j;
      rect(0, y, 512, 39, "#2d211d");
      for (let x = 0; x < 512;) {
        const i = (x * 17 + 31 * j) % 493;
        const w = 4 + (i % 6),
          h = 24 + (i % 10);
        rect(x, y + 34 - h, w - 0.7, h, palette[i % palette.length]);
        rect(x + 1, y + 36 - h, w - 2.5, 2, "#d8cc947e");
        rect(x + 1, y + 27, w - 2.5, 5, "#e0dfd2");
        x += w;
      }
      rect(0, y + 34, 512, 3, "#aa815e");
    }
    // The four leaded windows have separate came patterns. The lamp,
    // rose, scales and open book are drawn here at atlas resolution.
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(512 + i * 128, 800);
      rect(0, 0, 128, 224, "#292627");
      g.strokeStyle = "#24292f";
      g.lineWidth = 2.8;
      g.lineJoin = "round";
      function tile(fill: string) {
        g.closePath();
        g.fillStyle = fill;
        g.fill();
        g.stroke();
      }
      function panel(color: string, ...points: number[][]) {
        g.beginPath();
        for (const [x, y] of points) g.lineTo(x, y);
        tile(color);
      }
      function roundel(x: number, y: number, r: number, color: string) {
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        tile(color);
      }
      const gold = "#edbe58",
        ivory = "#ede8c7",
        blue = "#3976b4";
      const fields = [
        ["#306cac", "#285a90", "#3d87af", "#7dc1b3"],
        ["#577791", "#799fb6", "#b5d2d2", "#7bb2bc"],
        ["#527c46", "#315e49", "#74a457", "#286f68"],
        ["#7f9599", "#b0bec5", "#7499ac", "#7c95af"],
      ];
      const glass = fields[i];
      for (let j = 0; j < 9; j++)
        for (let k = 0; k < 5; k++) {
          const c = glass[(3 * j + k + ((j ^ k) % 3)) % 4];
          rect(5 + 24 * k, 5 + 24 * j, 21.5, 21.5, c);
        }
      for (const side of [-1, 1]) {
        g.save();
        g.translate(64, 0);
        g.scale(side, 1);
        panel(glass[1], [58, 216], [47, 204], [47, 60], [58, 58]);
        panel(
          glass[3],
          [58, 58],
          [47, 60],
          [32, 36],
          [0, 16],
          [0, 5],
          [40, 24],
        );
        panel(glass[0], [58, 216], [47, 204], [0, 204], [0, 216]);
        g.restore();
      }
      if (i === 0) {
        roundel(64, 80, 32, ivory);
        panel(
          "#b4553c",
          [60, 59],
          [68, 59],
          [68, 71],
          [79, 71],
          [79, 77],
          [68, 77],
          [68, 94],
          [60, 94],
          [60, 77],
          [48, 77],
          [48, 71],
          [60, 71],
        );
        panel(
          gold,
          [23, 103],
          [105, 103],
          [95, 126],
          [70, 140],
          [70, 162],
          [92, 176],
          [92, 181],
          [36, 181],
          [36, 176],
          [58, 162],
          [58, 140],
          [33, 126],
        );
        panel("#ac6033", [23, 103], [105, 103], [101, 111], [27, 111]);
        roundel(64, 149, 8, ivory);
      } else if (i === 1) {
        roundel(64, 113, 51, "#265286");
        for (let k = 0; k < 6; k++) {
          g.save();
          g.translate(64, 113);
          g.rotate((k * Math.PI) / 3);
          panel("#4d864c", [0, -14], [15, -43], [0, -70], [-15, -43]);
          g.beginPath();
          g.moveTo(0, -6);
          g.quadraticCurveTo(-41, -57, 0, -45);
          g.quadraticCurveTo(41, -57, 0, -6);
          tile(ivory);
          roundel(0, -11, 8, gold);
          g.restore();
        }
        roundel(64, 113, 7, "#93452c");
      } else if (i === 2) {
        panel(
          gold,
          [43, 171],
          [58, 163],
          [60, 63],
          [64, 51],
          [69, 63],
          [71, 163],
          [85, 171],
          [85, 177],
          [43, 177],
        );
        panel(
          gold,
          [18, 76],
          [64, 68],
          [110, 76],
          [104, 83],
          [64, 77],
          [24, 83],
        );
        roundel(64, 72, 10, "#aa603a");
        for (const x of [30, 98]) {
          panel(blue, [x - 20, 129], [x, 81], [x + 20, 129]);
          panel(
            gold,
            [x - 22, 127],
            [x + 22, 127],
            [x + 12, 139],
            [x, 144],
            [x - 12, 139],
          );
        }
      } else {
        panel(
          "#a53d48",
          [49, 43],
          [79, 43],
          [79, 81],
          [104, 81],
          [104, 111],
          [79, 111],
          [79, 160],
          [64, 179],
          [49, 160],
          [49, 111],
          [24, 111],
          [24, 81],
          [49, 81],
        );
        for (const side of [-1, 1]) {
          panel(
            ivory,
            [64, 88],
            [64 + side * 24, 77],
            [64 + side * 31, 81],
            [64 + side * 31, 134],
            [64 + side * 24, 131],
            [64, 141],
          );
          for (let j = 0; j < 5; j++) {
            const y = 94 + j * 8;
            panel(
              "#b18a46",
              [64 + side * 6, y],
              [64 + side * 23, y - 6],
              [64 + side * 23, y - 5],
              [64 + side * 6, y + 1],
            );
          }
        }
      }
      g.restore();
    }
  }));
  map.flipY = false;
  map.userData.sharedCampus = true;
  // Only the backlit panes transmit daylight into the chapel.
  const glow = (leadlights ??= canvas(256, 256, (g) => {
    g.fillStyle = "#000";
    g.fillRect(0, 0, 256, 256);
    g.drawImage(
      map.image,
      map.image.width / 2,
      (map.image.height * 25) / 32,
      map.image.width / 2,
      (map.image.height * 7) / 32,
      128,
      200,
      128,
      56,
    );
  }));
  glow.flipY = false;
  glow.userData.sharedCampus = true;
  material.emissiveMap = glow;
  material.emissive.setRGB(0.316, 0.315, 0.304);
  material.map = map;
  material.color.set(0xffffff);
  material.roughness = 0.56;
  material.metalness = 0.09;
}

// The site and hall finish names come from the editable Blender collections.
export function stjFinish(
  mesh: SceneMesh,
  name: string,
  tx: Record<string, MeshStandardMaterial>,
) {
  if (name === "St Jerome • joinery") return joinery(mesh.material);
  if (name === "St Jerome • maple") {
    mesh.material = maple().clone();
    mesh.material.color.setRGB(1.085, 0.838, 0.536);
    mesh.material.normalScale.setScalar(0.16);
  }
  if (name === "St Jerome • wood floor") {
    mesh.material = tx.wood.clone();
    mesh.material.color.setRGB(3.422, 3.73, 3.431);
    mesh.material.normalScale.setScalar(0.149);
  }
  if (name === "St Jerome • fieldstone") {
    mesh.material = tx.marble.clone();
    mesh.material.color.setRGB(1.391, 1.353, 1.136);
    mesh.material.normalScale.setScalar(0.411);
  }
  if (name === "St Jerome • verdigris") {
    mesh.material = tx.pebbled.clone();
    mesh.material.color.setRGB(0.38, 0.568, 0.457);
    mesh.material.normalScale.setScalar(0.194);
    mesh.material.metalness = 0.342;
    mesh.material.roughness = 0.493;
  }
  if (name === "St Jerome • screen") {
    // Vertical metal folds around the residential mechanical penthouse.
    const map = (flutes ??= canvas(128, 8, (g) => {
      for (let x = 0; x < 128; x++) {
        const v =
          203 +
          Math.round(
            32 * Math.sin((Math.PI * x) / 8) + 13 * Math.cos((Math.PI * x) / 4),
          );
        g.fillStyle = "rgb(" + v + "," + (v + 3) + "," + (v + 7) + ")";
        g.fillRect(x, 0, 1, 8);
      }
    }));
    map.wrapS = map.wrapT = RepeatWrapping;
    map.userData.sharedCampus = true;
    mesh.material.map = map;
  }
  if (name === "St Jerome • russet" || name === "St Jerome • brown") {
    const red = name === "St Jerome • russet";
    const wall = tx.brick.clone();
    wall.color.setRGB(
      ...((red ? [1.23, 0.98, 1.14] : [0.966, 1.307, 1.287]) satisfies [
        number,
        number,
        number,
      ]),
    );
    wall.normalScale.setScalar(0.28);
    mesh.material = wall;
  } else if (name === "St Jerome • asphalt") {
    mesh.material = tx.road.clone();
    mesh.material.color.setRGB(1.39, 1.438, 1.493);
  } else if (name === "St Jerome • walk") mesh.material = tx.path;
  else if (name === "St Jerome • mulch") mesh.material = tx.humus;
  else if (name === "St Jerome • gravel") mesh.material = tx.ballast;
  else if (name === "Paving • buff") mesh.material = tx.herring;
  else if (name === "St Jerome • pavers") mesh.material = tx.pavers;
  else if (name === "Carpet tiles") mesh.material = tx.broadloom;
  else if (name === "Polished concrete") {
    mesh.material = tx.terrazzo.clone();
    mesh.material.color.setRGB(1.619, 2.062, 2.493);
    mesh.material.normalScale.setScalar(0.091);
    mesh.material.roughness = 0.49;
  }
}
