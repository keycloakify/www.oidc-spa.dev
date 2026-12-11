type WorkspaceBounds = {
  top: number;
  bottom: number;
  viewportHeight: number;
  headerBottom: number;
  scrollY: number;
  maxScrollY: number;
};

/** Reveal an interacted-with pane without disturbing one that is already fully visible. */
export function getWorkspaceScrollTarget({
  top,
  bottom,
  viewportHeight,
  headerBottom,
  scrollY,
  maxScrollY,
}: WorkspaceBounds): number | undefined {
  const inset = Math.max(0, headerBottom) + 12;
  if (top >= inset - 2 && bottom <= viewportHeight - 10) return;

  const target = Math.max(0, Math.min(maxScrollY, scrollY + top - inset));
  // Also avoid retrying an impossible alignment at the document's boundary.
  if (Math.abs(target - scrollY) <= 2) return;
  return target;
}
