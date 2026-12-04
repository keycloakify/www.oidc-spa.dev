import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { syncNpmDownloads } from "../scripts/sync-npm-downloads.ts";

const validResponse = {
  downloads: 123456,
  start: "2026-11-04",
  end: "2026-12-03",
  package: "oidc-spa",
};

async function withSnapshot(run: (outputFile: URL) => Promise<void>) {
  const directory = await mkdtemp(path.join(tmpdir(), "npm-downloads-test-"));
  try {
    await run(pathToFileURL(path.join(directory, "snapshot.ts")));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test("fetches once and emits an importable snapshot, including a valid zero count", async (context) => {
  context.mock.method(console, "log", () => {});
  for (const downloads of [123456, 0]) {
    await withSnapshot(async (outputFile) => {
      let requests = 0;
      await syncNpmDownloads({
        outputFile,
        fetchImpl: async (url, options) => {
          requests++;
          assert.equal(url, "https://api.npmjs.org/downloads/point/last-month/oidc-spa");
          assert.ok(options?.signal instanceof AbortSignal);
          return Response.json({ ...validResponse, downloads });
        },
      });
      assert.equal(requests, 1);
      const { npmDownloadStats } = await import(outputFile.href);
      assert.deepEqual(npmDownloadStats, {
        downloads,
        start: validResponse.start,
        end: validResponse.end,
      });
    });
  }
});

test("keeps the existing snapshot on network, HTTP, timeout, and JSON errors", async (context) => {
  context.mock.method(console, "warn", () => {});
  const failures: (typeof fetch)[] = [
    async () => {
      throw new Error("offline");
    },
    async () => new Response(null, { status: 503 }),
    async () => {
      throw new DOMException("request timed out", "TimeoutError");
    },
    async () => new Response("not JSON"),
  ];
  await withSnapshot(async (outputFile) => {
    const previousSnapshot = "// Existing last-known-good snapshot\n";
    await writeFile(outputFile, previousSnapshot);
    for (const fetchImpl of failures) {
      await syncNpmDownloads({ outputFile, fetchImpl });
      assert.equal(await readFile(outputFile, "utf8"), previousSnapshot);
    }
  });
});

test("rejects malformed or wrong-package statistics without overwriting the fallback", async (context) => {
  context.mock.method(console, "warn", () => {});
  const invalidResponses = [
    null,
    {},
    { ...validResponse, package: "another-package" },
    { ...validResponse, downloads: "123456" },
    { ...validResponse, downloads: -1 },
    { ...validResponse, downloads: 1.5 },
    { ...validResponse, downloads: Number.MAX_SAFE_INTEGER + 1 },
    { ...validResponse, start: "2026-02-30" },
    { ...validResponse, end: "invalid" },
    { ...validResponse, start: "2026-12-04" },
  ];
  await withSnapshot(async (outputFile) => {
    const previousSnapshot = "// Existing last-known-good snapshot\n";
    await writeFile(outputFile, previousSnapshot);
    for (const response of invalidResponses) {
      await syncNpmDownloads({ outputFile, fetchImpl: async () => Response.json(response) });
      assert.equal(await readFile(outputFile, "utf8"), previousSnapshot);
    }
  });
});
