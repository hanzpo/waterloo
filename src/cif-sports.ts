import { shield } from "./pac-art.ts";

// Each floor has one UV sheet. Use metre coordinates for the markings so
// that a post, rebound board or line can share the model's set-out point.
const chalk = "#f7f6ea";
const ou = "#1e1d22";
const gold = "#e2af30";
const pi = Math.PI;

function line(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  u: number,
  v: number,
  color: string,
  weight: number,
) {
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(u, v);
  g.strokeStyle = color;
  g.lineWidth = weight;
  g.stroke();
}
function box(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  weight: number,
) {
  g.strokeStyle = color;
  g.lineWidth = weight;
  g.strokeRect(x, y, w, h);
}
function circle(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  weight?: number,
  a = 0,
  b = 2 * pi,
) {
  g.beginPath();
  g.arc(x, y, r, a, b);
  if (weight) {
    g.lineWidth = weight;
    g.strokeStyle = color;
    g.stroke();
  } else {
    g.fillStyle = color;
    g.fill();
  }
}
function floor(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  x: number,
  z: number,
  color: string,
) {
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  g.translate(w / 2, h / 2);
  g.scale(w / x, h / z);
}
export function text(
  g: CanvasRenderingContext2D,
  word: string,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  font = "900 80px Arial",
) {
  g.save();
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.translate(x, y);
  g.scale(w / g.measureText(word).width, h / 57);
  g.fillStyle = color;
  g.fillText(word, 0, 28.5);
  g.restore();
}

