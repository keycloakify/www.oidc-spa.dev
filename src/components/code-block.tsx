import { CopyButton } from "#components/copy-button";
import { cn } from "#lib/utils";
import { highlight } from "sugar-high";

/** Outer frame shared by every code surface (after Vercel's Geist code block). */
export const codeFrameClassName =
  "overflow-hidden rounded-card border border-code-border bg-code text-code-foreground";

/** Bar above the code that holds the file name, tabs and copy button. */
export const codeHeaderClassName = "border-b border-code-border bg-code-header";

/** File name or label in a code header. */
export const codeLabelClassName = "truncate text-sm text-code-label";

/**
 * Syntax highlighted code, rendered at build time by the prerender.
 * `isLineDimmed` fades the lines that are not the point of the example.
 */
export function CodeBlock(props: {
  code: string;
  fileName?: string;
  isLineDimmed?: (lineIndex: number) => boolean;
  /** Tints lines starting with "-" or "+" like a diff. */
  isDiff?: boolean;
  className?: string;
}) {
  const { code, fileName, isLineDimmed, isDiff = false, className } = props;

  return (
    <div className={cn(codeFrameClassName, className)}>
      <div
        className={cn(
          codeHeaderClassName,
          "flex h-10 items-center justify-between gap-3 ps-4 pe-1.5",
        )}
      >
        <span className={codeLabelClassName}>{fileName ?? ""}</span>
        <CopyButton text={isDiff ? getDiffResult(code) : code} />
      </div>
      <CodeLines code={code} isLineDimmed={isLineDimmed} isDiff={isDiff} />
    </div>
  );
}

/** The highlighted lines alone, for cards that bring their own header. */
export function CodeLines(props: {
  code: string;
  isLineDimmed?: (lineIndex: number) => boolean;
  isDiff?: boolean;
  /** Line numbers in the gutter, on by default except in diffs (the gutter holds the markers). */
  hasLineNumbers?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { code, isLineDimmed, isDiff = false, hasLineNumbers = !isDiff, className, style } = props;

  const sourceLines = code.split("\n");
  const diffKinds = sourceLines.map((line) =>
    !isDiff
      ? undefined
      : line.startsWith("-")
        ? "removed"
        : line.startsWith("+")
          ? "added"
          : undefined,
  );
  // The "+" and "-" markers are drawn in the gutter, not highlighted with the code.
  const htmlLines = highlight(
    isDiff
      ? sourceLines
          .map((line, index) => (diffKinds[index] === undefined ? line : ` ${line.slice(1)}`))
          .join("\n")
      : code,
  ).split("\n");
  const gutterWidth = `${String(htmlLines.length).length}ch`;

  return (
    <pre
      className={cn(
        "overflow-x-auto bg-code py-4 font-mono text-sm leading-5 text-code-foreground [font-variant-ligatures:none]",
        className,
      )}
      style={style}
    >
      <code className="block min-w-max">
        {htmlLines.map((html, index) => {
          const diffKind = diffKinds[index];

          return (
            <span
              key={index}
              className={cn(
                "relative flex min-h-lh px-4 transition-opacity duration-300 ease-out",
                isLineDimmed?.(index) && "opacity-30",
                diffKind === "added" &&
                  "bg-code-added shadow-[inset_2px_0_0_0] shadow-code-added-bar",
                diffKind === "removed" &&
                  "bg-code-removed shadow-[inset_2px_0_0_0] shadow-code-removed-bar",
              )}
            >
              {diffKind !== undefined && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-y-0 start-2 font-medium select-none",
                    diffKind === "added" ? "text-code-added-bar" : "text-code-removed-bar",
                  )}
                >
                  {diffKind === "added" ? "+" : "-"}
                </span>
              )}
              {hasLineNumbers && (
                <span
                  aria-hidden="true"
                  className="shrink-0 pe-4 text-end text-code-line-number tabular-nums select-none"
                  style={{ width: `calc(${gutterWidth} + 1rem)` }}
                >
                  {index + 1}
                </span>
              )}
              <span
                // The code is a static string from this repository.
                // oxlint-disable-next-line react/no-danger
                dangerouslySetInnerHTML={{ __html: html }}
              />
            </span>
          );
        })}
      </code>
    </pre>
  );
}

/** The code once the diff is applied: removed lines dropped, "+" markers stripped. */
function getDiffResult(diff: string): string {
  return diff
    .split("\n")
    .filter((line) => !line.startsWith("-"))
    .map((line) => (line.startsWith("+") ? line.slice(1) : line))
    .join("\n");
}
