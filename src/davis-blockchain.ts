import type { Material } from "three";
import type { World } from "./world.ts";
import { Build, PI, canvas } from "./build.ts";
import { MeshStandardMaterial, PlaneGeometry, RepeatWrapping } from "three";

// Both prints use the same seven linked blocks. Draw the small artwork on
// demand with the other campus signs. Only the stand is solid geometry.
function mark(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  ink: string,
  paper: string,
) {
  g.save();
  g.translate(x, y);
  g.scale(r, r);
  for (let i = 0; i <= 6; i++) {
    const a = (i * PI) / 3;
    g.save();
    if (i) g.translate(1.986 * Math.sin(a), 1.986 * Math.cos(a));
    g.fillStyle = ink;
    g.fill(new Path2D("M0 -1 L.866 -.5 V.5 L0 1 L-.866 .5 V-.5Z"));
    g.fillStyle = paper;
    g.fill(
      new Path2D("M-.55 -.32 L0 -.65 L.318 -.46 L-.235 -.132 V.49 L-.55 .31Z"),
    );
    g.restore();
  }
  g.restore();
}

function print(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  stand: boolean,
) {
  const paper = stand ? "#130f16" : "#242430";
  g.fillStyle = paper;
  g.fillRect(0, 0, w, h);
  g.scale(w / 400, h / (stand ? 900 : 560));
  g.textAlign = "center";
  if (!stand) {
    mark(g, 200, 185, 48, "#d77b79", paper);
    g.font = "bold 49px Arial";
    g.fillStyle = "#f6dad6";
    g.fillText("Waterloo", 200, 404);
    g.fillText("Blockchain", 200, 464);
    return;
  }
  for (let j = 0; j < 24; j++) {
    g.strokeStyle = "rgba(180,99,167,.48)";
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(-6, 91 + j * 0.4);
    g.bezierCurveTo(90, 207 + j * 0.85, 301, 138 + j * 2, 416, 17 + j * 2);
    g.moveTo(-6, 674 + j * 1.7);
    g.bezierCurveTo(146, 535 + j * 3, 189, 932 - j * 2, 417, 817 + j * 1.3);
    g.stroke();
  }
  mark(g, 200, 62, 16.5, "#a3659c", paper);
  // Purple football helmet from the pull-up banner.
  g.fillStyle = "#764774";
  g.fill(
    new Path2D(
      "M65 287 Q62 176 173 167 Q313 149 337 274 L323 312 L291 332 L276 375 L259 398 L232 403 L217 385 L155 404 L99 372 L70 306 Z",
    ),
  );
  g.fillStyle = paper;
  g.fill(
    new Path2D(
      "M94 249 Q112 169 242 181 L281 208 L227 198 Q255 223 278 220 L321 260 L244 239 Q236 226 208 235 L161 229 L149 219 L124 225 Z M310 284 L242 322 L231 354 L200 330 L104 302 L74 311 L119 371 L173 382 L197 364 L241 392 L277 357 Z",
    ),
  );
  g.fillStyle = "#ae65a4";
  g.fill(
    new Path2D(
      "M97 213 Q170 150 271 193 Q225 176 212 187 Q133 187 97 213 M118 341 L145 360 L176 345 L147 374 Z",
    ),
  );
  g.fillStyle = "#fff5ec";
  g.font = "900 44px Arial";
  g.fillText("WATERLOO", 200, 281, 333);
  g.fillText("BLOCKCHAIN", 200, 329, 364);
  const lines = [
    "A community of hackers, builders, and",
    "investors passionate about the future",
    "of Blockchain technology.",
    "",
    "With Waterloo as Canada’s Tech",
    "Powerhouse — and the birthplace of",
    "Ethereum — there’s no stronger place",
    "to spark bold ideas, connect with top",
    "talent, and shape the future of",
    "Blockchain.",
  ];
  g.font = "bold 13px Arial";
  lines.forEach((s, i) => g.fillText(s, 200, 448 + 16 * i, 309));
  g.font = "bold 12px Arial";
  g.strokeStyle = g.fillStyle;
  for (const [x, y, t] of [
    [200, 739, "X  @wlooblockchain"],
    [115, 770, "@waterlooblockchain"],
    [284, 770, "in  Waterloo Blockchain"],
    [200, 801, "www.waterlooblockchain.ca"],
  ] satisfies [number, number, string][]) {
    const d = 24 + g.measureText(t).width;
    g.beginPath();
    g.roundRect(x - d / 2, y - 15, d, 22, 11);
    g.stroke();
    g.fillText(t, x, y);
  }
}

