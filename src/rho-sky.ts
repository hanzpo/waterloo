import { sunDirection } from "./daylight.ts";

type Color = [number, number, number];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const step = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const fract = (x: number) => x - Math.floor(x);
const length = Math.hypot(...sunDirection);
const [sunX, sunY, sunZ] = sunDirection.map((v) => v / length);

// The pattern of the clouds depends on the rounding of the 32-bit numbers in a shader.
const f = Math.fround,
  [stretchX, stretchY, shift] = [f(123.34), f(456.21), f(45.32)];
function hash(x: number, y: number) {
  x = f(fract(f(x * stretchX)));
  y = f(fract(f(y * stretchY)));
  const d = f(f(x * f(x + shift)) + f(y * f(y + shift)));
  return fract(f(f(x + d) * f(y + d)));
}
function noise(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y);
  let u = x - i,
    v = y - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  return mix(
    mix(hash(i, j), hash(i + 1, j), u),
    mix(hash(i, j + 1), hash(i + 1, j + 1), u),
    v,
  );
}
function fbm(x: number, y: number) {
  let v = 0,
    a = 0.5;
  for (let i = 0; i < 6; i++) {
    v += a * noise(x, y);
    [x, y] = [1.6 * x - 1.2 * y, 1.2 * x + 1.6 * y];
    a *= 0.5;
  }
  return v;
}
const cover = (x: number, y: number) =>
  step(0.6, 0.82, fbm(x, y) * 0.62 + fbm(x * 0.6 + 3.1, y * 0.6 + 7.7) * 0.58);

const zenith = [0.05, 0.15, 0.5],
  horizon = [0.46, 0.6, 0.8],
  warm = [1, 0.66, 0.38],
  dark = [0.46, 0.52, 0.62],
  light = [1.5, 1.42, 1.3],
  edge = [1, 0.78, 0.55],
  ground = [0.24, 0.25, 0.22],
  glare = [1, 0.86, 0.66];

// The colours of the game's sky shader in one direction.
function skyColor(x: number, y: number, z: number, disc: number): Color {
  const mu = x * sunX + y * sunY + z * sunZ,
    up = Math.max(mu, 0),
    h = Math.max(y, 0);
  let cloud = 0,
    bright = 0;
  if (y > 0) {
    const px = (x / (y + 0.09)) * 1.35,
      pz = (z / (y + 0.09)) * 1.35;
    cloud = cover(px, pz) * step(0.015, 0.2, y);
    const lit = cover(px + sunX * 0.09, pz + sunZ * 0.09);
    bright = Math.exp(-Math.max(lit - cloud * 0.4, 0) * 2.2);
  }
  return [0, 1, 2].map((i) => {
    let c = mix(
      mix(horizon[i], zenith[i], h ** 0.42),
      horizon[i] * 1.12,
      Math.exp(-h * 28) * 0.6,
    );
    c += warm[i] * (up ** 5 * 0.32 + up ** 40 * 0.55);
    if (y > 0) {
      const tone =
        mix(dark[i], light[i], bright) + edge[i] * up ** 12 * 0.9 * (1 - cloud);
      c = mix(c, tone, cloud * 0.92);
    } else c = mix(c, ground[i], 1 - step(-0.2, 0, y));
    return (
      c + disc * glare[i] * (step(0.99955, 0.9998, mu) * 42 + up ** 900 * 3)
    );
  }) as Color;
}

// `muted` takes part of the colour away, for the light that the sky gives.
export function skyPicture(
  width: number,
  height: number,
  disc: number,
  muted: number,
) {
  const texels = new Float32Array(width * height * 3);
  for (let j = 0, k = 0; j < height; j++) {
    const lift = (0.5 - (j + 0.5) / height) * Math.PI,
      flat = Math.cos(lift),
      y = Math.sin(lift);
    for (let i = 0; i < width; i++, k += 3) {
      const turn = ((i + 0.5) / width - 0.5) * 2 * Math.PI;
      const [r, g, b] = skyColor(
          flat * Math.cos(turn),
          y,
          flat * Math.sin(turn),
          disc,
        ),
        grey = r * 0.2126 + g * 0.7152 + b * 0.0722;
      texels[k] = mix(r, grey, muted);
      texels[k + 1] = mix(g, grey, muted);
      texels[k + 2] = mix(b, grey, muted);
    }
  }
  return texels;
}
