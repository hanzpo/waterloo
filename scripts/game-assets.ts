// Vite fingerprints imported resources. The large models, textures and
// lighting fields are loaded by name from public/ and need the same property.
import { readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { createHash } from "node:crypto";
export function revisions(root: string) {
  const files = readdirSync(root, { recursive: true })
    .filter((file) =>
      /\.(?:glb|webp|volume|distant|json|wav|mp3)$/.test(file as string),
    )
    .filter((file) => !(file as string).startsWith(join("city", "t")))
    .sort();
  return Object.fromEntries(
    files.map((file) => [
      "/" + (file as string).split(sep).join("/"),
      createHash("sha256")
        .update(readFileSync(join(root, file as string)))
        .digest("hex")
        .slice(0, 16),
    ]),
  );
}