// A little variation between strips of artificial grass, worn spots on
// the asphalt and skate scratches. Keep placement stable across reloads.
function sequence() {
  let seed = 42931;
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

export function ice(g: CanvasRenderingContext2D, w: number, h: number) {
  floor(g, w, h, 60.96, 25.91, "#e7eff0");
  const red = "#b85455",
    blue = "#5880b6";
  const pick = sequence();
  for (let i = 0; i < 350; i++)
    circle(
      g,
      pick() * 61 - 30.5,
      pick() * 26 - 13,
      0.08 + pick() * 2,
      "#90c4cd08",
    );
  line(g, 0, -13, 0, 13, red, 0.303);
  circle(g, 0, 0, 4.572, blue, 0.067);
  for (let i = -12; i <= 12; i++) line(g, 0, i, 0, i + 0.45, "#e4dcda", 0.106);
  shield(g, 0, 0, 6.25);
  for (const s of [-1, 1]) {
    const x = s * 26.63,
      f = s * 21.995;
    line(g, 7.62 * s, -13, 7.62 * s, 13, blue, 0.304);
    line(g, x, -13, x, 13, red, 0.069);
    g.save();
    g.translate(x, 0);
    g.scale(s, 1);
    circle(g, 0, 0, 1.827, "#accddd", 0, pi / 2, 1.5 * pi);
    circle(g, 0, 0, 1.827, red, 0.056, pi / 2, 1.5 * pi);
    g.restore();
    for (const row of [-6.706, 6.706]) {
      circle(g, f, row, 4.572, red, 0.062);
      circle(g, f, row, 0.307, red);
      circle(g, s * 6.11, row, 0.307, red);
      for (const j of [-1, 1]) {
        for (const k of [-1, 1]) {
          line(
            g,
            f + j * 0.925,
            row + 4.46 * k,
            f + j * 0.925,
            row + 5.04 * k,
            red,
            0.065,
          );
          line(
            g,
            f + j * 0.61,
            row + k * 0.48,
            f + j * 1.54,
            row + k * 0.48,
            red,
            0.056,
          );
          line(
            g,
            f + j * 0.61,
            row + k * 0.48,
            f + j * 0.61,
            row + k * 1.29,
            red,
            0.056,
          );
        }
      }
    }
  }
  for (let i = 0; i < 850; i++) {
    const x = pick() * 61 - 30,
      y = pick() * 26 - 13;
    const a = pick() * 2 * pi;
    circle(
      g,
      x,
      y,
      pick() * 3 + 2,
      i % 2 ? "#ffffff52" : "#748d9e24",
      0.018,
      a,
      a + pick() * 0.878,
    );
  }
}

export function maple(g: CanvasRenderingContext2D, w: number, h: number) {
  floor(g, w, h, 30.04, 18.67, "#dbb58a");
  const pick = sequence();
  for (let i = -94; i <= 94; i++) {
    const z = i * 0.101;
    for (let x = -17 + pick() * 1.62; x < 15.2;) {
      const length = 0.554 + 1.87 * pick();
      const shade = Math.round(pick() * 26);
      g.fillStyle =
        "rgb(" +
        (211 + shade) +
        "," +
        (172 + shade) +
        "," +
        (125 + shade) +
        ")";
      g.fillRect(x, z, length, 0.097);
      x += length + 0.006;
    }
  }
  // Red volleyball boundaries, cross-court badminton strips and the
  // dark three-point line. Both sides of the divider are independently playable.
  for (const x of [-9.77, -3.27, 3.27, 9.77]) {
    box(g, x - 3.05, -6.7, 6.1, 13.4, chalk, 0.047);
    for (const y of [-5.94, -1.98, 1.98, 5.94])
      line(g, x - 3.05, y, x + 3.05, y, chalk, 0.046);
    line(g, x, -6.7, x, 6.7, chalk, 0.044);
  }
  box(g, -9, -4.5, 18, 9, "#963931", 0.051);
  for (const x of [-3, 3]) line(g, x, -4.5, x, 4.5, "#963931", 0.051);
  box(g, -14, -7.5, 28, 15, ou, 0.062);
  line(g, 0, -7.5, 0, 7.5, ou, 0.055);
  circle(g, 0, 0, 1.8, ou, 0.06);
  for (let i = 0; i < 2; i++) {
    g.rotate(pi);
    box(g, -14, -2.45, 5.8, 4.9, ou, 0.06);
    circle(g, -8.2, 0, 1.8, ou, 0.059);
    const angle = Math.asin(6.6 / 6.75);
    circle(g, -12.425, 0, 6.75, ou, 0.057, -angle, angle);
    for (const side of [-1, 1]) {
      line(
        g,
        -14,
        side * 6.6,
        -12.425 + Math.cos(angle) * 6.75,
        side * 6.6,
        ou,
        0.059,
      );
      for (const x of [-12.25, -11.4, -10.16, -9.3])
        line(g, x, side * 2.45, x, side * 2.61, ou, 0.062);
    }
  }
}

function grass(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  length: number,
  width: number,
) {
  floor(g, w, h, length, width, "#376347");
  const pick = sequence();
  for (let x = -length / 2; x < length / 2; x += 4.572) {
    g.fillStyle = pick() < 0.5 ? "#092b2110" : "#9aad7916";
    g.fillRect(x, -width / 2, 4.572, width);
  }
  for (let i = 0; i < 3400; i++) {
    g.fillStyle = i % 2 ? "#d5dfcc27" : "#0e30202c";
    g.fillRect((pick() - 0.5) * length, (pick() - 0.5) * width, 0.106, 0.062);
  }
}

export function fieldHouse(g: CanvasRenderingContext2D, w: number, h: number) {
  grass(g, w, h, 101.78, 56.52);
  box(g, -45.72, -22.86, 91.44, 45.72, "#d8ded5", 0.18);
  line(g, 0, -22.86, 0, 22.86, ou, 0.152);
  circle(g, 0, 0, 9.15, ou, 0.15);
  for (const s of [-1, 1]) {
    box(g, s * 45.72, -15.48, -s * 12.31, 30.96, ou, 0.119);
    box(g, s * 45.72, -7.6, -s * 4.76, 15.2, ou, 0.123);
  }
  for (const x of [-30.77, -0.94, 29.43]) {
    box(g, x - 13.89, -22.86, 27.78, 45.72, gold, 0.143);
    for (const s of [-1, 1])
      box(g, x - 7.33, s * 22.86, 14.66, -s * 5.91, gold, 0.136);
    line(g, x - 13.89, 0, x + 13.89, 0, gold, 0.134);
    circle(g, x, 0, 4.6, gold, 0.127);
  }
}

export function warriorField(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  grass(g, w, h, 150, 73);
  const yard = 0.9144;
  const goal = yard * 55,
    end = yard * 75,
    side = yard * 32.5;
  for (const s of [-1, 1]) {
    g.fillStyle = "#202633";
    g.fillRect(s * goal, -side, 20 * yard * s, 2 * side);
    g.save();
    g.translate(s * (goal + 9.22), 0);
    g.rotate((s * pi) / 2);
    text(g, s > 0 ? "WATERLOO" : "WARRIORS", 0, 0, 51.72, 6.985, "#d69a46");
    g.restore();
    line(
      g,
      -goal,
      s * (side + 1.86),
      goal,
      s * (side + 1.86),
      "#d3ae62",
      0.087,
    );
  }
  box(g, -end, -side, end * 2, side * 2, chalk, 0.692);
  box(g, -goal, -31.58, goal * 2, 63.16, "#d3ae62", 0.083);
  circle(g, 0, 0, 9.15, "#d3ae62", 0.082);
  for (let n = -55; n <= 55; n++) {
    const x = n * yard;
    if (n % 5 === 0)
      line(
        g,
        x,
        -side,
        x,
        side,
        "#eeeee4bc",
        Math.abs(n) === 55 ? 0.342 : 0.168,
      );
    for (const f of [-1, 1]) {
      line(g, x, f * (side - 0.04), x, f * (side - 0.944), chalk, 0.108);
      line(g, x, f * 7.049, x, f * 7.936, chalk, 0.105);
    }
    if ((55 - Math.abs(n)) % 10 === 0 && Math.abs(n) !== 55) {
      for (const f of [-1, 1]) {
        g.save();
        g.translate(x, f * 18.91);
        if (f < 0) g.rotate(pi);
        text(g, String(55 - Math.abs(n)), 0, 0, 3.01, 1.972, chalk);
        const q = Math.sign(n) * f;
        g.beginPath();
        g.moveTo(q * 1.64, -0.448);
        g.lineTo(q * 2.287, 0);
        g.lineTo(q * 1.64, 0.448);
        g.fillStyle = chalk;
        g.fill();
        g.restore();
      }
    }
  }
  g.rotate(pi);
  shield(g, 0, 0, 13.8);
}

export function lot(g: CanvasRenderingContext2D, w: number, h: number) {
  floor(g, w, h, 111, 63, "#827f79");
  g.translate(63.5, 513.5);
  const stripe = "#d8d6bcb8";
  for (const [z, count] of [
    [-538.27, 27],
    [-525.1, 27],
    [-519.78, 34],
    [-506.61, 34],
    [-501.25, 34],
    [-488.6, 34],
  ]) {
    for (let i = 0; i <= count; i++) {
      const x = -113.2 + 2.5 * i;
      line(g, x, z, x, z + 5.22, stripe, 0.108);
    }
  }
  for (let z = -532.8; z < -490; z += 2.57)
    line(g, -118.47, z, -113.12, z, stripe, 0.105);
  for (let z = -514.47; z <= -488; z += 2.57)
    line(g, -25.37, z, -20.07, z, stripe, 0.101);
  for (const x of [-93.2, -75.7]) {
    box(g, x, -538.27, 2.5, 5.21, chalk, 0.093);
    for (let i = 0; i < 5; i++)
      line(g, x, -537.15 + i, x + 2.5, -538.18 + i, chalk, 0.084);
  }
  const pick = sequence();
  for (let i = 0; i < 1950; i++) {
    g.fillStyle = i % 2 ? "#53483930" : "#b1ae9722";
    g.fillRect(
      -118 + pick() * 109,
      -543 + pick() * 62,
      0.035 + pick() * 0.22,
      0.151,
    );
  }
}
