/**
 * sync-photos — keep each design's photos on this site in step with its Etsy listing
 * (`npm run sync:photos`; the sync workflow runs it after `sync:etsy`).
 *
 * The site serves its own copies (`public/images/designs/{slug}/NN.jpg`, listed in the design's
 * `authored.ts`), not Etsy's CDN. For every design in `content/catalog/listings.json` (or only the
 * slugs you pass) this makes the copies match the photos in `synced.images`: same photos, same
 * order, each scaled to fit 1600px (never enlarged).
 *
 * Photos are matched by Etsy's image id, kept as `etsyImage` on each `authored.photos` entry, so a
 * photo that was only moved keeps its file and its alt text, and only photos Etsy newly has are
 * downloaded. A new photo gets Etsy's own alt text when the owner wrote one, else a plain
 * "{design}, photo N" placeholder and a warning to replace it. Photos Etsy no longer has are
 * removed. Only the `photos` list in `authored.ts` is rewritten; the rest of the file is left as is.
 *
 *   npm run sync:photos                  # every design
 *   npm run sync:photos -- sic-wave      # one design
 *
 * A design that fails (network, bad image) is left exactly as it was; the others still sync, and
 * the run exits 1 at the end.
 */
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import sharp from "sharp";

const MAX_EDGE = 1600;
const QUALITY = 80;

export type SyncedImage = { fullUrl: string; alt?: string };
export type Photo = { src: string; width: number; height: number; alt: string; etsyImage?: string };

export type PhotoDeps = {
  /** Repo root: `content/catalog/` and `public/images/designs/` are resolved beneath it. */
  root: string;
  /** The bytes of an Etsy image (full size). */
  download: (url: string) => Promise<Buffer>;
  /** Scales a photo to the size the site serves and reports its size. */
  resize: (input: Buffer) => Promise<{ data: Buffer; width: number; height: number }>;
  log: (line: string) => void;
};

/** Etsy's id for an image, from its url: `.../il_fullxfull.9128814283_aj8a.jpg` -> `9128814283`. */
export function etsyImageId(url: string): string {
  const id = /\/il_[a-z0-9]+\.(\d+)_[a-z0-9]+\.[a-z]+$/i.exec(new URL(url).pathname)?.[1];
  if (!id) throw new Error(`cannot read an Etsy image id from ${url}`);
  return id;
}

/** What the plan does with one Etsy photo: keep the file and alt already on the site, or fetch it. */
export type PhotoStep = { id: string; url: string; existing: Photo | null; alt: string };

export function planPhotos(images: readonly SyncedImage[], existing: readonly Photo[], motifName: string): PhotoStep[] {
  const byId = new Map(existing.flatMap((photo) => (photo.etsyImage ? [[photo.etsyImage, photo] as const] : [])));
  const seen = new Set<string>();
  return images.map((image, index) => {
    const id = etsyImageId(image.fullUrl);
    if (seen.has(id)) throw new Error(`Etsy lists image ${id} twice`);
    seen.add(id);
    const known = byId.get(id) ?? null;
    return {
      id,
      url: image.fullUrl,
      existing: known,
      alt: known?.alt ?? (image.alt?.trim() || `${motifName}, photo ${index + 1}`),
    };
  });
}

const fileName = (index: number) => `${String(index + 1).padStart(2, "0")}.jpg`;

/** The `photos` list as it is written in authored.ts. */
export function renderPhotos(photos: readonly Photo[]): string {
  const entries = photos.map((photo) =>
    [
      "    {",
      `      src: ${JSON.stringify(photo.src)},`,
      `      width: ${photo.width},`,
      `      height: ${photo.height},`,
      `      alt: ${JSON.stringify(photo.alt)},`,
      ...(photo.etsyImage ? [`      etsyImage: ${JSON.stringify(photo.etsyImage)},`] : []),
      "    },",
    ].join("\n"),
  );
  return `  photos: [\n${entries.join("\n")}\n  ],`;
}

/** authored.ts text with its `photos` list replaced; throws when the file has no such list. */
export function replacePhotos(source: string, photos: readonly Photo[]): string {
  const block = /^ {2}photos: \[(?:\n[\s\S]*?\n {2})?\],/m;
  if (!block.test(source)) throw new Error("authored.ts has no `photos: [ ... ],` list to update");
  return source.replace(block, () => renderPhotos(photos));
}

async function loadExport<T>(file: string, name: string): Promise<T | null> {
  try {
    const mod = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
    return (mod[name] ?? (mod.default as Record<string, unknown> | undefined)?.[name] ?? null) as T | null;
  } catch {
    return null;
  }
}

export type DesignResult = { changed: boolean; needsAlt: string[] };

