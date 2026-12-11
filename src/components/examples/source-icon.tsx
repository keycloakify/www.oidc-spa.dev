import spriteUrl from "../../assets/explorer-icons.gen.svg?url&no-inline";
import { getIconResourceKey } from "#lib/example-source";
import {
  defaultFile,
  defaultFolder,
  fileIcons,
  folderIcons,
  rootFolder,
  type ExplorerFolderIcons,
  type ExplorerIcon,
} from "#lib/explorer-icons.gen";
import { cn } from "#lib/utils";

function MaterialIcon({ icon, className }: { icon: ExplorerIcon; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 16 16"
      className={cn("size-4 shrink-0", className)}
    >
      <use
        className={icon[0] !== icon[1] ? "source-icon-dark" : undefined}
        href={`${spriteUrl}#${icon[0]}`}
        width="16"
        height="16"
      />
      {icon[0] !== icon[1] && (
        <use
          className="source-icon-light"
          href={`${spriteUrl}#${icon[1]}`}
          width="16"
          height="16"
        />
      )}
    </svg>
  );
}

export function SourceFileIcon({ path }: { path: string }) {
  return <MaterialIcon icon={fileIcons[getIconResourceKey(path)] ?? defaultFile} />;
}

export function SourceFolderIcon({ path }: { path?: string }) {
  const icons: ExplorerFolderIcons =
    path === undefined ? rootFolder : (folderIcons[getIconResourceKey(path)] ?? defaultFolder);
  return (
    <>
      <MaterialIcon icon={icons.closed} className="source-folder-closed" />
      <MaterialIcon icon={icons.open} className="source-folder-open" />
    </>
  );
}
