// Pack the system asset cutouts into one sampler for the skinned head.
import { execFileSync } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const hair = [
  "short01",
  "short02",
  "short03",
  "short04",
  "afro01",
  "ponytail01",
  "bob01",
  "bob02",
  "long01",
  "braid01",
];
const tile = (slot: number): [number, number, number] => [
  (slot % 4) * 512,
  Math.floor(slot / 4) * 512,
  512,
];
export const parts = hair.map((name, i) => ({
  collection: "hair",
  name,
  rect: tile(i),
  map: (i === 4 ? "afro" : name) + "_diffuse.png",
}));
parts.push({
  collection: "eyes",
  name: "high-poly",
  map: "../materials/grey_eye.png",
  rect: tile(10),
});
for (let n = 1; n <= 12; n++) {
  const name = "eyebrow" + String(n).padStart(3, "0");
  parts.push({
    collection: "eyebrows",
    name,
    map: name + ".png",
    rect: [((n - 1) % 8) * 256, n <= 8 ? 1536 : 1792, 256],
  });
}

export async function atlas() {
  const tmp = mkdtempSync(join(tmpdir(), "waterloo-hair-"));
  const composite: {
    input: Buffer;
    left: number;
    top: number;
    raw: { width: number; height: number; channels: number };
  }[] = [];
  try {
    for (const {
      collection,
      name,
      map,
      rect: [left, top, width],
    } of parts) {
      const file = join(process.env.MH_ASSETS!, collection, name, map);
      const data = await sharp(file)
        .resize(width, width, { fit: "fill" })
        .toColourspace("srgb")
        .ensureAlpha()
        .raw()
        .toBuffer();
      // Neutral strands carry lightness only. The player chooses their hue.
      if (collection !== "eyes") {
        const values: number[] = [],
          grey: number[] = [];
        for (let i = 0; i < data.length; i += 4) {
          const value =
            0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          grey.push(value);
          if (data[i + 3] > 110) values.push(value);
        }
        values.sort((a, b) => a - b);
        const median = values[Math.floor(values.length / 2)] || 1;
        for (let i = 0; i < data.length; i += 4) {
          const lightness = (grey[i / 4] + 5) / (median + 5);
          const v = Math.min(255, Math.round(154 * Math.sqrt(lightness)));
          data[i] = data[i + 1] = data[i + 2] = v;
          data[i + 3] = Math.min(
            255,
            Math.round(data[i + 3] * (collection === "eyebrows" ? 1.4 : 1.22)),
          );
        }
      }
      composite.push({
        input: data,
        left,
        top,
        raw: { width, height: width, channels: 4 },
      });
    }
    const input = join(tmp, "features.png");
    await sharp({
      create: {
        width: 2048,
        height: 2048,
        channels: 4,
        background: "#00000000",
      },
    })
      .composite(composite)
      .png()
      .toFile(input);
    execFileSync(
      process.env.BASISU || "basisu",
      [
        "-ktx2",
        "-mipmap",
        "-q",
        "209",
        "-comp_level",
        "1",
        "-max_threads",
        "3",
        "-file",
        input,
      ],
      { cwd: tmp, stdio: "pipe" },
    );
    return readFileSync(join(tmp, "features.ktx2"));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
