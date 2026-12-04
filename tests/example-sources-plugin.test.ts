import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createServer } from "vite";
import { exampleSourcesPlugin } from "../scripts/example-sources-plugin.ts";

test("example CSS is readable source data without becoming a development stylesheet dependency", async () => {
  const cacheDir = await mkdtemp(path.join(tmpdir(), "example-sources-vite-test-"));
  const server = await createServer({
    configFile: false,
    cacheDir,
    optimizeDeps: { noDiscovery: true },
    plugins: [exampleSourcesPlugin()],
    server: { middlewareMode: true },
    logLevel: "error",
  });
  try {
    const { default: sources } = await server.ssrLoadModule("virtual:example-sources");
    const cssSources = Object.entries(sources).filter(([filename]) => filename.endsWith(".css"));
    assert.ok(cssSources.length > 0, "CSS files must remain available in the source viewer");
    assert.ok(cssSources.every(([, contents]) => typeof contents === "string"));

    const module = server.environments.ssr.moduleGraph.getModuleById("\0virtual:example-sources");
    assert.ok(module);
    assert.deepEqual(
      [...module.importedModules]
        .filter((dependency) => dependency.file?.endsWith(".css"))
        .map((dependency) => dependency.file),
      [],
      "Source styles must not enter the graph used to collect live page stylesheets",
    );
  } finally {
    await server.close();
    await rm(cacheDir, { recursive: true, force: true });
  }
});
