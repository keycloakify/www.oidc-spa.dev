export type FileNode = { name: string; path: string; children?: FileNode[] };

/** Material Icon Theme associations use the name and, optionally, its immediate parent. */
export function getIconResourceKey(resource: string) {
  return resource.toLowerCase().split("/").slice(-2).join("/");
}

/** Only paths from the generated manifest can be selected. Never resolve arbitrary input on disk. */
export function selectSourceFile(files: readonly string[], requested?: string): string {
  const source =
    requested ??
    ["README.md", "src/oidc.ts", "package.json"].find((file) => files.includes(file)) ??
    files[0];
  if (
    !source ||
    !files.includes(source) ||
    source.includes("\\") ||
    Array.from(source).some((character) => character.charCodeAt(0) < 32) ||
    source.split("/").some((part) => part === "" || part === "." || part === "..")
  ) {
    throw new Error("This file is not part of the example.");
  }
  return source;
}

export function buildFileTree(files: readonly string[]): FileNode[] {
  const root: FileNode[] = [];
  for (const file of files) {
    const parts = file.split("/");
    let children = root;
    for (let index = 0; index < parts.length; index++) {
      const name = parts[index];
      const isDirectory = index < parts.length - 1;
      let node = children.find((entry) => entry.name === name);
      if (!node) {
        node = {
          name,
          path: parts.slice(0, index + 1).join("/"),
          ...(isDirectory ? { children: [] } : {}),
        };
        children.push(node);
      }
      if (node.children) children = node.children;
    }
  }
  function sort(nodes: FileNode[]): FileNode[] {
    const sorted = [...nodes];
    // oxlint-disable-next-line unicorn/no-array-sort -- Preserve the ES2022 client target.
    sorted.sort(
      (a, b) =>
        Number(Boolean(b.children)) - Number(Boolean(a.children)) || a.name.localeCompare(b.name),
    );
    return sorted.map((node) => ({
      ...node,
      ...(node.children ? { children: sort(node.children) } : {}),
    }));
  }
  return sort(root);
}

export function getSourceUrl(id: string, file: string) {
  return `/example-sources/${encodeURIComponent(id)}/${file.split("/").map(encodeURIComponent).join("/")}`;
}

export function isImageFile(file: string) {
  return /\.(png|jpe?g|gif|webp|ico|avif)$/i.test(file);
}

export function getSourceLanguage(file: string): string {
  if (/\.env(?:\.|$)/.test(file)) return "dotenv";
  const extension = file.split(".").at(-1)?.toLowerCase();
  const languages: Record<string, string> = {
    ts: "typescript",
    tsx: "tsx",
    js: "javascript",
    jsx: "jsx",
    mjs: "javascript",
    cjs: "javascript",
    json: "json",
    jsonc: "jsonc",
    webmanifest: "json",
    html: "html",
    vue: "vue",
    css: "css",
    scss: "scss",
    md: "markdown",
    yml: "yaml",
    yaml: "yaml",
    svg: "xml",
    xml: "xml",
    sh: "shellscript",
    prettierrc: "json",
  };
  return languages[extension ?? ""] ?? "text";
}
