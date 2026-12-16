import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { revisions } from "../scripts/game-assets.ts";
import { asset } from "../src/asset.ts";

test("A replaced building or light field gets a fresh URL even when the size and name are unchanged", (t) => {
  const root = mkdtempSync(join(tmpdir(), "plaza-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "art"));
  const write = (name: string, body: string) =>
    writeFileSync(join(root, name), body);
  const model = "/art/PH.glb",
    field = "/art/plaza.volume",
    shell = "/art/PH.distant",
    texture = "/art/buff.webp";
  for (const name of [model, field, shell, texture, "/campus.json"])
    write(name, "a");
  const old = revisions(root);
  write(model, "b");
  write(field, "c");
  write(shell, "d");
  const current = revisions(root);
  for (const name of [model, field, shell]) {
    assert.notEqual(asset(name, old), asset(name, current));
    assert.match(asset(name, current), /\?v=[0-9a-f]{16}$/);
  }
  for (const name of [texture, "/campus.json"])
    assert.equal(asset(name, old), asset(name, current));
  assert.equal(asset("/unrelated", current), "/unrelated");
  assert.equal(asset(model), model);
});
