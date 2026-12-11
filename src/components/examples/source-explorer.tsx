import { buildFileTree, type FileNode } from "#lib/example-source";
import { cn } from "#lib/utils";
import { Link } from "@tanstack/react-router";
import { ChevronRightIcon } from "lucide-react";
import { useMemo, type CSSProperties } from "react";
import { SourceFileIcon, SourceFolderIcon } from "./source-icon";

export function SourceExplorer({
  id,
  files,
  source,
}: {
  id: string;
  files: string[];
  source: string;
}) {
  const tree = useMemo(() => buildFileTree(files), [files]);
  return (
    <nav
      aria-label="Source files"
      className="min-h-0 w-40 shrink-0 overflow-auto border-r bg-muted/25 py-2 font-sans sm:w-48 xl:w-56"
    >
      <details open>
        <summary className="source-folder mb-1 flex h-7 cursor-pointer list-none items-center gap-1.5 px-2 text-[0.6875rem] font-semibold tracking-wide text-foreground uppercase focus-visible:outline-2 focus-visible:outline-ring">
          <ChevronRightIcon aria-hidden="true" className="folder-chevron size-3 shrink-0" />
          <SourceFolderIcon />
          <span className="truncate" title={id}>
            {id}
          </span>
        </summary>
        <FileList nodes={tree} id={id} source={source} depth={0} />
      </details>
    </nav>
  );
}

function FileList({
  nodes,
  id,
  source,
  depth,
}: {
  nodes: FileNode[];
  id: string;
  source: string;
  depth: number;
}) {
  return (
    <ul
      className={depth > 0 ? "source-tree-branch" : undefined}
      style={
        depth > 0
          ? ({ "--tree-guide-left": `${14 + (depth - 1) * 12}px` } as CSSProperties)
          : undefined
      }
    >
      {nodes.map((node) => (
        <li key={node.path}>
          {node.children ? (
            <details
              className="group/folder"
              open={source.startsWith(`${node.path}/`) || (depth === 0 && node.name === "src")}
            >
              <summary
                className="source-folder flex h-6 cursor-pointer list-none items-center gap-1.5 pr-2 text-[0.8125rem] text-foreground/85 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                style={{ paddingLeft: 8 + depth * 12 }}
                title={node.path}
              >
                <ChevronRightIcon aria-hidden="true" className="folder-chevron size-3 shrink-0" />
                <SourceFolderIcon path={node.path} />
                <span className="truncate">{node.name}</span>
              </summary>
              <FileList nodes={node.children} id={id} source={source} depth={depth + 1} />
            </details>
          ) : (
            <Link
              to="/examples/$example"
              params={{ example: id }}
              search={{ source: node.path }}
              preload={false}
              resetScroll={false}
              activeOptions={{ exact: true }}
              aria-current={source === node.path ? "page" : undefined}
              title={node.path}
              className={cn(
                "flex h-6 items-center gap-1.5 border-l-2 pr-2 text-[0.8125rem] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                source === node.path
                  ? "border-primary bg-primary/10 font-medium text-foreground"
                  : "border-transparent text-foreground/85 hover:bg-muted hover:text-foreground",
              )}
              style={{ paddingLeft: 24 + depth * 12 }}
            >
              <SourceFileIcon path={node.path} />
              <span className="truncate">{node.name}</span>
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
