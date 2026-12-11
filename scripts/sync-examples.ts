import { execFile } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { parse, type DefaultTreeAdapterMap } from "parse5";
import { generateExplorerIcons } from "./generate-explorer-icons.ts";
import { generateSourceIntelligence } from "./generate-source-intelligence.ts";
import { selectSourceFile } from "../src/lib/example-source.ts";

const githubRepo = "keycloakify/oidc-spa";
const branch = "v11_overhaul";
const examplesPath = "examples/";
const projectDir = fileURLToPath(new URL("../", import.meta.url));
const execFileAsync = promisify(execFile);

type Example = {
  id: string;
  displayName: string;
  descriptionMd: string;
  defaultSource: string;
  iconUrl: string;
  files: string[];
};

export function parseExampleDescription(description: unknown, id: string) {
  const match =
    typeof description === "string"
      ? /^([^:\r\n]+):([\s\S]+)\s+\((\d+)\)(?:\s+highlight:([^\s]+))?\s*$/.exec(description)
      : null;

  if (!match || !match[1].trim() || !match[2].trim() || !Number.isSafeInteger(Number(match[3]))) {
    throw new Error(
      `${id}/package.json must have a description formatted as "<displayName>: <descriptionMd> (<ordering>) [highlight:<relative file path>]".`,
    );
  }

  return {
    displayName: match[1].trim(),
    descriptionMd: match[2].trim(),
    order: Number(match[3]),
    ...(match[4] ? { defaultSource: match[4] } : {}),
  };
}

/** Includes dotfiles and uses URL-friendly paths relative to the example root. */
export async function listFiles(directory: string, prefix = ""): Promise<string[]> {
  const files: string[] = [];

  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relativePath = `${prefix}${entry.name}`;
    if (entry.isDirectory()) {
      files.push(...(await listFiles(path.join(directory, entry.name), `${relativePath}/`)));
    } else {
      files.push(relativePath);
    }
  }

  return files.toSorted();
}

/** Validate highlight hints before replacing any existing generated output. */
export async function readExampleMetadata(directory: string, id: string) {
  const packageJson = JSON.parse(await readFile(path.join(directory, "package.json"), "utf8"));
  const { defaultSource: preferredSource, ...metadata } = parseExampleDescription(
    packageJson.description,
    id,
  );
  const files = await listFiles(directory);
  let defaultSource: string;
  try {
    defaultSource = selectSourceFile(files, preferredSource);
  } catch {
    throw new Error(
      `${id}/package.json: highlight:${preferredSource ?? ""} must name a valid file in this example.`,
    );
  }
  return { id, ...metadata, defaultSource, files };
}

/** Resolve declared icons, then try the browser's conventional favicon location. */
export function getFaviconCandidates(html: string, pageUrl: string): string[] {
  const icons: { href: string; priority: number }[] = [];
  let baseUrl = pageUrl;
  let foundBase = false;

  function visit(node: DefaultTreeAdapterMap["node"]) {
    if ("tagName" in node) {
      const attributes = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));

      if (node.tagName === "base" && attributes.href && !foundBase) {
        try {
          baseUrl = new URL(attributes.href, pageUrl).href;
          foundBase = true;
        } catch {
          // Ignore invalid base URLs, just as we ignore invalid icon URLs below.
        }
      }

      if (node.tagName === "link" && attributes.href) {
        const rel = (attributes.rel ?? "").toLowerCase().split(/\s+/);
        if (rel.includes("icon") || rel.includes("apple-touch-icon")) {
          icons.push({ href: attributes.href, priority: rel.includes("icon") ? 0 : 1 });
        }
      }
    }

    if ("childNodes" in node) node.childNodes.forEach(visit);
  }

  visit(parse(html));

  const urls = icons
    .toSorted((a, b) => a.priority - b.priority)
    .flatMap(({ href }) => {
      try {
        const url = new URL(href, baseUrl);
        return ["https:", "http:", "data:"].includes(url.protocol) ? [url.href] : [];
      } catch {
        return [];
      }
    });

  return [...new Set([...urls, new URL("/favicon.ico", pageUrl).href])];
}

