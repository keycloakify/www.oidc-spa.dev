import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { readFile, writeFile, readdir, mkdir, cp, rm, rename } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import ts from "typescript";
import {
  normalizeSource,
  type SourceIntelligence,
  type TypeInfo,
  type MemberInfo,
  type DefinitionTarget,
} from "../src/lib/source-intelligence.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const execFileAsync = promisify(execFile);
const schema = "source-intelligence-v1";
export const sourceHash = (text: string) =>
  createHash("sha256").update(normalizeSource(text)).digest("hex");
const supported = (file: string) =>
  /\.[cm]?[jt]sx?$/.test(file) && !/(?:\.d\.ts|\.gen\.[jt]s)$/.test(file);
const display = (parts: ts.SymbolDisplayPart[] | undefined) => ts.displayPartsToString(parts);

/** Analyze inert project files. No example modules or framework configuration are executed. */
export function analyzeProject(directory: string, files: string[]) {
  const configPath = ts.findConfigFile(directory, ts.sys.fileExists);
  const config = configPath ? ts.readConfigFile(configPath, ts.sys.readFile).config : {};
  const parsed = ts.parseJsonConfigFileContent(config ?? {}, ts.sys, directory);
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    allowJs: true,
    skipLibCheck: true,
    ...parsed.options,
    noEmit: true,
  };
  const filenames = files
    .filter((file) => /\.[cm]?[jt]sx?$/.test(file))
    .map((file) => path.join(directory, file));
  const host: ts.LanguageServiceHost = {
    getScriptFileNames: () => filenames,
    getScriptVersion: () => "1",
    getScriptSnapshot: (file) => {
      const source = ts.sys.readFile(file);
      return source === undefined
        ? undefined
        : ts.ScriptSnapshot.fromString(normalizeSource(source));
    },
    getCurrentDirectory: () => directory,
    getCompilationSettings: () => options,
    getDefaultLibFileName: ts.getDefaultLibFilePath,
    fileExists: ts.sys.fileExists,
    readFile: ts.sys.readFile,
    readDirectory: ts.sys.readDirectory,
    directoryExists: ts.sys.directoryExists,
    getDirectories: ts.sys.getDirectories,
    realpath: ts.sys.realpath,
  };
  const service = ts.createLanguageService(host);
  const program = service.getProgram()!;
  const checker = program.getTypeChecker();
  const visibleFiles = new Set(files);
  function symbolDefinitions(symbol: ts.Symbol | undefined): ts.DefinitionInfo[] | undefined {
    return symbol?.declarations?.map((declaration) => {
      const name =
        "name" in declaration ? (declaration.name as ts.DeclarationName | undefined) : undefined;
      const location = name ?? declaration;
      return {
        fileName: declaration.getSourceFile().fileName,
        name: symbol.name,
        textSpan: { start: location.getStart(), length: location.getWidth() },
        kind: ts.ScriptElementKind.unknown,
        containerKind: ts.ScriptElementKind.unknown,
        containerName: "",
      };
    });
  }
  function definitionTargets(definitions: readonly ts.DefinitionInfo[] | undefined) {
    const seen = new Set<string>();
    const targets: DefinitionTarget[] = [];
    for (const definition of definitions ?? []) {
      const relative = path.relative(directory, definition.fileName).split(path.sep).join("/");
      if (!visibleFiles.has(relative)) continue;
      const targetFile = program.getSourceFile(definition.fileName);
      if (!targetFile) continue;
      const position = targetFile.getLineAndCharacterOfPosition(definition.textSpan.start);
      const key = `${relative}:${position.line}:${position.character}`;
      if (seen.has(key)) continue;
      seen.add(key);
      targets.push({
        file: relative,
        name: definition.name,
        line: position.line + 1,
        column: position.character + 1,
      });
    }
    return targets.length ? targets : undefined;
  }
  const results: Record<string, SourceIntelligence> = {};
  const clean = (text: string) =>
    text
      .replace(/import\("[^"\n]*\/node_modules\/([^"\n]+)"\)/g, 'import("$1")')
      .replaceAll(`${directory}/`, "");
  const format =
    ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

  for (const relative of files.filter(supported)) {
    const file = program.getSourceFile(path.join(directory, relative));
    if (!file) continue;
    const records: TypeInfo[] = [];
    const recordIndexes = new Map<string, number>();
    const members: MemberInfo[][] = [];
    const memberIndexes = new Map<string, number>();
    const data: SourceIntelligence = {
      version: 1,
      hash: sourceHash(file.text),
      text: file.text,
      compiler: ts.version,
      partial:
        parsed.errors.length > 0 ||
        program
          .getSemanticDiagnostics(file)
          .some((item) => item.category === ts.DiagnosticCategory.Error),
      records,
      hovers: [],
      members,
      receivers: [],
      bindings: [],
      zones: [],
    };
    function record(info: TypeInfo) {
      info = {
        ...info,
        signature: clean(info.signature),
        documentation: clean(info.documentation),
      };
      info = {
        ...info,
        signature: info.signature.slice(0, 4000),
        documentation: info.documentation.slice(0, 4000),
      };
      const key = JSON.stringify(info);
      let index = recordIndexes.get(key);
      if (index === undefined) {
        index = records.length;
        records.push(info);
        recordIndexes.set(key, index);
      }
      return index;
    }
    function memberSet(node: ts.Node) {
      const type = checker.getNonNullableType(checker.getTypeAtLocation(node));
      if (
        type.flags &
        (ts.TypeFlags.Any |
          ts.TypeFlags.Unknown |
          ts.TypeFlags.Never |
          ts.TypeFlags.StringLike |
          ts.TypeFlags.NumberLike |
          ts.TypeFlags.BooleanLike)
      )
        return -1;
      const properties = checker.getPropertiesOfType(type);
      if (!properties.length || properties.length > 150) return -1;
      const entries: MemberInfo[] = properties
        .filter((symbol) => /^[$A-Z_a-z][$\w]*$/.test(symbol.name))
        .map((symbol) => {
          const propertyType = checker.getTypeOfSymbolAtLocation(symbol, node);
          const kind = propertyType.getCallSignatures().length ? "method" : "property";
          return {
            label: symbol.name,
            kind,
            info: record({
              signature: `${symbol.name}${symbol.flags & ts.SymbolFlags.Optional ? "?" : ""}: ${checker.typeToString(propertyType, node, format)}`,
              documentation: display(symbol.getDocumentationComment(checker)),
            }),
          };
        });
      const key = JSON.stringify(entries);
      let index = memberIndexes.get(key);
      if (index === undefined) {
        index = members.length;
        members.push(entries);
        memberIndexes.set(key, index);
      }
      return index;
    }
    function scopeOf(node: ts.Node) {
      let parameter = ts.isParameter(node);
      for (let parent = node.parent; parent; parent = parent.parent) {
        if (ts.isParameter(parent)) parameter = true;
        if (parameter && ts.isFunctionLike(parent)) return parent;
        if (ts.isCatchClause(parent)) return parent.block;
        if (
          ts.isBlock(parent) ||
          ts.isSourceFile(parent) ||
          ts.isForStatement(parent) ||
          ts.isArrowFunction(parent)
        )
          return parent;
      }
      return file!;
    }
    // oxlint-disable-next-line unicorn/consistent-function-scoping -- Kept beside the AST visitor's edit-zone policy.
    function safeMember(node: ts.Node) {
      let current = node;
      for (let parent = node.parent; parent; current = parent, parent = parent.parent) {
        if (
          ts.isVariableDeclaration(parent) ||
          ts.isCallExpression(parent) ||
          ts.isReturnStatement(parent)
        )
          return false;
        if (ts.isJsxExpression(parent) || ts.isExpressionStatement(parent)) return true;
        if (
          (ts.isIfStatement(parent) || ts.isWhileStatement(parent)) &&
          parent.expression === current
        )
          return false;
        if (ts.isConditionalExpression(parent) && parent.condition === current) return false;
        if (
          ts.isBinaryExpression(parent) &&
          parent.operatorToken.kind === ts.SyntaxKind.EqualsToken
        )
          return false;
        if (
          ts.isBinaryExpression(parent) &&
          [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken].includes(
            parent.operatorToken.kind,
          ) &&
          parent.left === current
        )
          return false;
      }
      return false;
    }
    function visit(node: ts.Node) {
      if (ts.isIdentifier(node)) {
        const type = checker.getTypeAtLocation(node);
        if (!(type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown))) {
          const info = service.getQuickInfoAtPosition(file!.fileName, node.getStart(file));
          const symbol = checker.getSymbolAtLocation(node);
          const typeSymbol = checker.getNonNullableType(type).aliasSymbol;
          if (info)
            data.hovers.push({
              from: node.getStart(file),
              to: node.end,
              info: record({
                signature: display(info.displayParts),
                documentation: display(info.documentation),
                definitions:
                  definitionTargets(
                    service.getDefinitionAtPosition(file!.fileName, node.getStart(file)),
                  ) ??
                  (!(symbol?.flags && symbol.flags & ts.SymbolFlags.Alias)
                    ? definitionTargets(symbolDefinitions(symbol))
                    : undefined),
                typeDefinitions:
                  definitionTargets(symbolDefinitions(typeSymbol)) ??
                  definitionTargets(
                    service.getTypeDefinitionAtPosition(file!.fileName, node.getStart(file)),
                  ),
              }),
            });
        }
        const set = memberSet(node);
        if (set >= 0)
          data.receivers.push({ from: node.getStart(file), to: node.end, members: set });
        const parent = node.parent;
        if (
          (ts.isVariableDeclaration(parent) ||
            ts.isParameter(parent) ||
            ts.isBindingElement(parent)) &&
          parent.name === node
        ) {
          const scope = scopeOf(parent);
          data.bindings.push({
            name: node.text,
            from: node.getStart(file),
            to: node.end,
            scopeFrom: scope.getStart(file),
            scopeTo: scope.end,
            members: set,
          });
        }
      }
      if (
        ts.isPropertyAccessExpression(node) &&
        ts.isIdentifier(node.expression) &&
        safeMember(node)
      ) {
        data.zones.push({ from: node.name.getStart(file), to: node.name.end, kind: "member" });
      }
      if (ts.isBlock(node)) {
        let previous = node.getStart(file) + 1;
        for (const statement of node.statements) {
          const start = statement.getStart(file);
          if (/^\s*$/.test(file!.text.slice(previous, start)))
            data.zones.push({ from: previous, to: start, kind: "statement" });
          previous = statement.end;
        }
        if (/^\s*$/.test(file!.text.slice(previous, node.end - 1)))
          data.zones.push({ from: previous, to: node.end - 1, kind: "statement" });
      }
      ts.forEachChild(node, visit);
    }
    visit(file);
    data.hovers.sort((a, b) => a.from - b.from);
    results[relative] = data;
  }
  service.dispose();
  return results;
}

