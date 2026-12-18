import type { SceneMesh } from "./types.ts";
import type { CanvasTexture, MeshStandardMaterial } from "three";
import { DoubleSide, RepeatWrapping } from "three";
import { canvas } from "./build.ts";

// The chapel and manor use rounded, irregular fieldstone. Bisect the space
// between neighbouring stones on a repeating, lightly jittered lattice.
function fieldstone() {
  const count = 8,
    pitch = 512 / count;
  let seed = 265;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rocks = Array.from(
    { length: count * count },
    (): [number, number, string] => [
      random() * 0.85,
      random() * 0.85,
      [
        "#736c6b",
        "#978877",
        "#aa8d7b",
        "#988073",
        "#625658",
        "#a68e7b",
        "#787171",
      ][Math.floor(random() * 7)],
    ],
  );
  function rock(i: number, j: number): [number, number, string] {
    const [u, v, c] =
      rocks[((i + count) % count) + count * ((j + count) % count)];
    return [(i + u) * pitch, (j + v) * pitch, c];
  }
  return canvas(512, 512, (g) => {
    g.fillStyle = "#d6c8b0";
    g.fillRect(0, 0, 512, 512);
    g.lineJoin = "round";
    for (let i = -1; i <= count; i++) {
      for (let j = -1; j <= count; j++) {
        const [x, y, c] = rock(i, j);
        let rim = [
          [-90, -90],
          [90, -90],
          [90, 90],
          [-90, 90],
        ];
        for (let u = i - 2; u <= i + 2; u++) {
          for (let v = j - 2; v <= j + 2; v++) {
            if (u === i && v === j) continue;
            const [a, b] = rock(u, v),
              dx = a - x,
              dy = b - y;
            const gap = ([p, q]: number[]) =>
              p * dx + q * dy - (dx * dx + dy * dy) / 2;
            const next: number[][] = [];
            let p = rim.at(-1)!;
            for (const q of rim) {
              const l = gap(p),
                r = gap(q);
              if (l * r < 0)
                next.push(p.map((d, k) => d + ((q[k] - d) * l) / (l - r)));
              if (r <= 0) next.push(q);
              p = q;
            }
            rim = next;
          }
        }
        const r = rim.map(([p, q]) => [x + p * 0.868, y + q * 0.868]);
        const mid = (i: number) =>
          r[i].map((n, k) => 0.5 * (n + r[(i + 1) % r.length][k]));
        g.beginPath();
        g.moveTo(...(mid(r.length - 1) as [number, number]));
        r.forEach(([p, q], k) => {
          const [a, b] = mid(k),
            [c, d] = mid((k + r.length - 1) % r.length);
          g.lineTo(0.73 * p + 0.27 * c, 0.73 * q + 0.27 * d);
          g.quadraticCurveTo(p, q, 0.65 * p + 0.35 * a, 0.65 * q + 0.35 * b);
        });
        g.lineWidth = 2;
        g.strokeStyle = "#675952";
        g.stroke();
        const tone = g.createLinearGradient(x - 20, y - 31, x + 16, y + 28);
        tone.addColorStop(0, "#836f66");
        tone.addColorStop(0.51, c);
        tone.addColorStop(1, "#b39a84");
        g.fillStyle = tone;
        g.fill();
      }
    }
    // Aggregate scattered across both the stones and the mortar.
    const pixels = g.getImageData(0, 0, g.canvas.width, g.canvas.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const grain = 44 * (random() + random() - 1);
      for (let c = 0; c < 3; c++) pixels.data[i + c] += grain;
    }
    g.putImageData(pixels, 0, 0);
  });
}

function shakes() {
  return canvas(512, 512, (g) => {
    for (let j = 0; j < 8; j++) {
      const y = j * 64;
      g.fillStyle = "#332c2a";
      g.fillRect(0, y, 512, 64);
      for (let k = -1; k < 16; k++) {
        const x = k * 32 + (j % 2) * 16;
        const tone = g.createLinearGradient(x, y, x, y + 64);
        tone.addColorStop(0, "#b39683");
        tone.addColorStop(0.13, "#846d60");
        tone.addColorStop(0.87, "#65524c");
        tone.addColorStop(1, "#433637");
        g.fillStyle = tone;
        g.fillRect(x, y + 5, 31, 59);
        for (let i = 0; i < 10; i++) {
          g.fillStyle = (3 * k + j + i) % 4 ? "#24170f22" : "#ffefdd14";
          g.fillRect(x + i * 3 + 0.7, y + 6, 1 + ((k + j + 5) % 2), 56);
        }
      }
    }
  });
}