/** Check the bytes: SPA hosts often return index.html with HTTP 200 for missing icons. */
export function getIconExtension(bytes: Uint8Array): string | undefined {
  const buffer = Buffer.from(bytes);
  if (buffer.subarray(0, 4).equals(Buffer.from([0, 0, 1, 0]))) return "ico";
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "png";
  if (buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) return "jpg";
  if (/^GIF8[79]a$/.test(buffer.toString("ascii", 0, 6))) return "gif";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") {
    return "webp";
  }
  if (
    buffer.toString("ascii", 4, 8) === "ftyp" &&
    /^(avif|avis)$/.test(buffer.toString("ascii", 8, 12))
  ) {
    return "avif";
  }
  if (
    /^(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(
      buffer.toString("utf8").trimStart(),
    )
  ) {
    return "svg";
  }
  return undefined;
}

async function fetchResource(url: string): Promise<Response> {
  // Retry transient deployment/network failures once. Never send GitHub credentials to deployments.
  for (let attempt = 0; ; attempt++) {
    let response: Response;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    } catch (error) {
      if (attempt > 0) throw error;
      continue;
    }

    if (response.ok) return response;
    await response.body?.cancel();
    if (attempt === 0 && (response.status === 429 || response.status >= 500)) continue;
    throw new Error(`HTTP ${response.status}`);
  }
}

async function downloadFavicon(id: string, iconsDir: string): Promise<string | undefined> {
  const deploymentUrl = `https://${id}.oidc-spa.dev`;
  let candidates = [new URL("/favicon.ico", deploymentUrl).href];

  try {
    const response = await fetchResource(deploymentUrl);
    candidates = getFaviconCandidates(await response.text(), response.url);
  } catch (error) {
    console.warn(`[examples] ${id}: could not read the deployment page (${String(error)}).`);
  }

  for (const url of candidates) {
    try {
      const response = await fetchResource(url);
      const bytes = new Uint8Array(await response.arrayBuffer());
      const extension = getIconExtension(bytes);
      if (!extension) continue;

      const filename = `${id}.${extension}`;
      await writeFile(path.join(iconsDir, filename), bytes);
      return `/examples-icons/${filename}`;
    } catch {
      // Another declared icon or /favicon.ico may still be available.
    }
  }

  return undefined;
}

export function generateModule(examples: Example[], commit: string): string {
  return `// Generated by scripts/sync-examples.ts. Do not edit.
// Source: https://github.com/${githubRepo}/tree/${commit}/${examplesPath}

export const githubRepo = ${JSON.stringify(githubRepo)};
export const branch = ${JSON.stringify(branch)};
export const examplesPath = ${JSON.stringify(examplesPath)};

export type Example = {
  /** The example directory name. */
  id: string;
  /** Display name extracted from package.json. */
  displayName: string;
  /** Markdown description, without the ordering and highlight metadata. */
  descriptionMd: string;
  /** Initial file from the package.json highlight hint, or the standard fallback. */
  defaultSource: string;
  /** Local favicon URL; uses the site's favicon if the deployment has none. */
  iconUrl: string;
  /** Every file path relative to the example root, including dotfiles. */
  files: string[];
};

export const getExampleGitHubUrl = (id: string) =>
  \`https://github.com/\${githubRepo}/tree/\${branch}/\${examplesPath}\${id}\`;

export const getExampleDeploymentUrl = (id: string) => \`https://\${id}.oidc-spa.dev\`;

/** Examples sorted by the ordering suffix in their package.json descriptions. */
export const examples: Example[] = ${JSON.stringify(examples, null, 2)};
`;
}

