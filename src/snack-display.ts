import { canvas } from "./build.ts";

// Original labels. A single 4 × 2 sheet is shared by the cold drinks and
// the two faces of the island rack. The folds in the foil carry the UVs.
export function snackDisplay() {
  return canvas(1024, 512, (g) => {
    for (const [index, [base, mid, edge, text, flavour]] of [
      ["#b32e22", "#f34c34", "#ffdd96", "Cola", "ORIGINAL"],
      ["#3d792d", "#b1be44", "#f0fdc9", "Citrus", "LIME"],
      ["#115990", "#258cd1", "#cbf2ff", "SPRING", "STILL"],
      ["#e87e07", "#ffcc39", "#fde8a9", "Grove", "ORANGE"],
      ["#dc6320", "#ffc321", "#fff5c9", "CRISP", "SEA SALT"],
      ["#48225f", "#8e53b3", "#ea9ba6", "WAVES", "BBQ"],
      ["#9f1a24", "#ea2d29", "#ffb425", "CRISP", "KETCHUP"],
      ["#08643d", "#53b117", "#fbed80", "WAVES", "DILL"],
    ].entries()) {
      g.save();
      g.translate((index % 4) * 256, Math.floor(index / 4) * 256);
      g.beginPath();
      g.rect(0, 0, 256, 256);
      g.clip();
      const fill = g.createLinearGradient(7, 8, 179, 244);
      fill.addColorStop(0, base);
      fill.addColorStop(0.38, mid);
      fill.addColorStop(1, base);
      g.fillStyle = fill;
      g.fillRect(0, 0, 256, 256);
      g.beginPath();
      g.moveTo(-4, 190);
      g.bezierCurveTo(65, 185, 142, 102, 262, 151);
      g.lineTo(259, 177);
      g.bezierCurveTo(151, 145, 63, 190, -4, 218);
      g.fillStyle = edge;
      g.fill();
      g.translate(128, 123);
      if (index >= 4) {
        for (let i = 0; i < 3; i++) {
          g.save();
          g.translate(50 - i * 43, 62 + (i % 2) * 22);
          g.rotate(0.55 * i - 0.69);
          g.beginPath();
          g.ellipse(0, 0, 37, 19, 0.03, 0, Math.PI * 2);
          g.fillStyle = "#f9ca51";
          g.fill();
          g.strokeStyle = "#f8ea94";
          g.lineWidth = 4;
          g.stroke();
          g.clip();
          g.strokeStyle = "#ce9213";
          g.lineWidth = 2;
          for (let j = -5; j < 6; j++) {
            g.beginPath();
            g.moveTo(j * 6, -20);
            g.quadraticCurveTo(j * 6 + 16, 3, j * 6, 24);
            g.stroke();
          }
          g.restore();
        }
        g.fillStyle = "#fff9d4";
        g.beginPath();
        g.ellipse(0, -27, 90, 60, -0.21, 0, 2 * Math.PI);
        g.fill();
        g.rotate(-0.122);
        g.fillStyle = "#4a2422";
        g.fillRect(-133, -51, 266, 53);
      } else g.rotate(-0.159);
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = index < 4 ? "italic bold 71px Georgia" : "italic 900 56px Arial";
      g.fillText(text, 0, index < 4 ? -7 : -23, 207);
      g.fillStyle = index < 4 ? "#fff" : base;
      g.font = "bold 17px Arial";
      g.fillText(flavour, 0, index < 4 ? 69 : 21);
      g.fillStyle = "#fff";
      g.fillRect(-102, 105, 38, 3);
      g.fillRect(-102, 111, 52, 2);
      g.restore();
    }
  });
}
