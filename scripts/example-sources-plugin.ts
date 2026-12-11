import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

/** Bundle source as inert server data, without compiling the examples or loading their tsconfigs. */
export function exampleSourcesPlugin(): Plugin {
  const moduleId = "virtual:example-sources";
  const resolvedId = `\0${moduleId}`;
  const directory = fileURLToPath(new URL("../public/example-sources/", import.meta.url));
  return {
    name: "example-sources",
    configureServer(server) {
      // addWatchFile() also adds module-graph edges. For CSS source files, TanStack's
      // dev style collector treats those edges as live stylesheet imports.
      // Watch the snapshot independently so its contents remain inert source data.
      server.watcher.add(directory);
      let timer: ReturnType<typeof setTimeout> | undefined;
      const onChange = (_event: string, file: string) => {
        if (!file.startsWith(directory)) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          for (const environment of Object.values(server.environments)) {
            const module = environment.moduleGraph.getModuleById(resolvedId);
            if (module) {
              environment.moduleGraph.invalidateModule(module);
              environment.hot.send({ type: "full-reload" });
            }
          }
          server.environments.client?.hot.send({ type: "full-reload" });
        }, 100);
      };
      server.watcher.on("all", onChange);
      server.httpServer?.once("close", () => {
        clearTimeout(timer);
        server.watcher.off("all", onChange);
      });
    },
    resolveId(id) {
      return id === moduleId ? resolvedId : undefined;
    },
    async load(id) {
      if (id !== resolvedId) return;
      if (this.environment.name === "client")
        throw new Error("Example source contents must stay on the server.");
      const entries = await readdir(directory, { recursive: true, withFileTypes: true });
      const files = entries.filter(
        (entry) =>
          entry.isFile() &&
          !/\.(png|jpe?g|gif|webp|ico|avif|woff2?|ttf|pdf|zip)$/i.test(entry.name),
      );
      const sources = await Promise.all(
        files.map(async (entry) => {
          const absolute = path.join(entry.parentPath, entry.name);
          const bytes = await readFile(absolute);
          const name = path.relative(directory, absolute).split(path.sep).join("/");
          return [name, bytes.includes(0) ? undefined : bytes.toString("utf8")];
        }),
      );
      return `export default ${JSON.stringify(Object.fromEntries(sources))};`;
    },
    generateBundle(_options, bundle) {
      if (this.environment.name !== "client") return;
      const modules = Object.values(bundle).flatMap((output) =>
        output.type === "chunk" ? Object.keys(output.modules) : [],
      );
      const forbidden = modules.filter((id) =>
        /node_modules\/(?:typescript\/|monaco-editor\/|@codemirror\/lang-|@lezer\/javascript\/|material-icon-theme\/|react-markdown|@shikijs\/|shiki\/|micromark(?:\/|-)|remark-parse\/|vscode-textmate\/|vscode-oniguruma\/)/.test(
          id,
        ),
      );
      if (forbidden.length)
        throw new Error(
          `Server rendering dependencies leaked into the browser: ${forbidden.join(", ")}`,
        );
      const chunks = Object.values(bundle).filter((output) => output.type === "chunk");
      const eager = new Set<string>();
      function visit(file: string) {
        if (eager.has(file)) return;
        eager.add(file);
        const chunk = chunks.find((item) => item.fileName === file);
        chunk?.imports.forEach(visit);
      }
      chunks.filter((item) => item.isEntry).forEach((item) => visit(item.fileName));
      if (
        chunks.some(
          (item) =>
            eager.has(item.fileName) &&
            Object.keys(item.modules).some((id) => id.includes("/node_modules/@codemirror/")),
        )
      )
        throw new Error("CodeMirror must remain lazy and load only when editing is requested.");
      const legacyChunks = Object.values(bundle)
        .filter(
          (output) =>
            output.type === "chunk" &&
            Object.keys(output.modules).some((id) => id.includes("/sugar-high/")),
        )
        .map((output) => output.fileName);
      console.log(
        `[examples] Client bundle verified: Markdown and Shiki stay on the server. Landing-page highlighter chunks: ${legacyChunks.join(", ") || "none"}.`,
      );
    },
  };
}
