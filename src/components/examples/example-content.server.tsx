// oxlint-disable-next-line import/no-unassigned-import -- Compile-time server-only boundary.
import "@tanstack/react-start/server-only";
import { getSourceLanguage, getSourceUrl, isImageFile } from "#lib/example-source";
import Markdown, { type Components } from "react-markdown";
import { createHighlighter } from "shiki";
import sources from "virtual:example-sources";
import { sourceIntelligence } from "#lib/source-intelligence.gen";
import { hashSource, normalizeSource } from "#lib/source-intelligence";
import { sourceDarkTheme, sourceLightTheme } from "#lib/source-themes.server";

// Vite bundles these into the server. No source filesystem or network access is needed at runtime.

const highlighter = createHighlighter({
  themes: [sourceLightTheme, sourceDarkTheme],
  langs: [
    "typescript",
    "tsx",
    "javascript",
    "jsx",
    "json",
    "jsonc",
    "html",
    "vue",
    "css",
    "scss",
    "markdown",
    "yaml",
    "xml",
    "shellscript",
    "dotenv",
  ],
});

const markdownComponents: Components = {
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
};

export function ExampleDescription({ markdown }: { markdown: string }) {
  return (
    <div className="example-description">
      <Markdown skipHtml components={markdownComponents}>
        {markdown}
      </Markdown>
    </div>
  );
}

export async function ExampleSource({ id, source }: { id: string; source: string }) {
  if (isImageFile(source)) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center gap-5 p-8">
        <img
          src={getSourceUrl(id, source)}
          alt={`Preview of ${source}`}
          className="max-h-80 max-w-full object-contain"
        />
        <p className="font-mono text-xs text-muted-foreground">{source}</p>
      </div>
    );
  }
  const raw = sources[`${id}/${source}`];
  if (raw === undefined) {
    return (
      <p className="p-6 text-sm text-muted-foreground">
        This file cannot be previewed. Use the download button to open the original.
      </p>
    );
  }
  const code = normalizeSource(raw);
  const hash = await hashSource(code);
  const entry = sourceIntelligence[`${id}/${source}`];
  const intelligence = entry?.hash === hash ? entry : undefined;
  const html = (await highlighter).codeToHtml(code, {
    lang: getSourceLanguage(source),
    themes: { light: sourceLightTheme.name, dark: sourceDarkTheme.name },
    defaultColor: false,
    transformers: intelligence
      ? [
          {
            span(node, _line, _column, _lineElement, token) {
              node.properties["data-source-from"] = token.offset;
            },
          },
        ]
      : [],
  });
  return (
    <div
      className="source-highlight"
      data-lines={code.split("\n").length}
      data-source-hash={intelligence?.hash}
      data-intelligence-url={intelligence?.url}
      // Shiki escapes source text before generating markup; the browser receives rendered tokens only.
      // oxlint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
