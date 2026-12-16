import type { Build } from "./build.ts";
import { tcLevels } from "./tatham-floor.ts";

function lettering(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  width: number,
  text: string,
  ink: string,
  alignment: CanvasTextAlign = "center",
) {
  g.font = "bold " + size + "px Arial";
  g.textBaseline = "middle";
  g.textAlign = alignment;
  g.fillStyle = ink;
  g.fillText(text, x, y, width);
}

function visitors(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 768, h / 284);
  g.fillStyle = "#202022";
  g.fillRect(0, 0, 768, 284);
  g.fillStyle = "#fed718";
  g.fill(new Path2D("M0 0H464L530 284H0Z"));
  lettering(g, 251, 92, 108, 389, "Visitors", "#171719");
  lettering(g, 267, 197, 108, 339, "Centre", "#171719");
  lettering(g, 635, 104, 16, 144, "UNIVERSITY OF", "#fff");
  lettering(g, 635, 123, 27, 156, "WATERLOO", "#fff");
  g.fillStyle = "#f4b329";
  g.fill(new Path2D("M600 142H670Q672 189 635 205Q599 191 600 142"));
  g.strokeStyle = "#201c1b";
  g.lineWidth = 9;
  g.stroke(new Path2D("M601 154L635 180L669 154"));
}

export function tathamSigns(b: Build) {
  const [, y] = tcLevels;
  b.panel(101.479, y + 0.515, 282.207, 2.317, 0.898, 0, visitors, 768);
  b.panel(108.774, y + 2.843, 313.435, 2.979, 0.326, Math.PI / 2, (g, w, h) => {
    lettering(
      g,
      w / 2,
      h / 2,
      h * 0.687,
      w * 0.953,
      "WILLIAM M. TATHAM CENTRE",
      "#f8f6ee",
    );
  });
  b.panel(96.166, y + 2.158, 304.657, 2.673, 0.683, Math.PI, (g, w, h) => {
    lettering(g, w / 2, h * 0.311, h * 0.474, w * 0.74, "CEE Hub", "#fcfaf1");
    lettering(
      g,
      w / 2,
      h * 0.772,
      h * 0.194,
      w * 0.951,
      "Co-operative and Experiential Education",
      "#fcfaf1",
    );
  });
}
