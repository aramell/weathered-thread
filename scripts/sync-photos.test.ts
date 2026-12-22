import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";

import { etsyImageId, planPhotos, replacePhotos, syncDesign, type Photo, type PhotoDeps } from "./sync-photos";

const url = (id: number) => `https://i.etsystatic.com/68094452/r/il/ab5460/${id}/il_fullxfull.${id}_aj8a.jpg`;
const photo = (n: number, id: string, alt: string): Photo => ({ src: `/images/designs/demo/0${n}.jpg`, width: 1200, height: 1600, alt, etsyImage: id });

describe("etsyImageId", () => {
  it("reads the numeric image id from an Etsy url", () => {
    assert.equal(etsyImageId(url(9128814283)), "9128814283");
  });
  it("throws on a url it cannot read", () => {
    assert.throws(() => etsyImageId("https://i.etsystatic.com/x/y.jpg"), /cannot read an Etsy image id/);
  });
});

describe("planPhotos", () => {
  const existing = [photo(1, "111", "A wave"), photo(2, "222", "A closeup")];

  it("keeps the alt text of a photo that moved, and flags a new one", () => {
    const steps = planPhotos([{ fullUrl: url(333) }, { fullUrl: url(222) }, { fullUrl: url(111) }], existing, "Wave");
    assert.deepEqual(steps.map((s) => [s.id, s.existing?.alt ?? null, s.alt]), [
      ["333", null, "Wave, photo 1"],
      ["222", "A closeup", "A closeup"],
      ["111", "A wave", "A wave"],
    ]);
  });

  it("uses the alt text the owner wrote on Etsy for a new photo", () => {
    const [step] = planPhotos([{ fullUrl: url(333), alt: " Model on the porch " }], [], "Wave");
    assert.equal(step.alt, "Model on the porch");
  });

  it("rejects an image listed twice", () => {
    assert.throws(() => planPhotos([{ fullUrl: url(1) }, { fullUrl: url(1) }], [], "Wave"), /twice/);
  });
});