// UVs for these closed bays replace the wall faces they occupy. The first
// six rows distinguish shades, hopper lights, stairwells and fixed doors.
// The last two include leaded chapel glass and the signs facing Westmount.
function openings() {
  const map = canvas(1024, 1024, (g) => {
    const fill = (
      x: number,
      y: number,
      w: number,
      h: number,
      c: string | CanvasGradient,
    ) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };
    function word(
      text: string,
      x: number,
      y: number,
      w: number,
      h: number,
      c: string,
      family = "Arial",
    ) {
      g.fillStyle = c;
      g.font = "bold " + h + "px " + family;
      g.textBaseline = "middle";
      g.textAlign = "center";
      g.fillText(text, x, y, w);
    }
    function windowBay(i: number, j: number) {
      const n = [1, 3, 2, 3, 2, 3][i],
        w = 108 / n;
      const metal = i === 3 || i === 4 ? "#463d38" : "#d7d5ce";
      const shade = j === 5 ? "#aca391" : "#485259";
      const pane = g.createLinearGradient(0, 11, 10, 117);
      pane.addColorStop(0, j === 5 ? "#dbe1e1" : "#667682");
      pane.addColorStop(0.67, shade);
      pane.addColorStop(0.96, j === 5 ? "#979b8c" : "#232d33");
      fill(0, 0, 128, 128, "#292322");
      fill(6, 6, 116, 116, metal);
      fill(10, 10, 108, 107, pane);
      for (let k = 0; k < n; k++) {
        const x = 10 + w * k;
        if (i === 0 || j === 2 || (j === 4 && k === 1)) {
          const length =
            i === 0 ? [23, 51, 77, 39, 68][j] : 28 + (((k + 4) * j * 7) % 64);
          fill(x, 10, w, length, j === 3 ? "#867b6a" : "#b7b4a9");
          for (let p = 11; p < 10 + length; p += 4)
            fill(x, p, w, 1, "#69665966");
        } else if (j === 1 && !k) {
          for (let p = 0; p < w * 0.68; p += 5) {
            fill(x + p, 10, 5, 107, "#999890");
            fill(x + p, 10, 1.4, 107, "#76716d");
          }
        }
        if (k) {
          fill(x - 2, 10, 4.5, 107, "#2a2828");
          fill(x - 2, 10, 2.15, 107, metal);
        }
      }
      if (i === 5 && j < 2) {
        fill(10, 37, 108, 7, "#a1805e");
        fill(10, 44, 108, 6, "#ddd9c6");
        for (let k = 0; k < 11; k++) {
          const x = 13 + k * 9,
            h = 9 + ((k * 11) % 12);
          fill(
            x,
            38 - h,
            6,
            h,
            ["#ab8654", "#a3aaa2", "#8a7163", "#545b5f"][k % 4],
          );
        }
        for (let x = 45; x < 99; x += 36) fill(x, 10, 3, 106, metal);
      }
      if (!i || i === 4 || i === 5 || j === 5) {
        const y = i === 5 ? 51 : 87;
        fill(10, y, 108, 4.6, "#242429");
        fill(10, y, 108, 2.5, metal);
      }
      fill(10, 10, 108, 10, "#18162133");
      fill(5, 119, 118, 3, i === 3 ? "#807569" : "#e3e0db");
    }
    function door(pair: boolean, j: number) {
      fill(0, 0, 128, 128, "#251f1e");
      const w = pair ? 53 : 108;
      for (let i = 0; i <= +pair; i++) {
        const x = 10 + 55 * i;
        fill(
          x,
          9,
          w,
          113,
          j === 1 ? "#d2cfc3" : j === 2 ? "#704e3c" : "#936a4e",
        );
        const start = pair ? x + 5 : x + 12;
        fill(start, 15, w - (pair ? 10 : 24), j === 1 ? 92 : 45, "#252729");
        fill(start + 2, 17, w - (pair ? 14 : 28), j === 1 ? 87 : 41, "#425360");
        fill(start + 2, 18, w - (pair ? 14 : 28), 11, "#566371");
        const grip = i ? x + 4 : x + w - 10;
        fill(grip, 66, 6, 13, "#65635c");
        fill(i ? grip + 2 : grip - 11, 69, 15, 2.5, "#d8d5c9");
        fill(x, 113, w, 9, "#908b83");
      }
    }
    function feature(i: number) {
      if (i === 7) {
        fill(0, 0, 128, 128, "#d5c9b5");
        for (let k = 0; k < 9; k++) {
          const x = 14 + k * 11.4;
          const dx = (k - 4) * 2;
          g.beginPath();
          g.moveTo(x, 6);
          g.lineTo(x + 11, 6);
          g.lineTo(x + dx + 13, 122);
          g.lineTo(x + dx, 122);
          g.closePath();
          g.fillStyle = ["#22314b", "#3b4766", "#27375b", "#445372"][k % 4];
          g.fill();
          g.strokeStyle = "#9aaab3";
          g.lineWidth = 1;
          g.stroke();
        }
        for (let y = 27; y < 120; y += 42) fill(15, y, 98, 1, "#8a98aa");
      } else if (i === 1) {
        fill(0, 0, 128, 128, "#b3b2aa");
        for (let j = 12; j < 114; j += 8) fill(12, j, 102, 4, "#594c49");
      } else if (i === 4) {
        for (let j = 0; j < 8; j++)
          for (let k = 0; k < 11; k++)
            fill(
              k * 12,
              j * 16,
              12,
              16,
              ["#bdb399", "#6a764d", "#b9c2ba", "#6c8587", "#e8debd"][
                (k * j + k + 2 * j) % 5
              ],
            );
      } else if (i === 5) {
        const niche = g.createLinearGradient(0, 0, 0, 128);
        niche.addColorStop(0, "#443c3b");
        niche.addColorStop(0.8, "#998576");
        niche.addColorStop(1, "#b39c88");
        fill(0, 0, 128, 128, niche);
        fill(4, 0, 6, 128, "#60534e");
      }
    }
    function sign(i: number) {
      const blue = "#193859",
        cream = "#eee9da";
      fill(0, 0, 128, 128, i === 1 ? "#ece9df" : "#efeee7");
      if (!i) word("2 6 5", 64, 68, 112, 83, "#242423");
      if (i === 1) {
        word("RESURRECTION", 64, 35, 106, 22, "#322e2b");
        word("MANOR", 64, 76, 87, 39, "#322e2b");
      }
      if (i === 2 || i === 3) {
        fill(3, 62, 122, 27, blue);
        word("SJK", 64, 36, 43, 52, blue, "Georgia");
        for (const x of [39, 89]) word("◆", x, 36, 9, 27, "#b39d5b");
        word(i === 2 ? "WELCOME" : "BOARDING", 64, 76, 89, 22, cream);
        word(
          i === 2 ? "BOARDING RESIDENCE" : "ST. JOHN’S-KILMARNOCK",
          64,
          105,
          105,
          17,
          blue,
        );
      }
      if (i === 4) {
        g.strokeStyle = "#a45349";
        g.lineWidth = 2;
        for (const p of [13, 11, 7]) {
          g.beginPath();
          g.ellipse(21, 59, p, p * 2.07, 0, 0, Math.PI * 2);
          g.stroke();
        }
        fill(20, 43, 2, 33, "#a45349");
        fill(16, 51, 10, 3, "#a45349");
        word("Resurrection", 79, 32, 82, 32, "#34332e", "Georgia");
        word("College", 64, 65, 52, 32, "#34332e", "Georgia");
        word("265 Westmount Road North", 78, 98, 84, 13, "#34332e", "Georgia");
      }
      if (i === 5) {
        word("PRIVATE", 64, 28, 93, 22, "#8a3a32");
        word("PARKING", 64, 49, 109, 22, "#8a3a32");
        word("BY PERMIT ONLY", 64, 77, 105, 15, "#8a3a32");
      }
    }
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        g.save();
        g.translate(i * 128, j * 128);
        if (j === 7) sign(i);
        else if (j === 6) feature(i);
        else if (i >= 6) door(i === 7, j);
        else windowBay(i, j);
        g.restore();
      }
  });
  map.flipY = false;
  return map;
}

