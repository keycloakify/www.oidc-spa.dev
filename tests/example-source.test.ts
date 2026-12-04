import assert from "node:assert/strict";
import test from "node:test";
import {
  buildFileTree,
  getSourceLanguage,
  getSourceUrl,
  isImageFile,
  selectSourceFile,
} from "../src/lib/example-source.ts";

test("uses the manifest to select a default or a valid nested source", () => {
  const files = ["package.json", "src/oidc.ts", "README.md", ".env"];
  assert.equal(selectSourceFile(files), "README.md");
  assert.equal(selectSourceFile(files, "src/oidc.ts"), "src/oidc.ts");
  assert.equal(selectSourceFile(files, ".env"), ".env");
  assert.equal(selectSourceFile(["package.json"]), "package.json");
});

test("rejects traversal, control characters, empty paths, and files absent from the manifest", () => {
  for (const source of [
    "../.env",
    "/etc/passwd",
    "src/../secret",
    "src\\oidc.ts",
    "",
    "src//file.ts",
    "file\0.ts",
    "missing.ts",
  ]) {
    assert.throws(() => selectSourceFile(["README.md", "src/oidc.ts"], source));
  }
  assert.throws(() => selectSourceFile([]));
  assert.throws(() => selectSourceFile(["../outside"], "../outside"));
});

test("builds a stable folder-first tree, preserves dotfiles, and keeps complete file paths", () => {
  const files = [
    "src/routes/index.tsx",
    "README.md",
    ".env",
    "src/oidc.ts",
    "src/routes/account.tsx",
  ];
  const tree = buildFileTree(files);
  assert.deepEqual(
    tree.map((node) => node.name),
    ["src", ".env", "README.md"],
  );
  assert.deepEqual(
    tree[0].children?.map((node) => node.name),
    ["routes", "oidc.ts"],
  );
  assert.equal(tree[0].children?.[0].children?.[0].path, "src/routes/account.tsx");
  assert.deepEqual(files, [
    "src/routes/index.tsx",
    "README.md",
    ".env",
    "src/oidc.ts",
    "src/routes/account.tsx",
  ]);
});

test("encodes raw asset URLs and selects languages without loading a client syntax parser", () => {
  assert.equal(getSourceUrl("demo", "src/a b#c.ts"), "/example-sources/demo/src/a%20b%23c.ts");
  assert.equal(getSourceLanguage("src/oidc.ts"), "typescript");
  assert.equal(getSourceLanguage(".env.local"), "dotenv");
  assert.equal(getSourceLanguage("app.vue"), "vue");
  assert.equal(getSourceLanguage("README.md"), "markdown");
  assert.equal(getSourceLanguage(".gitignore"), "text");
  assert.equal(isImageFile("public/favicon.ico"), true);
  assert.equal(isImageFile("src/oidc.ts"), false);
});