describe("replacePhotos", () => {
  const source = `export const authored = {
  motifName: "Wave",
  photos: [
    {
      src: "/images/designs/demo/01.jpg",
      width: 1,
      height: 1,
      alt: "old",
    },
  ],
  hidden: true,
} as const;
`;
  it("replaces only the photos list", () => {
    const out = replacePhotos(source, [photo(1, "111", "He said \"hi\" — “quoted”")]);
    assert.match(out, /alt: "He said \\"hi\\" — “quoted”",\n      etsyImage: "111",/);
    assert.ok(out.startsWith('export const authored = {\n  motifName: "Wave",\n  photos: ['));
    assert.ok(out.endsWith("  ],\n  hidden: true,\n} as const;\n"));
  });
  it("fills in an empty `photos: [],` list", () => {
    const out = replacePhotos('export const authored = {\n  motifName: "Wave",\n  photos: [],\n  hidden: true,\n};\n', [photo(1, "111", "A wave")]);
    assert.match(out, /photos: \[\n    \{\n      src: "\/images\/designs\/demo\/01\.jpg",/);
    assert.ok(out.endsWith("  ],\n  hidden: true,\n};\n"));
  });
  it("throws when there is no photos list", () => {
    assert.throws(() => replacePhotos("export const authored = {};\n", []), /no `photos/);
  });
});

describe("syncDesign", () => {
  async function setup(images: number[], existing: Photo[]) {
    const root = await mkdtemp(path.join(os.tmpdir(), "photos-"));
    const dir = path.join(root, "content", "catalog", "demo");
    await mkdir(dir, { recursive: true });
    await mkdir(path.join(root, "public", "images", "designs", "demo"), { recursive: true });
    await writeFile(
      path.join(dir, "synced.ts"),
      `export const synced = ${JSON.stringify({ images: images.map((id) => ({ fullUrl: url(id), alt: "" })) })};\n`,
    );
    await writeFile(path.join(dir, "authored.ts"), `export const authored = {\n  motifName: "Demo",\n${renderList(existing)}\n};\n`);
    for (const p of existing) await writeFile(path.join(root, "public", p.src), `file-${p.etsyImage}`);
    const downloaded: string[] = [];
    const deps: PhotoDeps = {
      root,
      download: async (u) => {
        downloaded.push(etsyImageId(u));
        return Buffer.from(`etsy-${etsyImageId(u)}`);
      },
      resize: async (input) => ({ data: Buffer.from(`file-${input.toString().slice(5)}`), width: 1600, height: 1200 }),
      log: () => {},
    };
    return { root, dir, deps, downloaded };
  }
  const renderList = (photos: Photo[]) =>
    `  photos: [\n${photos.map((p) => `    {\n      src: ${JSON.stringify(p.src)},\n      width: ${p.width},\n      height: ${p.height},\n      alt: ${JSON.stringify(p.alt)},\n      etsyImage: ${JSON.stringify(p.etsyImage)},\n    },`).join("\n")}\n  ],`;
  const listed = async (dir: string): Promise<Photo[]> => {
    const text = await readFile(path.join(dir, "authored.ts"), "utf8");
    return [...text.matchAll(/src: ("[^"]*"),\n\s+width: (\d+),\n\s+height: (\d+),\n\s+alt: ("(?:[^"\\]|\\.)*"),\n\s+etsyImage: ("[^"]*")/g)].map((m) => ({
      src: JSON.parse(m[1]) as string,
      width: Number(m[2]),
      height: Number(m[3]),
      alt: JSON.parse(m[4]) as string,
      etsyImage: JSON.parse(m[5]) as string,
    }));
  };

  it("downloads only the new photo, reorders the rest with their alt text, and drops one Etsy removed", async () => {
    const { root, dir, deps, downloaded } = await setup([333, 111], [photo(1, "111", "A wave"), photo(2, "222", "Gone from Etsy")]);
    const result = await syncDesign("demo", deps);
    assert.deepEqual(downloaded, ["333"]);
    assert.deepEqual(result.needsAlt, ["/images/designs/demo/01.jpg"]);
    const photos = await listed(dir);
    assert.deepEqual(photos.map((p) => [p.src, p.etsyImage, p.alt]), [
      ["/images/designs/demo/01.jpg", "333", "Demo, photo 1"],
      ["/images/designs/demo/02.jpg", "111", "A wave"],
    ]);
    assert.equal(await readFile(path.join(root, "public/images/designs/demo/02.jpg"), "utf8"), "file-111");
    assert.deepEqual((await readdir(path.join(root, "public/images/designs/demo"))).sort(), ["01.jpg", "02.jpg"]);
  });

  it("changes nothing when Etsy matches the site", async () => {
    const { deps, downloaded } = await setup([111, 222], [photo(1, "111", "A wave"), photo(2, "222", "A closeup")]);
    const result = await syncDesign("demo", deps);
    assert.equal(result.changed, false);
    assert.deepEqual(downloaded, []);
  });

  it("refuses a design whose photos are not tagged with an Etsy image id", async () => {
    const { deps } = await setup([111], [{ ...photo(1, "111", "A wave"), etsyImage: undefined }]);
    await assert.rejects(syncDesign("demo", deps), /no etsyImage/);
  });

  it("leaves the design untouched when a download fails", async () => {
    const { root, dir, deps } = await setup([333, 111], [photo(1, "111", "A wave")]);
    const before = await readFile(path.join(dir, "authored.ts"), "utf8");
    await assert.rejects(syncDesign("demo", { ...deps, download: async () => { throw new Error("HTTP 503"); } }), /503/);
    assert.equal(await readFile(path.join(dir, "authored.ts"), "utf8"), before);
    assert.equal(await readFile(path.join(root, "public/images/designs/demo/01.jpg"), "utf8"), "file-111");
  });
});