function carpet() {
  return canvas(96, 96, (g) => {
    g.fillStyle = "#6e3234";
    g.fillRect(0, 0, 96, 96);
    g.translate(48, 48);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = "#c8ac79";
      g.beginPath();
      g.ellipse(0, 22, 6, 14, 0, 0, 2 * Math.PI);
      g.fill();
      g.fillStyle = "#846048";
      g.beginPath();
      g.ellipse(0, 19, 3, 9, 0, 0, 2 * Math.PI);
      g.fill();
      g.rotate(Math.PI / 4);
    }
  });
}

function leafSprays() {
  let seed = 43;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return canvas(256, 256, (g) => {
    for (let i = 0; i < 48; i++) {
      const x = (0.5 - rand()) * 212,
        h = (0.51 + rand() * 0.39) * (1 - 0.21 * Math.abs(x / 106));
      const u = 128 + x,
        v = 246 - 250 * h;
      g.beginPath();
      g.moveTo(130, 252);
      g.lineTo(u, v);
      g.strokeStyle = "#827258";
      g.lineWidth = 1.65;
      g.stroke();
      for (let j = 0; j < 62; j++) {
        const t = rand() * 0.79 + 0.21;
        const a = 127 + x * t + 41 * (rand() - 0.5),
          b = 246 - (246 - v) * t + 26 * (rand() - 0.5);
        const value = Math.round(104 + 73 * t + 74 * rand());
        g.fillStyle = "rgb(" + value + "," + value + "," + value + ")";
        g.beginPath();
        g.ellipse(
          a,
          b,
          1.9 + rand() * 2.87,
          3.58 + rand() * 4.91,
          rand() * 3.14,
          0,
          Math.PI * 2,
        );
        g.fill();
      }
    }
  });
}

