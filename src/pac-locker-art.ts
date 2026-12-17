// The left half of the atlas holds two enamel finishes. The right
// half holds the individual plates. The bands and vents are part of
// the leaves. The taller outer lockers and the centre triples have
// different dial heights and separate louvres.
export function lockerEnamel(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  const width = w / 8;
  function handle(x: number, y: number) {
    g.save();
    g.translate(x, y);
    const rim = g.createLinearGradient(-18, 0, 18, 0);
    for (const [at, colour] of [
      [0, "#9a9389"],
      [0.07, "#d1c9af"],
      [0.14, "#5b5143"],
      [0.26, "#e0d4bc"],
      [0.64, "#58524a"],
      [0.93, "#afa18d"],
      [1, "#302921"],
    ] satisfies [number, string][])
      rim.addColorStop(at, colour);
    g.fillStyle = rim;
    g.fillRect(-18, -46, 36, 86);
    g.fillStyle = "#181618";
    g.fillRect(-16, -43, 32, 80);
    g.fillStyle = "#302f31";
    g.fillRect(-14, -41, 28, 13);
    g.fillStyle = "#100f0e";
    g.fillRect(-13, -27, 26, 11);
    g.fillStyle = "#8c8875";
    g.fillRect(-9, -14, 18, 5);
    g.fillStyle = "#ffedd1";
    g.fillRect(-1, -13, 2, 17);
    for (const [radius, colour] of [
      [13.2, "#0c0c0e"],
      [11, rim],
      [8, "#282525"],
    ] satisfies [number, string | CanvasGradient][]) {
      g.beginPath();
      g.arc(0, 9, radius, 0, Math.PI * 2);
      g.fillStyle = colour;
      g.fill();
    }
    g.fillStyle = "#e5dcca";
    g.fillRect(-1, 2, 2, 4);
    g.restore();
  }
  for (let i = 0; i < 4; i++) {
    const dark = i >= 2,
      rows = dark ? 3 : 1;
    g.save();
    g.translate(width * i, 0);
    const edge = g.createLinearGradient(0, 0, width, 0);
    const colours = dark
      ? ["#161514", "#555254", "#333135", "#343338", "#3f3b3e", "#1f1f20"]
      : ["#9f6e1c", "#ffdc5f", "#ffd23e", "#ffcb36", "#ffd24b", "#bc8829"];
    for (const [k, t] of [0, 0.052, 0.085, 0.743, 0.923, 1].entries())
      edge.addColorStop(t, colours[k]);
    g.fillStyle = dark ? "#141315" : "#885411";
    g.fillRect(0, 0, width, h);
    for (let j = 0; j < rows; j++) {
      const top = (h * j) / rows,
        height = h / rows;
      g.globalAlpha = i % 2 ? 0.96 : 1;
      g.fillStyle = edge;
      g.fillRect(1.7, top + 2, width - 3.4, height - 4);
      g.fillStyle = "rgba(255,250,211,.33)";
      g.fillRect(3, top + 2, width - 6, 1.5);
      g.fillRect(3, top + 3, 1.065, height - 6);
      g.fillStyle = "rgba(0,0,6,.54)";
      g.fillRect(3, top + height - 4, width - 6, 2);
      for (const side of [-1, 1]) {
        const count = dark ? 11 : 16;
        for (let k = 0; k < count; k++) {
          const v = top + (side === 1 ? height : 0) - side * (29 + 7 * k);
          g.fillStyle = "rgba(255,253,245,.52)";
          g.fillRect(96, v + 1.6, 11, 2);
          g.fillStyle = "rgba(10,10,10,.86)";
          g.fillRect(96, v - 1.6, 11, 3.2);
        }
      }
      handle(36, top + 0.49 * height);
    }
    g.restore();
  }
  g.fillStyle = "#241f1a";
  g.fillRect(w / 2, 0, w / 2, h);
  g.fillStyle = "#fbf5ea";
  g.font = "bold 12px Arial";
  g.textBaseline = "middle";
  g.textAlign = "center";
  for (let id = 0; id < 900; id++)
    g.fillText(
      String(100 + id),
      w / 2 + (id % 16) * 32 + 16,
      16 * Math.floor(id / 16) + 8.5,
      26,
    );
}

// Small paper notice on the exposed end cheeks. The type stays legible
// on approach. Icons and lettering are drawn in the game's own style.
export function lockerNotice(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  g.fillStyle = "#f4f1e9";
  g.fillRect(0, 0, w, h);
  const bands = ["#19171a", "#ffdf87", "#ffce49", "#f4ae32", "#19171a"];
  for (let j = 0; j < bands.length; j++) {
    g.fillStyle = bands[j];
    g.fillRect(21 * j, 0, j === 4 ? w - 84 : 21, h * 0.041);
  }
  g.font = "bold 11px Arial";
  g.textBaseline = "middle";
  for (const [i, line] of [
    "No photography",
    "Watch for wet floors",
    "Secure your items",
    "Clear day lockers",
  ].entries()) {
    const top = h * (0.142 + i * 0.2);
    g.fillStyle = "#29282a";
    g.fillText(line, 48, top, w - 54);
    g.fillRect(48, top + 9, w * (i % 2 ? 0.409 : 0.597), 1.155);
    g.fillRect(48, top + 12, w * 0.274, 1.155);
    g.save();
    g.translate(23, top + 1);
    g.lineWidth = 2.5;
    g.strokeStyle = g.fillStyle;
    if (i === 0) {
      g.strokeRect(-8, -5, 16, 10);
      g.fillRect(-3, -8, 6, 4);
      g.beginPath();
      g.arc(0, 0, 2.8, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = "#b1223a";
      g.beginPath();
      g.arc(0, 0, 14, 0, Math.PI * 2);
      g.moveTo(-10, -10);
      g.lineTo(10, 10);
      g.stroke();
    } else if (i === 1) {
      g.beginPath();
      g.moveTo(0, -12);
      g.lineTo(-13, 11);
      g.lineTo(13, 11);
      g.closePath();
      g.fillStyle = "#ffcc34";
      g.fill();
      g.stroke();
      g.fillStyle = g.strokeStyle;
      g.fillRect(-1.5, -4, 3, 7);
      g.fillRect(-1.5, 5, 3, 3);
    } else if (i === 2) {
      g.beginPath();
      g.arc(0, -1, 6, Math.PI, 2 * Math.PI);
      g.stroke();
      g.fillRect(-9, -1, 18, 13);
    } else {
      for (let j = 0; j < 3; j++) g.fillRect(-11 + j * 8, -10, 7, 20);
    }
    g.restore();
  }
  g.font = "bold 10px Arial";
  g.textAlign = "center";
  g.fillText("WATERLOO    •    WARRIORS", w / 2, h * 0.93, w * 0.83);
}
