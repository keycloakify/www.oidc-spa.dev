import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { ChangeSet } from "@codemirror/state";
import { analyzeProject, sourceHash } from "../scripts/generate-source-intelligence.ts";
import {
  findHover,
  getMemberCompletions,
  hashSource,
  mapSnapshot,
  parseIntelligence,
  getDefinitionHref,
  getDefinitionLinks,
  parseDefinitionHash,
  getTypeSignatureParts,
  type SourceIntelligence,
  type SnapshotState,
  type SourceEdit,
} from "../src/lib/source-intelligence.ts";

const text = `import { getUser } from "sample";
import { value } from "#/model";
export function outer() {
    const user = getUser();
    if (user) {
        user.name;
    }
    {
        const user = { isAdmin: true };
        user.isAdmin;
    }
    return user?.name;
}
export function other() {
    const user = { id: value };
    user.id;
}
`;

async function fixture() {
  const directory = await mkdtemp(path.join(tmpdir(), "source-types-"));
  await mkdir(path.join(directory, "node_modules/sample"), { recursive: true });
  await writeFile(
    path.join(directory, "node_modules/sample/package.json"),
    '{"name":"sample","types":"index.d.ts"}',
  );
  await writeFile(
    path.join(directory, "node_modules/sample/index.d.ts"),
    `export interface User {
/** Display name from the identity provider. */
name: string;
email?: string;
}
/** Restore the current user. */
export declare function getUser(): User | undefined;`,
  );
  await writeFile(
    path.join(directory, "tsconfig.json"),
    JSON.stringify({ compilerOptions: { strict: true, paths: { "#/*": ["./*"] } } }),
  );
  await writeFile(path.join(directory, "model.ts"), 'export const value = "123";');
  await writeFile(path.join(directory, "main.ts"), text);
  return { directory, data: analyzeProject(directory, ["main.ts", "model.ts"])["main.ts"] };
}

