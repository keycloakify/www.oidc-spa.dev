import { buildFileTree, type FileNode } from "#lib/example-source";
import { cn } from "#lib/utils";
import { Link } from "@tanstack/react-router";
import { ChevronRightIcon, FileCodeIcon, FileIcon, FileJsonIcon, FolderIcon } from "lucide-react";
import { useMemo } from "react";

export function SourceFileIcon({ name }: { name: string }) {
  const Icon = /\.(json|webmanifest)$/.test(name)
    ? FileJsonIcon
    : /\.(tsx?|jsx?|vue|html|css)$/.test(name)
      ? FileCodeIcon
      : FileIcon;
  return (
    <Icon
      aria-hidden="true"
      className={cn(
        "size-3.5 shrink-0",
        /\.[jt]sx?$/.test(name) ? "text-brand" : "text-muted-foreground",
      )}
    />
  );
}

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
      className="min-h-0 w-40 shrink-0 overflow-auto border-r bg-muted/25 py-3 xl:w-48"
    >
      <div className="mb-2 flex items-center gap-1 px-3 font-mono text-[0.6875rem] font-semibold tracking-wider text-muted-foreground uppercase">
        <ChevronRightIcon aria-hidden="true" className="size-3 shrink-0 rotate-90" />
        <span className="truncate" title={id}>
          {id}
        </span>
      </div>
      <FileList nodes={tree} id={id} source={source} depth={0} />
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
    <ul>
      {nodes.map((node) => (
        <li key={node.path}>
          {node.children ? (
            <details
              className="group/folder"
              open={source.startsWith(`${node.path}/`) || (depth === 0 && node.name === "src")}
            >
              <summary
                className="source-folder flex cursor-pointer list-none items-center gap-1.5 py-1.5 pr-2 text-xs text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                style={{ paddingLeft: 12 + depth * 12 }}
              >
                <ChevronRightIcon aria-hidden="true" className="folder-chevron size-3 shrink-0" />
                <FolderIcon aria-hidden="true" className="size-3.5 shrink-0" />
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
                "flex items-center gap-2 border-l-2 py-1.5 pr-2 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                source === node.path
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              style={{ paddingLeft: 24 + depth * 12 }}
            >
              <SourceFileIcon name={node.name} />
              <span className="truncate">{node.name}</span>
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