export async function syncExamples() {
  const temporaryDir = await mkdtemp(path.join(tmpdir(), "oidc-spa-examples-"));

  try {
    const checkoutDir = path.join(temporaryDir, "repo");
    const sourceDir = path.join(checkoutDir, examplesPath);
    const iconsDir = path.join(temporaryDir, "icons");
    const env: NodeJS.ProcessEnv = { ...process.env, GIT_TERMINAL_PROMPT: "0" };

    // Keep credentials out of the clone URL, command arguments, and copied files.
    if (process.env.GITHUB_TOKEN) {
      const index = Number(env.GIT_CONFIG_COUNT ?? 0);
      env.GIT_CONFIG_COUNT = String(index + 1);
      env[`GIT_CONFIG_KEY_${index}`] = "http.https://github.com/.extraheader";
      env[`GIT_CONFIG_VALUE_${index}`] =
        `Authorization: Basic ${Buffer.from(`x-access-token:${process.env.GITHUB_TOKEN}`).toString("base64")}`;
    }

    const git = (...args: string[]) =>
      execFileAsync("git", args, { env, timeout: 120_000, maxBuffer: 8 * 1024 * 1024 });

    console.log(`[examples] Fetching ${githubRepo}@${branch}:${examplesPath}…`);
    await git(
      "clone",
      "--quiet",
      "--depth",
      "1",
      "--filter=blob:none",
      "--single-branch",
      "--branch",
      branch,
      "--no-checkout",
      `https://github.com/${githubRepo}.git`,
      checkoutDir,
    );
    await git("-C", checkoutDir, "sparse-checkout", "set", "--no-cone", `/${examplesPath}`);
    await git("-C", checkoutDir, "checkout", "--quiet");
    const { stdout } = await git("-C", checkoutDir, "rev-parse", "HEAD");
    const commit = stdout.trim();

    const entries = await readdir(sourceDir, { withFileTypes: true });
    const metadata = await Promise.all(
      entries
        .filter((entry) => entry.isDirectory())
        .map(({ name: id }) => readExampleMetadata(path.join(sourceDir, id), id)),
    );

    if (metadata.length === 0)
      throw new Error("The upstream examples directory contains no examples.");
    const sortedMetadata = metadata.toSorted(
      (a, b) => a.order - b.order || a.id.localeCompare(b.id),
    );
    await mkdir(iconsDir);

    const examples: Example[] = await Promise.all(
      sortedMetadata.map(async ({ id, displayName, descriptionMd, defaultSource, files }) => {
        let iconUrl = await downloadFavicon(id, iconsDir);
        if (!iconUrl) {
          const filename = `${id}.ico`;
          await cp(path.join(projectDir, "public/favicon.ico"), path.join(iconsDir, filename));
          iconUrl = `/examples-icons/${filename}`;
          console.warn(`[examples] ${id}: no deployed favicon found; using the site's favicon.`);
        }
        return { id, displayName, descriptionMd, defaultSource, iconUrl, files };
      }),
    );

    // Only replace existing generated output after the full snapshot has been prepared.
    const publicDir = path.join(projectDir, "public");
    const examplesDir = path.join(publicDir, "example-sources");
    const destinationIconsDir = path.join(publicDir, "examples-icons");
    const modulePath = path.join(projectDir, "src/lib/examples.gen.ts");
    await mkdir(publicDir, { recursive: true });
    await rm(examplesDir, { recursive: true, force: true });
    await cp(sourceDir, examplesDir, { recursive: true });
    // The old generated location shadows the site's /examples/<id> pages with source index.html files.
    await rm(path.join(publicDir, "examples"), { recursive: true, force: true });
    await rm(destinationIconsDir, { recursive: true, force: true });
    await cp(iconsDir, destinationIconsDir, { recursive: true });
    await writeFile(modulePath, generateModule(examples, commit));
    await generateExplorerIcons(examples);
    await generateSourceIntelligence(examples);
    console.log(`[examples] Generated ${examples.length} examples from ${commit.slice(0, 12)}.`);
  } finally {
    await rm(temporaryDir, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  try {
    await syncExamples();
  } catch (error) {
    console.error(
      `[examples] Sync failed: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exitCode = 1;
  }
}