test("resolves dependency declarations, aliases, documentation, narrowing, and shadowed bindings", async () => {
  const { directory, data } = await fixture();
  try {
    assert.equal(data.partial, false);
    const declaration = text.indexOf("user =");
    const narrowed = text.indexOf("user.name");
    assert.match(findHover(data, declaration)!.signature, /User \| undefined/);
    assert.match(findHover(data, narrowed)!.signature, /user: User$/);
    assert.match(
      findHover(data, text.indexOf("getUser();"))!.documentation,
      /Restore the current user/,
    );
    assert.match(findHover(data, narrowed + "user.".length)!.documentation, /Display name/);
    const state = { ...data, valid: true };
    const outer = getMemberCompletions(state, text, narrowed + "user.".length)!;
    assert.deepEqual(
      outer.options.map((item) => item.label),
      ["name", "email"],
    );
    const inner = getMemberCompletions(
      state,
      text,
      text.indexOf("user.isAdmin;") + "user.".length,
    )!;
    assert.deepEqual(
      inner.options.map((item) => item.label),
      ["isAdmin"],
    );
    assert.equal(getMemberCompletions(state, "x.user.", 7), undefined);
    parseIntelligence(data, data.hash);
    assert.ok(
      !JSON.stringify(data).includes(directory),
      "Private build paths must not leak into metadata",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("precomputes local definitions and type declarations through renamed imports and re-exports", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "source-definitions-"));
  const model =
    'export type Person = { displayName: string };\nexport function makePerson(): Person { return { displayName: "Jane" }; }';
  const source =
    'import { makePerson as usePerson } from "#/barrel";\nexport function test() { const user = usePerson(); return user.displayName; }';
  try {
    await writeFile(path.join(directory, "model.ts"), model);
    await writeFile(
      path.join(directory, "barrel.ts"),
      'export { makePerson, type Person } from "./model";',
    );
    await writeFile(path.join(directory, "main.ts"), source);
    await writeFile(
      path.join(directory, "tsconfig.json"),
      JSON.stringify({ compilerOptions: { paths: { "#/*": ["./*"] } } }),
    );
    const data = analyzeProject(directory, ["main.ts", "barrel.ts", "model.ts"])["main.ts"];
    const user = findHover(data, source.indexOf("user.displayName"))!;
    assert.ok(
      user.typeDefinitions?.some(
        (target) => target.file === "model.ts" && target.name === "Person" && target.line === 1,
      ),
    );
    assert.ok(
      user.definitions?.some((target) => target.file === "main.ts" && target.name === "user"),
    );
    const imported = findHover(data, source.lastIndexOf("usePerson()"))!;
    assert.ok(
      imported.definitions?.some(
        (target) => target.file === "model.ts" && target.name === "makePerson",
      ),
    );
    const property = findHover(data, source.indexOf("displayName;"))!;
    assert.ok(
      property.definitions?.some(
        (target) =>
          target.file === "model.ts" && target.column === model.indexOf("displayName") + 1,
      ),
    );
    assert.ok(
      getTypeSignatureParts(user).some(
        (part) => part.text === "Person" && part.target?.file === "model.ts",
      ),
    );
    parseIntelligence(data, data.hash);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("definition URLs preserve source paths, line/column and deduplicate matching declarations", () => {
  const target = { file: "src/routes/$id.tsx", name: "User", line: 12, column: 8 };
  assert.equal(
    getDefinitionHref("tanstack-start", target),
    "/examples/tanstack-start?source=src%2Froutes%2F%24id.tsx#L12C8",
  );
  assert.deepEqual(parseDefinitionHash("#L12C8"), { line: 12, column: 8 });
  assert.deepEqual(parseDefinitionHash("L12"), { line: 12, column: 1 });
  for (const hash of ["L0", "L12C0", "../../file", "L90071992547409999"])
    assert.equal(parseDefinitionHash(hash), undefined);
  assert.equal(
    getDefinitionLinks({
      signature: "User",
      documentation: "",
      definitions: [target],
      typeDefinitions: [target],
    }).length,
    1,
  );
});

function edit(snapshot: SnapshotState, original: string, changes: SourceEdit[]) {
  const set = ChangeSet.of(changes, original.length);
  let next = original;
  for (const change of changes.toReversed())
    next = next.slice(0, change.from) + change.insert + next.slice(change.to);
  return {
    next,
    snapshot: mapSnapshot(
      snapshot,
      changes,
      (position, association) => set.mapPos(position, association),
      next,
    ),
  };
}

test("keeps user. completions after deleting a member and mapping earlier safe insertions", async () => {
  const { directory, data } = await fixture();
  try {
    const name = text.indexOf("user.name") + "user.".length;
    let result = edit({ ...data, valid: true }, text, [{ from: name, to: name + 4, insert: "" }]);
    assert.equal(result.snapshot.valid, true);
    assert.deepEqual(
      getMemberCompletions(result.snapshot, result.next, name)!.options.map((item) => item.label),
      ["name", "email"],
    );
    result = edit(result.snapshot, result.next, [{ from: name, to: name, insert: "em" }]);
    assert.equal(result.snapshot.valid, true);
    assert.equal(getMemberCompletions(result.snapshot, result.next, name + 2)!.from, name);
    assert.equal(
      findHover(result.snapshot, name),
      undefined,
      "Deleted property must not keep its old hover",
    );
    const gap = result.snapshot.zones.find(
      (item) => item.kind === "statement" && item.from > text.indexOf("const user"),
    )!;
    result = edit(result.snapshot, result.next, [{ from: gap.from, to: gap.from, insert: "\n" }]);
    assert.equal(result.snapshot.valid, true);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("permits scratch expressions in original block gaps and pauses hints after structural changes", async () => {
  const { directory, data } = await fixture();
  try {
    const position = text.indexOf("\n    if (user)");
    let result = { next: text, snapshot: { ...data, valid: true } };
    let caret = position;
    for (const character of "\n    user.") {
      result = edit(result.snapshot, result.next, [{ from: caret, to: caret, insert: character }]);
      caret += character.length;
      assert.equal(
        result.snapshot.valid,
        true,
        `Typing ${character} should keep the expression editable`,
      );
    }
    assert.equal(result.snapshot.valid, true);
    assert.deepEqual(
      getMemberCompletions(
        result.snapshot,
        result.next,
        position + "\n    user.".length,
      )!.options.map((item) => item.label),
      ["name", "email"],
    );
    const declaration = result.next.indexOf("getUser()");
    result = edit(result.snapshot, result.next, [
      { from: declaration, to: declaration + 9, insert: "42" },
    ]);
    assert.equal(result.snapshot.valid, false);
    assert.equal(getMemberCompletions(result.snapshot, result.next, position + 10), undefined);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("omits unresolved any symbols and marks incomplete project analysis", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "partial-types-"));
  try {
    const source = 'import { missing } from "does-not-exist"; const user = missing(); user.foo;';
    await writeFile(path.join(directory, "main.ts"), source);
    const data = analyzeProject(directory, ["main.ts"])["main.ts"];
    assert.equal(data.partial, true);
    assert.equal(findHover(data, source.indexOf("user =")), undefined);
    assert.equal(
      data.receivers.filter((range) => source.slice(range.from, range.to) === "user").length,
      0,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("edits to declarations, guards, calls, and assignments cannot keep stale semantic hints", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "edit-zones-"));
  const source = `function demo() {
    const user = { name: "Jane" };
    const name = user.name;
    if (user.name) { user.name; }
    user.name = "Other";
    console.log(user.name);
    return user.name;
}`;
  try {
    await writeFile(path.join(directory, "main.ts"), source);
    const data = analyzeProject(directory, ["main.ts"])["main.ts"];
    const memberZones = data.zones.filter((zone) => zone.kind === "member");
    assert.equal(memberZones.length, 1);
    assert.equal(memberZones[0].from, source.indexOf("{ user.name;") + "{ user.".length);
    const position = source.indexOf("const name = user.") + "const name = user.".length;
    assert.equal(
      edit({ ...data, valid: true }, source, [
        { from: position, to: position + 4, insert: "other" },
      ]).snapshot.valid,
      false,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("normalizes UTF-16 source offsets/line endings and rejects mismatched or corrupt metadata", async () => {
  assert.equal(
    await hashSource("// 🌴\r\nconst user = 'é';\r\n"),
    sourceHash("// 🌴\nconst user = 'é';\n"),
  );
  const invalid = {
    version: 1,
    hash: "a",
    text: "",
    compiler: "6",
    partial: false,
    records: [],
    hovers: [],
    members: [],
    bindings: [],
    receivers: [],
    zones: [],
  } satisfies SourceIntelligence;
  assert.throws(() => parseIntelligence(invalid, "different"), /does not match/);
  assert.throws(
    () => parseIntelligence({ ...invalid, hovers: [{ from: 0, to: 5, info: 9 }] }, "a"),
    /Invalid/,
  );
});
