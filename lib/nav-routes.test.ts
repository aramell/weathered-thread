/**
 * Every top-level nav link must have a page, so Collections can never 404 again (Story 5.1).
 * Reads the link list from the nav source and checks `app/(site)/<segment>/page.tsx` exists.
 * Run via `npm run test:catalog`.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { collections } from "./collections";
import { socialLinks } from "./site";

const root = join(__dirname, "..");
const navSource = readFileSync(join(root, "components/nav-header.tsx"), "utf8");
const hrefs = [...navSource.matchAll(/href:\s*"(\/[a-z-]*)"/g)].map((match) => match[1]);

describe("nav routes", () => {
  it("finds the nav links", () => {
    assert.ok(hrefs.length >= 3, `expected nav links, found ${hrefs.join(", ")}`);
  });

  it("the nav is the owner's five links, in order", () => {
    assert.deepEqual(hrefs.filter((href) => href !== "/"), ["/shop", "/collections", "/custom-embroidery", "/about", "/contact"]);
  });

  it("phones and tablets get the same links in the menu", () => {
    assert.match(navSource, /<MobileMenu links=\{navLinks\} \/>/);
  });

  for (const href of hrefs) {
    it(`${href} has a page`, () => {
      const segment = href === "/" ? "" : href.slice(1);
      assert.ok(
        existsSync(join(root, "app/(site)", segment, "page.tsx")),
        `no app/(site)${href}/page.tsx`,
      );
    });
  }

  it("the footer's links have pages", () => {
    const footer = readFileSync(join(root, "components/footer.tsx"), "utf8");
    const footerHrefs = [...footer.matchAll(/href="(\/[a-z-]+)"/g)].map((match) => match[1]);
    assert.ok(footerHrefs.includes("/shipping-returns"), "the footer should link to /shipping-returns");
    assert.ok(footerHrefs.includes("/contact"), "the footer should link to /contact");
    for (const href of footerHrefs) {
      assert.ok(existsSync(join(root, "app/(site)", href.slice(1), "page.tsx")), `no app/(site)${href}/page.tsx`);
    }
  });

  it("social links are full https addresses on the right site", () => {
    assert.ok(socialLinks.length > 0);
    for (const { label, href } of socialLinks) {
      const { protocol, hostname, pathname } = new URL(href);
      assert.equal(protocol, "https:");
      assert.equal(hostname, `www.${label.toLowerCase()}.com`, `${label} links to ${hostname}`);
      assert.ok(pathname.length > 1, `${label} has no account in its address`);
    }
  });

  it("every collection slug has a collection page route", () => {
    assert.ok(existsSync(join(root, "app/(site)/collections/[slug]/page.tsx")));
    assert.ok(collections.length > 0);
  });
});
