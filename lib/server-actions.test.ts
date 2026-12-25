/**
 * A "use server" file may only export async functions (types are fine, they are erased). Next
 * rejects the whole module otherwise, but only when an action runs, so `next build` passes and
 * every submit returns a 500. Run via `npm run test:catalog`.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import ts from "typescript";

const root = join(__dirname, "..");

const parse = (source: string) => ts.createSourceFile("actions.ts", source, ts.ScriptTarget.Latest, true);

/** Whether the file starts with the directive; comments above it are allowed. */
function isServerFile(source: string): boolean {
  const [first] = parse(source).statements;
  return first !== undefined && ts.isExpressionStatement(first) && ts.isStringLiteral(first.expression) && first.expression.text === "use server";
}

const serverFiles = ["app", "components", "lib"]
  .flatMap((dir) => readdirSync(join(root, dir), { recursive: true, encoding: "utf8" }).map((name) => join(dir, name)))
  .filter((file) => /\.tsx?$/.test(file) && isServerFile(readFileSync(join(root, file), "utf8")));

/**
 * The text of each top-level export that is neither a type nor an `export async function`. Next
 * also takes async arrow functions and re-exports; this repo sticks to the one form.
 */
function invalidExports(source: string): string[] {
  return parse(source).statements
    .filter((statement) => {
      if (ts.isExportAssignment(statement)) return true;
      if (ts.isExportDeclaration(statement)) return !statement.isTypeOnly;
      if (ts.isTypeAliasDeclaration(statement) || ts.isInterfaceDeclaration(statement)) return false;
      const modifiers = ts.canHaveModifiers(statement) ? (ts.getModifiers(statement) ?? []) : [];
      const has = (kind: ts.SyntaxKind) => modifiers.some((modifier) => modifier.kind === kind);
      if (!has(ts.SyntaxKind.ExportKeyword)) return false;
      return !(ts.isFunctionDeclaration(statement) && has(ts.SyntaxKind.AsyncKeyword));
    })
    .map((statement) => statement.getText().split("\n")[0]);
}

describe("server actions", () => {
  it("finds the signup and bag actions", () => {
    assert.ok(serverFiles.includes(join("app", "(site)", "actions.ts")), serverFiles.join(", "));
    assert.ok(serverFiles.includes(join("app", "(site)", "bag", "actions.ts")), serverFiles.join(", "));
  });

  it("recognizes the directive below a comment", () => {
    assert.ok(isServerFile('/** Note. */\n"use server";'));
    assert.ok(!isServerFile('"use client";'));
  });

  it("spots exports Next would reject", () => {
    assert.deepEqual(invalidExports("export type A = 1;\nexport async function ok() {}"), []);
    assert.equal(invalidExports("export const state = {};\nexport function sync() {}\nexport default {};").length, 3);
  });

  for (const file of serverFiles) {
    it(`${file} exports only async functions`, () => {
      assert.deepEqual(invalidExports(readFileSync(join(root, file), "utf8")), [], "write actions as `export async function`");
    });
  }
});