/** Private dependency cache; install scripts/configuration from examples are never executed. */
async function prepareProject(id: string, files: string[]) {
  const source = path.join(root, "public/example-sources", id);
  const directory = path.join(root, ".cache/source-intelligence", id);
  await mkdir(directory, { recursive: true });
  const original = JSON.parse(await readFile(path.join(source, "package.json"), "utf8"));
  const manifest = {
    name: `source-types-${id}`,
    private: true,
    type: "module",
    dependencies: original.dependencies,
    devDependencies: Object.fromEntries(
      Object.entries(original.devDependencies ?? {}).filter(
        ([name]) => name.startsWith("@types/") || name === "vite" || name === "@vue/tsconfig",
      ),
    ),
    imports: original.imports,
  };
  const packageText = JSON.stringify(manifest, null, 2);
  let previous: string | undefined;
  try {
    previous = await readFile(path.join(directory, "package.json"), "utf8");
  } catch {
    /* First install. */
  }
  if (previous !== packageText || !ts.sys.directoryExists(path.join(directory, "node_modules"))) {
    await writeFile(path.join(directory, "package.json"), packageText);
    console.log(`[types] Installing isolated dependencies for ${id}…`);
    await execFileAsync(
      "pnpm",
      ["install", "--ignore-scripts", "--ignore-workspace", "--no-frozen-lockfile"],
      { cwd: directory, timeout: 240_000, maxBuffer: 8 * 1024 * 1024 },
    );
  }
  // Remove deleted source files too, without discarding the dependency cache/lockfile.
  let copied: string[] = [];
  try {
    copied = JSON.parse(await readFile(path.join(directory, ".source-files.json"), "utf8"));
  } catch {
    /* First snapshot. */
  }
  for (const file of copied)
    if (!files.includes(file)) await rm(path.join(directory, file), { force: true });
  for (const file of files) {
    if (file === "package.json" || /(?:^|\/)pnpm-(?:lock|workspace)\.yaml$/.test(file)) continue;
    await mkdir(path.dirname(path.join(directory, file)), { recursive: true });
    await cp(path.join(source, file), path.join(directory, file));
  }
  await writeFile(path.join(directory, ".source-files.json"), JSON.stringify(files));
  return directory;
}

