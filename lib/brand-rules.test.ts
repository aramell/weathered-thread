/**
 * Brand rules from the Master Brand Guidelines v1.0 (Nov 2026), enforced so they cannot drift
 * (Story 6.3): the approved logo files are shipped byte for byte, nothing recreates the logo,
 * and no lighthouse imagery or invented Weathered Clay value appears. Run via `npm run test:catalog`.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

const root = join(__dirname, "..");
const sha = (file: string) => createHash("sha256").update(readFileSync(join(root, file))).digest("hex");

/** SHA-256 of the approved transparent PNGs supplied by the owner (Nov 2026). A change here means the artwork changed: confirm it is a newly approved file. */
const APPROVED_LOGOS = {
  "public/images/brand/WT_Logo_Lockup.png": "0c685ef7a149", // horizontal secondary lockup
  "public/images/brand/WT_Logo_Primary.png": "4c0418bd61dd", // stacked primary logo
  "public/images/brand/WT_Mark.png": "be7a3039fe59",
} as const;

function sourceFiles(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const relative = join(dir, name);
    if (statSync(join(root, relative)).isDirectory()) return sourceFiles(relative);
    return /\.(tsx?|css)$/.test(name) && !name.endsWith(".test.ts") ? [relative] : [];
  });
}

/** A source file as a reader sees it: tags and `{" "}` dropped, entities decoded, whitespace collapsed. */
const pageText = (file: string): string =>
  readFileSync(join(root, file), "utf8")
    .replace(/\{" "\}/g, " ")
    .replace(/<\/?[a-z][^<>]*>/gi, " ")
    .replace(/&apos;/g, "'")
    .replace(/\s+/g, " ");

describe("brand rules", () => {
  for (const [file, prefix] of Object.entries(APPROVED_LOGOS)) {
    it(`${file} is the approved artwork`, () => {
      assert.ok(sha(file).startsWith(prefix), `${file} no longer matches the approved file`);
    });
  }

  it("the header uses the approved files, not a font-set wordmark", () => {
    const header = readFileSync(join(root, "components/nav-header.tsx"), "utf8");
    assert.match(header, /images\/brand\/WT_Mark\.png/);
    assert.match(header, /images\/brand\/WT_Logo_Lockup\.png/);
  });

  it("the site icons are ours, not the create-next-app default (Story 6.4)", () => {
    const CREATE_NEXT_APP_FAVICON = "2b8ad2d33455a8f736fc3a8ebf8f0bdea8848ad4c0db48a2833bd0f9cd775932";
    assert.notEqual(sha("app/favicon.ico"), CREATE_NEXT_APP_FAVICON, "app/favicon.ico is the Next.js default again");
    // favicon.ico must carry the 16 and 32 px images browsers pick for tabs.
    const ico = readFileSync(join(root, "app/favicon.ico"));
    assert.equal(ico.readUInt16LE(2), 1, "app/favicon.ico is not an ICO file");
    const sizes = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + i * 16]);
    assert.ok(sizes.includes(16) && sizes.includes(32), `app/favicon.ico sizes ${sizes} lack 16 and 32`);
    for (const file of ["app/icon.png", "app/apple-icon.png"]) {
      assert.ok(statSync(join(root, file)).size > 0, `${file} is missing`);
    }
  });

  it("no lighthouse reference anywhere in app, components, lib or content", () => {
    for (const file of ["app", "components", "lib", "content"].flatMap(sourceFiles)) {
      assert.doesNotMatch(readFileSync(join(root, file), "utf8"), /lighthouse/i, `${file} mentions a lighthouse`);
    }
  });

  it("Weathered Clay is not used until its hex is confirmed", () => {
    for (const file of ["app", "components", "lib"].flatMap(sourceFiles)) {
      assert.doesNotMatch(readFileSync(join(root, file), "utf8"), /weathered[ -]?clay/i, `${file} uses Weathered Clay`);
    }
  });

  it("the About page keeps the owner's copy, and no unconfirmed claims", () => {
    const about = pageText("app/(site)/about/page.tsx");
    for (const line of [
      "Weathered Thread is about the places, people, and moments worth remembering.",
      "We create embroidered pieces inspired by the things that stay with us — a favorite place, a familiar view, a tradition, a season of life, or a memory you never quite leave behind.",
      "We're intentional about what we stitch on, too. We choose soft, substantial, quality garments designed to be lived in — comfortable pieces that feel good from the first wear and only get better with time.",
      "Each design starts with a story. Some are inspired by familiar places and the traditions that come with them. Others celebrate the little details, shared memories, and moments that make life meaningful.",
      "Our goal is simple: to create something you can wear, use, and keep.",
    ]) {
      assert.ok(about.includes(line), `About page is missing: ${line}`);
    }
    assert.doesNotMatch(about, /business days/i, "processing times belong on the shipping page");
  });

  it("the homepage keeps the owner's headline and introduction", () => {
    const home = pageText("app/(site)/page.tsx");
    for (const line of [
      "Embroidered pieces inspired by the places, people, and moments worth remembering.",
      "Weathered Thread creates embroidered pieces inspired by the things that stay with us — a favorite place, a familiar view, a tradition, a season of life, or a memory you never quite leave behind.",
      "We're intentional about what we stitch on, too. We choose soft, quality garments designed to be lived in — comfortable pieces that feel good from the first wear and only get better with time.",
      "Each design starts with a story and becomes something you can wear, use, and keep.",
    ]) {
      assert.ok(home.includes(line), `Homepage is missing: ${line}`);
    }
  });

  it("the Custom Embroidery page keeps the owner's copy, and no unconfirmed prices or times", () => {
    const custom = pageText("app/(site)/custom-embroidery/page.tsx");
    for (const line of [
      "Make an existing design your own",
      "Personalize an existing Weathered Thread design with a location, date, name, or other meaningful detail.",
      "Create something new",
      "Have an idea inspired by a favorite place, a special memory, or something meaningful to you? We can work together to develop an original embroidery design.",
    ]) {
      assert.ok(custom.includes(line), `Custom Embroidery page is missing: ${line}`);
    }
    assert.doesNotMatch(custom, /\$\s?\d|\bdollars?\b|\b(day|week|month)s?\b/i, "custom prices and times are not confirmed");
  });

  it("the footer shows the approved logo on a light band", () => {
    assert.match(
      readFileSync(join(root, "components/footer.tsx"), "utf8"),
      /bg-sailcloth[^]*images\/brand\/WT_Logo_Lockup\.png[^]*bg-deep-harbor/,
    );
  });

  it("the tagline is only ever written exactly", () => {
    for (const file of ["app", "components", "lib"].flatMap(sourceFiles)) {
      for (const [found] of pageText(file).matchAll(/made to remember.{0,14}/gi)) {
        assert.equal(found, "Made to Remember. Stitched in.", `${file} changes the tagline`);
      }
    }
  });

  it("our own copy avoids the wording the owner ruled out", () => {
    // `synced.ts` is Etsy's text, so it is fixed on Etsy, not here.
    for (const file of ["app", "components", "lib", "content"].flatMap(sourceFiles).filter((name) => !name.endsWith("synced.ts"))) {
      assert.doesNotMatch(readFileSync(join(root, file), "utf8"), /hand[- ]embroider|beachwear|coastal apparel|souvenir|\bmerch\b|personalized gift/i, file);
    }
  });

  it("the homepage shows the approved stacked logo, not a typed name", () => {
    const home = readFileSync(join(root, "app/(site)/page.tsx"), "utf8");
    assert.match(home, /images\/brand\/WT_Logo_Primary\.png/);
  });
});