export async function syncDesign(slug: string, deps: PhotoDeps): Promise<DesignResult> {
  const dir = path.join(deps.root, "content", "catalog", slug);
  const synced = await loadExport<{ images: SyncedImage[] }>(path.join(dir, "synced.ts"), "synced");
  if (!synced || synced.images.length === 0) throw new Error(`${slug}: no synced images; run npm run sync:etsy first`);

  const authored = await loadExport<{ motifName: string; photos?: readonly Photo[] }>(path.join(dir, "authored.ts"), "authored");
  if (!authored?.photos) {
    deps.log(`${slug}: new design. Create authored.ts with a \`photos: [],\` list, then run this again.`);
    return { changed: false, needsAlt: [] };
  }
  const untagged = authored.photos.filter((photo) => !photo.etsyImage);
  if (untagged.length > 0) {
    throw new Error(`${slug}: ${untagged.length} photo(s) in authored.ts have no etsyImage, so they cannot be matched to Etsy's photos`);
  }

  const steps = planPhotos(synced.images, authored.photos, authored.motifName);
  const outDir = path.join(deps.root, "public", "images", "designs", slug);

  // Everything is read and downloaded before anything is written, so a failure leaves the design untouched.
  const next: { photo: Photo; data: Buffer }[] = [];
  const needsAlt: string[] = [];
  for (const [index, step] of steps.entries()) {
    const src = `/images/designs/${slug}/${fileName(index)}`;
    if (step.existing) {
      const data = await readFile(path.join(deps.root, "public", step.existing.src));
      next.push({ photo: { ...step.existing, src }, data });
    } else {
      const resized = await deps.resize(await deps.download(step.url));
      next.push({ photo: { src, width: resized.width, height: resized.height, alt: step.alt, etsyImage: step.id }, data: resized.data });
      if (/, photo \d+$/.test(step.alt)) needsAlt.push(src);
    }
  }

  await mkdir(outDir, { recursive: true });
  let changed = false;
  for (const { photo, data } of next) {
    const target = path.join(deps.root, "public", photo.src);
    const current = await readFile(target).catch(() => null);
    if (!current || !current.equals(data)) {
      await writeFile(target, data);
      changed = true;
    }
  }
  for (const file of await readdir(outDir)) {
    const number = Number(file.match(/^(\d+)\.jpg$/)?.[1]);
    if (number > next.length) {
      await rm(path.join(outDir, file));
      changed = true;
    }
  }

  const authoredPath = path.join(dir, "authored.ts");
  const source = await readFile(authoredPath, "utf8");
  const updated = replacePhotos(source, next.map(({ photo }) => photo));
  if (updated !== source) {
    await writeFile(authoredPath, updated);
    changed = true;
  }

  const added = steps.filter((step) => !step.existing).length;
  deps.log(`${slug}: ${next.length} photos${changed ? `, ${added} new` : ", unchanged"}`);
  return { changed, needsAlt };
}

async function download(url: string): Promise<Buffer> {
  const host = new URL(url).hostname;
  if (host !== "i.etsystatic.com") throw new Error(`refusing to download from ${host}`);
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

async function resize(input: Buffer): Promise<{ data: Buffer; width: number; height: number }> {
  const { data, info } = await sharp(input)
    .rotate()
    .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: QUALITY, progressive: true })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

async function main(): Promise<void> {
  const root = process.cwd();
  const manifest = JSON.parse(await readFile(path.join(root, "content", "catalog", "listings.json"), "utf8")) as Record<string, number>;
  const requested = process.argv.slice(2);
  const unknown = requested.filter((slug) => !(slug in manifest));
  if (unknown.length > 0) throw new Error(`not in listings.json: ${unknown.join(", ")}`);

  const deps: PhotoDeps = { root, download, resize, log: (line) => console.log(line) };
  const failed: string[] = [];
  const needsAlt: string[] = [];
  for (const slug of requested.length > 0 ? requested : Object.keys(manifest)) {
    try {
      needsAlt.push(...(await syncDesign(slug, deps)).needsAlt);
    } catch (error) {
      failed.push(slug);
      console.error(`sync-photos: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  if (needsAlt.length > 0) {
    // GitHub shows this line as a warning on the run; locally it is just text.
    console.log(`::warning::New photos with placeholder alt text, replace them in authored.ts: ${needsAlt.join(", ")}`);
  }
  if (failed.length > 0) throw new Error(`left unchanged because they failed: ${failed.join(", ")}`);
}

if (path.basename(process.argv[1] ?? "") === "sync-photos.ts") {
  main().catch((error) => {
    console.error(`sync-photos: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  });
}
