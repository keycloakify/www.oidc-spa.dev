import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { generateManifest, type Manifest } from "material-icon-theme";
import { parseFragment, serializeOuter, type DefaultTreeAdapterMap } from "parse5";
import { getIconResourceKey, getSourceLanguage } from "../src/lib/example-source.ts";

type Examples = readonly { files: readonly string[] }[];
type IconPair = readonly [dark: string, light: string];
type FolderIcons = { closed: IconPair; open: IconPair };

function nameMatch(associations: Record<string, string> | undefined, resource: string) {
  const key = getIconResourceKey(resource);
  return associations?.[key] ?? associations?.[key.split("/").at(-1)!];
}

export function resolveFileIcon(manifest: Manifest, resource: string): string {
  const byName = nameMatch(manifest.fileNames, resource);
  if (byName) return byName;
  const parts = getIconResourceKey(resource).split("/");
  const name = parts.at(-1)!;
  const extensions = name
    .split(".")
    .slice(1)
    .map((_, index, all) => all.slice(index).join("."));
  // Parent-specific associations win, then the longest matching compound extension.
  for (const prefix of parts.length > 1 ? [`${parts[0]}/`, ""] : [""]) {
    for (const extension of extensions) {
      const icon = manifest.fileExtensions?.[`${prefix}${extension}`];
      if (icon) return icon;
    }
  }
  return manifest.languageIds?.[getSourceLanguage(resource)] ?? manifest.file ?? "file";
}

function lightManifest(manifest: Manifest): Manifest {
  const light = manifest.light;
  return {
    ...manifest,
    ...light,
    fileNames: { ...manifest.fileNames, ...light?.fileNames },
    fileExtensions: { ...manifest.fileExtensions, ...light?.fileExtensions },
    languageIds: { ...manifest.languageIds, ...light?.languageIds },
    folderNames: { ...manifest.folderNames, ...light?.folderNames },
    folderNamesExpanded: { ...manifest.folderNamesExpanded, ...light?.folderNamesExpanded },
  };
}

export function createIconSubset(examples: Examples, manifest = generateManifest()) {
  const light = lightManifest(manifest);
  const pair = (resolve: (theme: Manifest) => string): IconPair => [
    resolve(manifest),
    resolve(light),
  ];
  const files = new Set<string>();
  const folders = new Set<string>();
  for (const example of examples) {
    for (const file of example.files) {
      files.add(getIconResourceKey(file));
      const parts = file.split("/");
      for (let index = 1; index < parts.length; index++) {
        folders.add(getIconResourceKey(parts.slice(0, index).join("/")));
      }
    }
  }
  const defaultFile = pair((theme) => theme.file ?? "file");
  const folder = (resource?: string): FolderIcons => ({
    closed: pair(
      (theme) => nameMatch(theme.folderNames, resource ?? "") ?? theme.folder ?? "folder",
    ),
    open: pair(
      (theme) =>
        nameMatch(theme.folderNamesExpanded, resource ?? "") ??
        theme.folderExpanded ??
        theme.folder ??
        "folder",
    ),
  });
  const defaultFolder = folder();
  const rootFolder: FolderIcons = {
    closed: pair((theme) => theme.rootFolder ?? theme.folder ?? "folder"),
    open: pair((theme) => theme.rootFolderExpanded ?? theme.folderExpanded ?? "folder-open"),
  };
  const fileIcons = Object.fromEntries(
    [...files].toSorted().map((file) => [file, pair((theme) => resolveFileIcon(theme, file))]),
  );
  const folderIcons = Object.fromEntries(
    [...folders].toSorted().map((name) => [name, folder(name)]),
  );
  const names = new Set<string>([
    ...defaultFile,
    ...defaultFolder.closed,
    ...defaultFolder.open,
    ...rootFolder.closed,
    ...rootFolder.open,
  ]);
  for (const icons of Object.values(fileIcons)) icons.forEach((name) => names.add(name));
  for (const icons of Object.values(folderIcons))
    [...icons.closed, ...icons.open].forEach((name) => names.add(name));
  return {
    defaultFile,
    defaultFolder,
    rootFolder,
    fileIcons,
    folderIcons,
    names: [...names].toSorted(),
  };
}

