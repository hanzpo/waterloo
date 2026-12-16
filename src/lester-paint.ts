export function paint(g: CanvasRenderingContext2D) {
  const rect = (
    x: number,
    y: number,
    w: number,
    h: number,
    colour: CanvasGradient | string | number,
  ) => {
    g.fillStyle = colour as string | CanvasGradient | CanvasPattern;
    g.fillRect(x, y, w, h);
  };
  function pane(
    x: number,
    y: number,
    w: number,
    h: number,
    i: number,
    blinds = true,
  ) {
    const colour = g.createLinearGradient(x, y, x + w * 0.21, y + h);
    colour.addColorStop(0, ["#72869a", "#5f6f7b", "#8a9ba8", "#617777"][i % 4]);
    colour.addColorStop(0.57, ["#3d505e", "#43525c", "#526370"][i % 3]);
    colour.addColorStop(1, ["#272f36", "#343a3d", "#253038"][(i * 5) % 3]);
    rect(x, y, w, h, colour);
    const drop = [0, 0.4, 0.88, 0, 0.29, 0, 0, 0.95, 0, 0.64, 0][i % 11] * h;
    if (blinds && drop > 0) {
      rect(x, y, w, drop, i % 2 ? "#bfb8ac" : "#aba99e");
      for (let j = 3; j < drop; j += 3.4) rect(x, y + j, w, 1, "#493f3926");
    } else if (blinds && i % 5 === 2) {
      rect(x, y, w * 0.62, h, "#bfbbb0");
      for (let j = 3; j < w * 0.6; j += 6) rect(x + j, y, 2, h, "#39383a41");
    }
    rect(x, y + h * 0.3, w, h * 0.092, "#d1e3ee0c");
    rect(x, y, w, 4, "#16181940");
    rect(x, y, 2, h, "#14161742");
  }
  function courses(
    w: number,
    h: number,
    size: number,
    mortar: string | number,
    seed: number,
  ) {
    for (let j = 0; j < h / size; j++) {
      rect(0, j * size, w, 0.67, mortar);
      const stride = size * 3;
      for (let k = -1; k < w / stride; k++) {
        const x = stride * (k + (j % 2) / 2);
        rect(x, j * size, 0.7, size, mortar);
        const tint = (seed + k * 13 + j * 41 + ((j * k) % 13)) % 9;
        if (tint < 5)
          rect(
            x + 0.7,
            j * size + 0.63,
            stride - 0.7,
            size - 0.63,
            tint <= 1 ? "#28191015" : "#fff1d311",
          );
      }
    }
  }
  return { g, rect, pane, courses };
}

export type Brush = ReturnType<typeof paint>;