function writingWall(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#e7e4df";
  g.fillRect(0, 0, w, h);
  g.scale(w / 1200, h / 420);
  g.strokeStyle = "#aaa49e";
  g.lineWidth = 1.4;
  g.stroke(
    new Path2D(
      "M0 88L245 372L569 0M0 398L808 229L998 0M502 0L808 229L1200 350M245 372L400 430M1046 420L1200 130",
    ),
  );
  g.font = "bold 39px Arial";
  g.textAlign = "center";
  g.strokeStyle = "#5b6277";
  g.strokeText("WATERLOO", 487, 196);
  g.strokeStyle = "#79759b";
  g.strokeText("BLOCKCHAIN", 488, 242);
  g.font = "italic 18px cursive";
  for (const [x, y, label, colour] of [
    [218, 87, "BTC   ETH   SOL", "#62847f"],
    [714, 75, "ETHGlobal", "#5277a4"],
    [658, 122, "Cannes, France", "#628576"],
    [869, 102, "build   →   demo", "#795970"],
    [437, 127, "Good luck!", "#956b70"],
  ] satisfies [number, number, string, string][]) {
    g.fillStyle = colour;
    g.fillText(label, x, y);
  }
  g.strokeStyle = "#937779";
  g.stroke(
    new Path2D(
      "M635 173Q662 156 664 130Q669 161 687 173H635M649 164H679M655 152H675M720 160L734 183L748 160L734 133ZM720 160L734 167L748 160M734 133V183",
    ),
  );
}

function carpet(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#26232a";
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#584c60";
  g.lineWidth = 4;
  g.translate(w / 2, h / 2);
  for (let i = 0; i < 4; i++) {
    g.rotate(PI / 2);
    g.stroke(
      new Path2D(
        "M-26 -128 L-26 -104 L0 -78 L26 -104 L26 -128 M-73 -128L-73 -90L-39 -56L-16 -81L-46 -111L-46 -128 M73 -128L73 -90L39 -56L16 -81L46 -111L46 -128 M-128 -73L-95 -73L-70 -48L-48 -70L-73 -95L-73 -128 M-32 -32L0 -58L32 -32L56 -48L78 -28L64 -14L104 -14L118 0",
      ),
    );
  }
}

export function blockchain(world: Pick<World, "group">) {
  const b = new Build(Infinity);
  b.panel(
    236.813,
    5.257,
    -48.517,
    0.863,
    1.909,
    (-3 * PI) / 4,
    (g, w, h) => print(g, w, h, true),
    384,
  );
  b.sign(
    237.24,
    5.686,
    -49.389,
    0.133,
    0.071,
    -PI / 2,
    "DC 2531",
    "#f3e6c7",
    "#25202a",
  );
  b.panel(
    237.481,
    6.108,
    -46.038,
    0.777,
    1.128,
    PI / 2,
    (g, w, h) => print(g, w, h, false),
    256,
  );
  b.panel(242.409, 5.904, -45.715, 8.67, 3.104, -PI / 2, writingWall, 1024);
  const mat = new MeshStandardMaterial({
    map: canvas(256, 256, carpet),
    roughness: 1,
  });
  const rug = new PlaneGeometry(2.83, 8.116);
  // Repeat a small tile down the runner without spending geometry per motif.
  mat.map!.wrapS = mat.map!.wrapT = RepeatWrapping;
  mat.map!.repeat.set(3, 9);
  b.shape(rug, 239.281, 4.239, -45.676, 1, 1, 1, 0xffffff, 0, -PI / 2, 0, mat);
  const screen = b.panel(
    238.147,
    5.429,
    -48.773,
    1.424,
    2.376,
    PI,
    (g, w, h) => {
      g.fillStyle = "rgba(176,208,211,.14)";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(209,186,7,.48)";
      g.beginPath();
      g.moveTo(0, 0.51 * h);
      g.lineTo(w, 0.19 * h);
      g.lineTo(w, h);
      g.lineTo(0, h);
      g.fill();
      g.strokeStyle = "#bfc8ba";
      g.lineWidth = 3;
      g.strokeRect(0, 0, w, h);
    },
    160,
  );
  (screen.material as Material).depthWrite = false;
  (screen.material as Material).alphaTest = 0.03;
  const room = b.finish();
  room.name = "DC 2531 · Waterloo Blockchain";
  room.userData.center = room.position.clone().set(239.9, 5.8, -45.46);
  room.userData.range = 34;
  world.group.add(room);
}
