// Vite fingerprints imported resources. The large models, textures and
// lighting fields are loaded by name from public/ and need the same property.
import { readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { createHash } from "node:crypto";
export function revisions(root: string) {
  const files = readdirSync(root, { recursive: true })
    .filter((file) => /\.(?:glb|webp|volume|distant|json)$/.test(file as any))
    .filter((file) => !(file as any).startsWith(join("city", "t")))
    .sort();
  return Object.fromEntries(
    files.map((file) => [
      "/" + (file as any).split(sep).join("/"),
      createHash("sha256")
        .update(readFileSync(join(root, file as any)))
        .digest("hex")
        .slice(0, 16),
    ]),
  );
}
