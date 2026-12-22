/**
 * etsy-token-cache — keeps the Etsy refresh token alive between runs of the sync workflow.
 *
 * Etsy rotates the refresh token every time it is used, and a token goes stale if it is not
 * used for long enough, so a token stored once in a GitHub secret eventually stops working. The
 * sync saves the rotated token to a throwaway `.env.local`; this script carries that token from
 * one run to the next through the Actions cache:
 *
 *   restore  pick the token to sync with: the cached one, unless the secret was replaced since
 *            (the owner ran `auth:etsy` again), then the secret wins. Writes ETSY_REFRESH_TOKEN
 *            to $GITHUB_ENV, masked.
 *   save     write the token the sync ended up with (from `.env.local`) to the cache file.
 *
 * The cache file never holds the secret itself, only a hash of it, to tell when it changed.
 */
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";

export const CACHE_FILE = ".etsy-token-cache";

const hash = (value: string) => createHash("sha256").update(value).digest("hex");

/** Cache file text: line 1 is the hash of the secret it was seeded from, line 2 the current token. */
export function renderCache(seed: string, token: string): string {
  return `${hash(seed)}\n${token}\n`;
}

/** The token to sync with: the cached one while the secret is the one it was seeded from, else the secret. */
export function chooseToken(seed: string, cacheText: string | null): { token: string; fromCache: boolean } {
  const [seedHash, token] = (cacheText ?? "").split("\n").map((line) => line.trim());
  if (seedHash && token && seedHash === hash(seed)) return { token, fromCache: true };
  return { token: seed, fromCache: false };
}

/** The value of `name` in a dotenv-style text, or null. */
export function readEnvVar(text: string, name: string): string | null {
  const match = new RegExp(`^${name}=(.*)$`, "m").exec(text);
  return match?.[1]?.trim() || null;
}

function main(command: string | undefined): void {
  const seed = process.env.ETSY_REFRESH_TOKEN_SEED?.trim();
  if (!seed) {
    console.error("etsy-token-cache: ETSY_REFRESH_TOKEN_SEED (the repo secret) is not set");
    process.exit(1);
  }

  if (command === "restore") {
    const { token, fromCache } = chooseToken(seed, existsSync(CACHE_FILE) ? readFileSync(CACHE_FILE, "utf8") : null);
    console.log(`::add-mask::${token}`);
    appendFileSync(process.env.GITHUB_ENV ?? "/dev/null", `ETSY_REFRESH_TOKEN=${token}\n`);
    console.log(fromCache ? "using the refresh token carried over from the last run" : "using the ETSY_REFRESH_TOKEN secret");
  } else if (command === "save") {
    // The sync writes the rotated token to .env.local; without that file nothing rotated.
    const rotated = existsSync(".env.local") ? readEnvVar(readFileSync(".env.local", "utf8"), "ETSY_REFRESH_TOKEN") : null;
    const current = rotated ?? chooseToken(seed, existsSync(CACHE_FILE) ? readFileSync(CACHE_FILE, "utf8") : null).token;
    writeFileSync(CACHE_FILE, renderCache(seed, current), { mode: 0o600 });
    console.log(rotated ? "saved the rotated refresh token" : "no rotated token; kept the current one");
  } else {
    console.error("usage: etsy-token-cache.ts restore|save");
    process.exit(1);
  }
}

if (process.argv[1]?.endsWith("etsy-token-cache.ts")) main(process.argv[2]);
