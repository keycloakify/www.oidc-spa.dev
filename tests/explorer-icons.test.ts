import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { generateManifest, type Manifest } from "material-icon-theme";
import {
  createIconSubset,
  resolveFileIcon,
  svgSymbol,
} from "../scripts/generate-explorer-icons.ts";

test("respects VS Code filename, parent, compound-extension, and language precedence", () => {
  const manifest: Manifest = {
    file: "default",
    fileNames: { "package.json": "package", "special/package.json": "special-package" },
    fileExtensions: {
      json: "json",
      ts: "ts",
      "d.ts": "declaration",
      "component.ts": "component",
      "special/ts": "special-ts",
    },
    languageIds: { javascript: "js-language" },
  };
  for (const [file, expected] of [
    ["src/PACKAGE.JSON", "package"],
    ["a/special/package.json", "special-package"],
    ["src/types.d.ts", "declaration"],
    ["src/app.component.ts", "component"],
    ["special/app.component.ts", "special-ts"],
    ["src/other.json", "json"],
    ["src/start.cjs", "js-language"],
    ["unknown.binary", "default"],
  ])
    assert.equal(resolveFileIcon(manifest, file), expected, file);
});

test("keeps dark defaults while applying partial light-theme and folder overrides", () => {
  const manifest: Manifest = {
    file: "default",
    folder: "folder",
    folderExpanded: "folder-open",
    fileNames: { "package.json": "package" },
    fileExtensions: { ts: "typescript" },
    folderNames: { src: "src-folder" },
    folderNamesExpanded: { src: "src-open" },
    light: {
      fileExtensions: { ts: "typescript-light" },
      folderNamesExpanded: { src: "src-open-light" },
    },
  };
  const subset = createIconSubset([{ files: ["src/index.ts", "package.json"] }], manifest);
  assert.deepEqual(subset.fileIcons["src/index.ts"], ["typescript", "typescript-light"]);
  assert.deepEqual(subset.fileIcons["package.json"], ["package", "package"]);
  assert.deepEqual(subset.folderIcons.src, {
    closed: ["src-folder", "src-folder"],
    open: ["src-open", "src-open-light"],
  });
  assert.ok(subset.names.includes("src-open-light"));
});

test("renders SVG symbols with their viewBox and isolated IDs/references", () => {
  const source =
    '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><defs><linearGradient id="paint"/><path id="shape" d="M0 0"/></defs><use href="#shape" fill="url(#paint)"/></svg>';
  const first = svgSymbol(source, "first");
  const second = svgSymbol(source, "second");
  assert.match(first, /<symbol[^>]*viewBox="0 0 32 32"[^>]*id="first"/);
  assert.match(first, /id="first-paint"/);
  assert.match(first, /href="#first-shape"/);
  assert.match(first, /url\(#first-paint\)/);
  assert.match(second, /id="second-paint"/);
  assert.doesNotMatch(first, /width="32"|height="32"/);
  assert.throws(() => svgSymbol("not SVG", "broken"), /Invalid SVG/);
});

test("uses real Material icons and includes only assets referenced by the example subset", async () => {
  const manifest = generateManifest();
  const subset = createIconSubset(
    [
      {
        files: [
          "src/main.tsx",
          "src/App.vue",
          "src/app.component.ts",
          "package.json",
          ".env",
          ".github/workflows/test.yml",
        ],
      },
    ],
    manifest,
  );
  assert.deepEqual(subset.fileIcons["src/main.tsx"], ["react_ts", "react_ts"]);
  assert.deepEqual(subset.fileIcons["src/app.vue"], ["vue", "vue"]);
  assert.deepEqual(subset.fileIcons["package.json"], ["nodejs", "nodejs"]);
  assert.deepEqual(subset.fileIcons["src/app.component.ts"], [
    "angular-component",
    "angular-component",
  ]);
  assert.ok(subset.names.length < Object.keys(manifest.iconDefinitions!).length / 10);
  const themeDir = fileURLToPath(
    new URL("./", import.meta.resolve("material-icon-theme/package.json")),
  );
  for (const name of subset.names) {
    const definition = manifest.iconDefinitions![name];
    assert.ok(definition, name);
    const source = await readFile(path.resolve(themeDir, "dist", definition.iconPath), "utf8");
    assert.match(svgSymbol(source, name), new RegExp(`id="${name}"`));
  }
});
