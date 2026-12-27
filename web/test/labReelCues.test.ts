import assert from "node:assert/strict";
import test from "node:test";
import { cuePosition, labReelCues } from "../lib/labReelCues";

test("Study14 tracks stay in frame and fade independently", () => {
  const changes: number[] = [];
  for (const cue of labReelCues) {
    const { keys } = cue;
    assert.ok(keys.length >= 2);
    for (const [i, [t, x, y]] of keys.entries()) {
      assert.ok(t >= 0 && t <= 74 && (!i || t > keys[i - 1][0]), cue.feature);
      assert.ok(x > 0 && x < 320 && y > 0 && y < 180, cue.feature);
    }
    changes.push(keys[0][0], keys[keys.length - 1][0]);
    assert.equal(cuePosition(cue, 0), null);
    assert.equal(cuePosition(cue, 74), null);
  }
  changes.sort((a, b) => a - b);
  for (let i = 1; i < changes.length; i++) assert.ok(changes[i] - changes[i-1] > 0.09);
});

test("the 24 fps reel uses paired labels and at most three at once", () => {
  let paired = 0;
  let triples = 0;
  for (let i = 0; i < 74 * 24; i++) {
    const active = labReelCues.filter(cue => cuePosition(cue, i / 24));
    assert.ok(active.length <= 3);
    assert.ok(active.filter(cue => !cue.extra).length <= 2);
    if (active.length >= 2) paired++;
    if (active.length === 3) triples++;
  }
  assert.ok(paired > 74 * 24 * 0.75);
  assert.ok(triples >= 24);
});

test("seeking and resizing keep the pin on the same subject", () => {
  const sign = labReelCues.find(cue => cue.feature === "Brand flags")!;
  const first = cuePosition(sign, 37.125)!;
  assert.equal(first.x, 197);
  assert.equal(first.y, 58);
  assert.equal(cuePosition(sign, 45), null);
  assert.deepEqual(cuePosition(sign, 37.125), first);
  const phone = cuePosition(sign, 37.125, 82)!;
  assert.equal(phone.labelY, 82);
  assert.deepEqual([phone.x, phone.y], [first.x, first.y]);
});
