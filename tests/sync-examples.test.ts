import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { stripTypeScriptTypes } from "node:module";
import {
  generateModule,
  getFaviconCandidates,
  getIconExtension,
  listFiles,
  parseExampleDescription,
  readExampleMetadata,
} from "../scripts/sync-examples.ts";

test("extracts names and ordering without altering Markdown, URLs, or inner parentheses", () => {
  const descriptionMd = "A [demo](https://example.com/docs) with `ssr: false` (static pages).";
  assert.deepEqual(parseExampleDescription(`TanStack Start: ${descriptionMd} (12)`, "demo"), {
    displayName: "TanStack Start",
    descriptionMd,
    order: 12,
  });
  assert.deepEqual(parseExampleDescription("Vue:No space after the colon. (2)\n", "vue"), {
    displayName: "Vue",
    descriptionMd: "No space after the colon.",
    order: 2,
  });
  assert.deepEqual(
    parseExampleDescription(`TanStack Start: ${descriptionMd} (12) highlight:src/oidc.ts`, "demo"),
    {
      displayName: "TanStack Start",
      descriptionMd,
      order: 12,
      defaultSource: "src/oidc.ts",
    },
  );
});

test("rejects malformed example metadata with the failing example's path", () => {
  for (const description of [
    undefined,
    null,
    123,
    "No separator (1)",
    "Name: Description",
    "Name: (1)",
    " : Text (1)",
    "Name: Text (NaN)",
  ]) {
    assert.throws(() => parseExampleDescription(description, "broken"), /broken\/package\.json/);
  }
});

test("uses the highlighted file, including framework route groups, and falls back without a hint", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "example-highlight-test-"));
  const source = "app/(protected)/todo-list-api/page.tsx";
  try {
    await mkdir(path.join(directory, "app/(protected)/todo-list-api"), { recursive: true });
    await writeFile(path.join(directory, source), "export default function Page() {};");
    await writeFile(path.join(directory, "README.md"), "Read me");
    for (const hint of [` highlight:${source}`, ""]) {
      await writeFile(
        path.join(directory, "package.json"),
        JSON.stringify({ description: `Next.js: A [demo](https://example.com) (4)${hint}` }),
      );
      const metadata = await readExampleMetadata(directory, "next");
      assert.equal(metadata.defaultSource, hint ? source : "README.md");
      assert.equal(metadata.descriptionMd, "A [demo](https://example.com)");
      assert.ok(metadata.files.includes(metadata.defaultSource));
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("rejects highlighted directories, missing files, traversal, and URLs before generation", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "example-highlight-invalid-test-"));
  try {
    await mkdir(path.join(directory, "src"));
    await writeFile(path.join(directory, "README.md"), "Read me");
    for (const source of [
      "src",
      "src/missing.ts",
      "../README.md",
      "/README.md",
      "https://example.com/README.md",
      "src\\file.ts",
    ]) {
      await writeFile(
        path.join(directory, "package.json"),
        JSON.stringify({ description: `Demo: Description (1) highlight:${source}` }),
      );
      await assert.rejects(
        readExampleMetadata(directory, "broken"),
        /broken\/package\.json: highlight:/,
      );
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("lists every nested file, including dotfiles, in stable relative path order", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "example-files-test-"));
  try {
    await mkdir(path.join(directory, "src/nested"), { recursive: true });
    await mkdir(path.join(directory, ".github"));
    for (const filename of [
      "package.json",
      ".gitignore",
      ".github/workflow.yml",
      "src/main.ts",
      "src/nested/icon.png",
    ]) {
      await writeFile(path.join(directory, filename), "test");
    }
    assert.deepEqual(await listFiles(directory), [
      ".github/workflow.yml",
      ".gitignore",
      "package.json",
      "src/main.ts",
      "src/nested/icon.png",
    ]);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("finds real icon links, resolves base URLs and HTML entities, and falls back to /favicon.ico", () => {
  const html = `
    <base href="/assets/">
    <!-- <link rel="icon" href="fake.svg"> -->
    <script>const text = '<link rel="icon" href="fake-script.svg">';</script>
    <link rel="apple-touch-icon" href="apple.png">
    <LINK REL="shortcut ICON" HREF="logo.svg?v=1&amp;size=32">
    <link rel=icon href="logo.svg?v=1&amp;size=32">
    <link rel=icon href="javascript:alert(1)">
  `;
  assert.deepEqual(getFaviconCandidates(html, "https://demo.oidc-spa.dev/account"), [
    "https://demo.oidc-spa.dev/assets/logo.svg?v=1&size=32",
    "https://demo.oidc-spa.dev/assets/apple.png",
    "https://demo.oidc-spa.dev/favicon.ico",
  ]);
  assert.deepEqual(getFaviconCandidates("<html></html>", "https://demo.oidc-spa.dev/"), [
    "https://demo.oidc-spa.dev/favicon.ico",
  ]);
});

test("identifies image bytes and rejects HTML returned by SPA fallback routes", () => {
  assert.equal(getIconExtension(Buffer.from([0, 0, 1, 0, 1, 0])), "ico");
  assert.equal(getIconExtension(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), "png");
  assert.equal(getIconExtension(Buffer.from([255, 216, 255, 224])), "jpg");
  assert.equal(getIconExtension(Buffer.from("GIF89a")), "gif");
  assert.equal(
    getIconExtension(
      Buffer.from(' <?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg"/>'),
    ),
    "svg",
  );
  assert.equal(getIconExtension(Buffer.from("<!DOCTYPE html><html><svg></svg></html>")), undefined);
  assert.equal(getIconExtension(Buffer.alloc(0)), undefined);
});

test("generates an importable module with the requested exports and safely escaped Markdown", async () => {
  const examples = [
    {
      id: "demo",
      displayName: 'Demo "quoted"',
      descriptionMd: "A `code` example: ${value}\n[Link](https://example.com).",
      defaultSource: "src/main.ts",
      iconUrl: "/examples-icons/demo.svg",
      files: [".gitignore", "src/main.ts"],
    },
  ];
  const javascript = stripTypeScriptTypes(generateModule(examples, "test-commit"));
  const generated = await import(
    `data:text/javascript;base64,${Buffer.from(javascript).toString("base64")}`
  );
  assert.equal(generated.githubRepo, "keycloakify/oidc-spa");
  assert.equal(generated.branch, "v11_overhaul");
  assert.equal(generated.examplesPath, "examples/");
  assert.deepEqual(generated.examples, examples);
  assert.equal(
    generated.getExampleGitHubUrl("demo"),
    "https://github.com/keycloakify/oidc-spa/tree/v11_overhaul/examples/demo",
  );
  assert.equal(generated.getExampleDeploymentUrl("demo"), "https://demo.oidc-spa.dev");
});