/** Preserve each icon's own viewBox and prevent defs/gradient IDs from colliding. */
export function svgSymbol(source: string, id: string) {
  const root = parseFragment(source).childNodes.find(
    (node): node is DefaultTreeAdapterMap["element"] => "tagName" in node && node.tagName === "svg",
  );
  if (!root) throw new Error(`Invalid SVG for icon ${id}`);
  function visit(node: DefaultTreeAdapterMap["node"]) {
    if ("attrs" in node) {
      for (const attribute of node.attrs) {
        if (attribute.name === "id") attribute.value = `${id}-${attribute.value}`;
        else {
          attribute.value = attribute.value.replace(/url\(#([^)]*)\)/g, `url(#${id}-$1)`);
          if (attribute.name === "href" && attribute.value.startsWith("#"))
            attribute.value = `#${id}-${attribute.value.slice(1)}`;
        }
      }
    }
    if ("childNodes" in node) node.childNodes.forEach(visit);
  }
  visit(root);
  root.tagName = "symbol";
  root.attrs = root.attrs.filter(({ name }) => !["width", "height", "xmlns", "id"].includes(name));
  root.attrs.push({ name: "id", value: id });
  return serializeOuter(root);
}

export async function generateExplorerIcons(examples: Examples) {
  const manifest = generateManifest();
  const subset = createIconSubset(examples, manifest);
  const themeDir = fileURLToPath(
    new URL("./", import.meta.resolve("material-icon-theme/package.json")),
  );
  const definitions = manifest.iconDefinitions!;
  const symbols = await Promise.all(
    subset.names.map(async (name) => {
      const definition = definitions[name];
      if (!definition) throw new Error(`Missing Material icon definition: ${name}`);
      const source = await readFile(path.resolve(themeDir, "dist", definition.iconPath), "utf8");
      return svgSymbol(source, name);
    }),
  );
  const sprite = `<svg xmlns="http://www.w3.org/2000/svg"><!-- Material Icon Theme 5.41.0 (MIT); see /material-icon-theme-LICENSE.txt -->${symbols.join("")}</svg>\n`;
  const assetsDir = new URL("../src/assets/", import.meta.url);
  await mkdir(assetsDir, { recursive: true });
  await writeFile(new URL("explorer-icons.gen.svg", assetsDir), sprite);
  const { names: _names, ...mapping } = subset;
  await writeFile(
    new URL("../src/lib/explorer-icons.gen.ts", import.meta.url),
    `// Generated by scripts/generate-explorer-icons.ts. Do not edit.\nexport type ExplorerIcon = readonly [dark: string, light: string];\nexport type ExplorerFolderIcons = { closed: ExplorerIcon; open: ExplorerIcon };\n` +
      `export const defaultFile: ExplorerIcon = ${JSON.stringify(mapping.defaultFile)};\n` +
      `export const defaultFolder: ExplorerFolderIcons = ${JSON.stringify(mapping.defaultFolder)};\n` +
      `export const rootFolder: ExplorerFolderIcons = ${JSON.stringify(mapping.rootFolder)};\n` +
      `export const fileIcons: Record<string, ExplorerIcon> = ${JSON.stringify(mapping.fileIcons)};\n` +
      `export const folderIcons: Record<string, ExplorerFolderIcons> = ${JSON.stringify(mapping.folderIcons)};\n`,
  );
  await writeFile(
    new URL("../public/material-icon-theme-LICENSE.txt", import.meta.url),
    await readFile(path.join(themeDir, "LICENSE")),
  );
  console.log(
    `[explorer] Generated ${subset.names.length} Material icons (${Buffer.byteLength(sprite)} bytes) and trimmed associations.`,
  );
}

if (import.meta.main) {
  const { examples } = await import("../src/lib/examples.gen.ts");
  await generateExplorerIcons(examples);
}
