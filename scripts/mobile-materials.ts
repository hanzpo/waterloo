// Supply reduced WebP files to WebGL before ImageDecoder expands them.
// Run with libwebp's cwebp after changing any source scan.
import { readdirSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
const files = readdirSync("public", { recursive: true }).filter(
  (f) => (f as any).endsWith(".webp") && !(f as any).startsWith("mobile/"),
);
for (const f of files) {
  const dest = join("public/mobile", f as any);
  const width =
    f === "art/CityFacades.webp"
      ? 1024
      : f === "ballawley_park.webp"
        ? 768
        : /-(?:nor_gl|arm)\.webp$/.test(f as any)
          ? 256
          : 512;
  mkdirSync(dirname(dest), { recursive: true });
  execFileSync("cwebp", [
    "-quiet",
    "-resize",
    String(width),
    "0",
    "-q",
    "87",
    "-m",
    "5",
    join("public", f as any),
    "-o",
    dest,
  ]);
}
console.log("Baked " + files.length + " mobile material maps.");
