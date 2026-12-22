import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { chooseToken, readEnvVar, renderCache } from "./etsy-token-cache";

describe("etsy-token-cache", () => {
  it("uses the secret when there is no cache", () => {
    assert.deepEqual(chooseToken("seed-1", null), { token: "seed-1", fromCache: false });
  });

  it("uses the cached rotated token while the secret is the one it was seeded from", () => {
    assert.deepEqual(chooseToken("seed-1", renderCache("seed-1", "rotated-9")), { token: "rotated-9", fromCache: true });
  });

  it("prefers a replaced secret over a cache seeded from the old one", () => {
    assert.deepEqual(chooseToken("seed-2", renderCache("seed-1", "rotated-9")), { token: "seed-2", fromCache: false });
  });

  it("ignores a malformed cache", () => {
    assert.equal(chooseToken("seed-1", "garbage").token, "seed-1");
    assert.equal(chooseToken("seed-1", "").token, "seed-1");
  });

  it("never writes the secret into the cache text", () => {
    assert.ok(!renderCache("seed-1", "rotated-9").includes("seed-1"));
  });

  it("reads a variable from dotenv text", () => {
    assert.equal(readEnvVar("A=1\nETSY_REFRESH_TOKEN=abc.def\n", "ETSY_REFRESH_TOKEN"), "abc.def");
    assert.equal(readEnvVar("A=1\n", "ETSY_REFRESH_TOKEN"), null);
  });
});