export async function generateSourceIntelligence(
  examples: readonly { id: string; files: string[] }[],
) {
  const output = path.join(root, "public/example-intelligence");
  await mkdir(output, { recursive: true });
  const index: Record<string, { hash: string; url: string }> = {};
  const analyzer = sourceHash(await readFile(fileURLToPath(import.meta.url), "utf8"));
  for (const example of examples) {
    const directory = await prepareProject(example.id, example.files);
    const lock = await readFile(path.join(directory, "pnpm-lock.yaml"), "utf8");
    const fingerprint = sourceHash(
      schema +
        analyzer +
        ts.version +
        lock +
        (
          await Promise.all(
            example.files
              .filter((file) => /\.[cm]?[jt]sx?$|\.json$/.test(file))
              .map((file) =>
                readFile(path.join(root, "public/example-sources", example.id, file), "utf8"),
              ),
          )
        ).join("\0"),
    );
    const cachePath = path.join(directory, ".artifacts.json");
    let cached: { fingerprint: string; entries: typeof index } | undefined;
    try {
      cached = JSON.parse(await readFile(cachePath, "utf8"));
    } catch {
      /* First analysis. */
    }
    if (
      cached?.fingerprint === fingerprint &&
      Object.values(cached.entries).every((item) =>
        ts.sys.fileExists(path.join(root, "public", item.url)),
      )
    ) {
      Object.assign(index, cached.entries);
      console.log(`[types] ${example.id}: reusing cached analysis.`);
      continue;
    }
    const analysis = analyzeProject(directory, example.files);
    const entries: typeof index = {};
    const files = Object.entries(analysis);
    for (const [file, data] of files) {
      const json = JSON.stringify(data);
      const filename = `${sourceHash(json)}.json`;
      await writeFile(path.join(output, filename), json);
      entries[`${example.id}/${file}`] = {
        hash: data.hash,
        url: `/example-intelligence/${filename}`,
      };
    }
    Object.assign(index, entries);
    await writeFile(cachePath, JSON.stringify({ fingerprint, entries }));
    console.log(
      `[types] ${example.id}: ${files.length} files, ${files.reduce((sum, [, data]) => sum + data.hovers.length, 0)} hover ranges (${files.filter(([, data]) => data.partial).length} with incomplete project types).`,
    );
  }
  const indexPath = path.join(root, "src/lib/source-intelligence.gen.ts");
  await writeFile(
    `${indexPath}.tmp`,
    `// Generated by scripts/generate-source-intelligence.ts. Server-only index.\nexport const sourceIntelligence: Record<string, { hash: string; url: string }> = ${JSON.stringify(index)};\n`,
  );
  await rename(`${indexPath}.tmp`, indexPath);
  const referenced = new Set(Object.values(index).map((entry) => path.basename(entry.url)));
  for (const file of await readdir(output)) {
    if (file.endsWith(".json") && !referenced.has(file)) await rm(path.join(output, file));
  }
  return index;
}

if (import.meta.main) {
  const { examples } = await import("../src/lib/examples.gen.ts");
  const ids = process.argv.slice(2);
  await generateSourceIntelligence(
    ids.length ? examples.filter((item) => ids.includes(item.id)) : examples,
  );
}
