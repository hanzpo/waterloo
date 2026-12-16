import test from "node:test";
import assert from "node:assert/strict";
import { censor, segments } from "../src/moderation.ts";
import { cleanChat, validChat } from "../src/session.ts";

test("slurs are hidden through spacing, spelling and lookalike tricks", () => {
  for (const text of [
    "nigger",
    "NIGGA",
    "n1gg3r",
    "n i g g e r",
    "n.i.g.g.a",
    "niiiggaaa",
    "n\u0456gga",
    "faggot",
    "f4g",
    "fags",
    "chink",
    "sp1c",
    "k-i-k-e",
    "tranny",
    "retarded",
    "Wetback",
  ])
    assert.ok(censor(text).includes("•"), text);
});

test("ordinary words and names are left alone", () => {
  for (const text of [
    "Niger and Nigeria",
    "this pic is nice",
    "raccoon by the creek",
    "Spicy noodles at the plaza",
    "fire retardant",
    "Maple",
    "Goose 2",
    "a snigger",
    "cocoon",
    "pakistan",
  ])
    assert.equal(censor(text), text, text);
});

test("only the slur is hidden", () => {
  assert.equal(censor("hey nigga lol"), "hey ••••• lol");
  const parts = segments("you n1gga ok");
  assert.deepEqual(
    parts.map((p) => [p.text, p.hidden]),
    [
      ["you ", false],
      ["n1gga", true],
      [" ok", false],
    ],
  );
});

test("chat text is trimmed, capped and stripped of control characters", () => {
  assert.equal(cleanChat("  hi​  there\n"), "hi there");
  assert.equal(cleanChat("x".repeat(500)).length, 140);
  assert.ok(validChat(["chat", "hello"]));
  assert.ok(!validChat(["chat", "   "]));
  assert.ok(!validChat(["chat", 5]));
  assert.ok(!validChat(["chat", "a", "b"]));
});
