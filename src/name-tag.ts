import { Sprite, SpriteMaterial, SRGBColorSpace } from "three";
import { canvas } from "./build.ts";
import { segments } from "./moderation.ts";

export function nameTag(name: string) {
  const map = canvas(256, 64, (g, w, h) => {
    g.fillStyle = "#11191fe6";
    g.beginPath();
    g.roundRect(0, 0, w, h, 19);
    g.fill();
    g.fillStyle = "#57ede2";
    g.beginPath();
    g.arc(33, 32, 10, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "white";
    g.font = "800 35px Jost,sans-serif";
    g.textBaseline = "middle";
    const parts = segments(name).map((part) => ({
      ...part,
      width: g.measureText(part.text).width,
    }));
    const fit = Math.min(1, 175 / parts.reduce((sum, p) => sum + p.width, 0));
    g.translate(59, 33);
    g.scale(fit, 1);
    let x = 0;
    for (const part of parts) {
      if (part.hidden) {
        const small = document.createElement("canvas");
        small.width = Math.ceil(part.width / 18);
        small.height = 4;
        const s = small.getContext("2d")!;
        s.scale(1 / 18, 1 / 18);
        s.font = g.font;
        s.fillStyle = "white";
        s.textBaseline = "middle";
        s.fillText(part.text, 0, 35);
        g.drawImage(small, x, -36, small.width * 18, 72);
      } else g.fillText(part.text, x, 0);
      x += part.width;
    }
  });
  map.colorSpace = SRGBColorSpace;
  const label = new Sprite(new SpriteMaterial({ map, depthWrite: false }));
  label.position.y = 2.14;
  return label;
}