const sheets = new Map<string, CanvasTexture>();
export function finishResurrection(
  mesh: SceneMesh,
  name: string,
  tx: Record<string, MeshStandardMaterial>,
) {
  if (name === "Garden • netting") {
    const net = canvas(128, 128, (g) => {
      g.fillStyle = "#d2cfc2";
      for (let i = 0; i < 128; i += 8) {
        g.fillRect(0, i, 128, 1);
        g.fillRect(i, 0, 1, 128);
      }
    });
    net.wrapS = net.wrapT = RepeatWrapping;
    mesh.material.map = net;
    mesh.material.side = DoubleSide;
    mesh.material.alphaTest = 0.41;
    return;
  }
  if (name.startsWith("Bough • ")) {
    if (!sheets.has("bough")) {
      const map = leafSprays();
      map.userData.sharedCampus = true;
      sheets.set("bough", map);
    }
    mesh.material.map = sheets.get("bough")!;
    mesh.material.emissiveMap = mesh.material.map;
    mesh.material.emissive.copy(mesh.material.color).multiplyScalar(0.129);
    mesh.material.alphaTest = 0.42;
    mesh.material.side = DoubleSide;
    return;
  }
  const shared = {
    "Resurrection • asphalt": tx.road,
    "Resurrection • walk": tx.path,
    "Resurrection • precast": tx.pebbled,
    "Resurrection • straw": tx.buff,
    "Ground • leaf mould": tx.humus,
    "Ground • mulch": tx.humus,
    "Ground • potting soil": tx.humus,
  }[name];
  if (shared) {
    mesh.material = shared.clone();
    if (name.endsWith("potting soil")) mesh.material.color.set(0x866f56);
    if (name.endsWith("precast")) mesh.material.color.setRGB(2.2, 2.1, 1.88);
    if (name.endsWith("straw")) mesh.material.color.setRGB(1.225, 1.175, 1.172);
    return;
  }
  const draw = {
    "Resurrection • fieldstone": fieldstone,
    "Resurrection • shakes": shakes,
    "Resurrection • fixed lights": openings,
    "Resurrection • Persian rug": carpet,
  }[name];
  if (!draw) return;
  // The campus cache releases private canvases between visits.
  if (!sheets.get(name)?.image) {
    const map = draw();
    if (draw !== openings) map.wrapS = map.wrapT = RepeatWrapping;
    sheets.set(name, map);
  }
  mesh.material.map = sheets.get(name)!;
  if (draw === fieldstone) {
    mesh.material.normalMap = tx.pebbled.normalMap;
    mesh.material.normalScale.setScalar(0.426);
  }
  mesh.material.color.set(0xffffff);
}
