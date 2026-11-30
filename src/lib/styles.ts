/**
 * Class names shared by several components, so the same kind of element looks the same
 * everywhere. Each one is listed on the /design page.
 */

/** Card and tile: white, hairline border, 16px radius (rounded-card). Add padding where it's used, p-5 by default. */
export const cardClassName = "rounded-card border bg-background text-strong";

/** Same card, for one that is a link or a button: the border darkens on hover. */
export const interactiveCardClassName =
  "rounded-card border bg-background text-strong transition-colors duration-150 ease-out outline-none hover:border-border-strong focus-visible:ring-3 focus-visible:ring-ring/50";

/** A small selectable or linked label: picker options, tool names. */
export function chipClassName(isSelected = false) {
  return [
    "flex items-center gap-2 rounded-control border px-2.5 py-1 text-sm transition-colors duration-150 ease-out outline-none focus-visible:ring-3 focus-visible:ring-ring/50 has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
    isSelected
      ? "border-brand/40 bg-primary/8 text-brand hover:bg-primary/12"
      : "bg-background text-default hover:border-border-strong hover:text-strong",
  ].join(" ");
}

/** A short value in monospace inside running UI: an audience, a URL. */
export const inlineCodeClassName =
  "rounded-chip border bg-background px-1.5 py-0.5 font-mono text-xs text-default";

/** The floating panel of every popover: definitions, logo details. */
export const popoverPopupClassName =
  "flex w-80 max-w-[calc(100vw-2rem)] origin-(--transform-origin) flex-col gap-2 rounded-menu bg-popover p-3 text-sm text-pretty text-strong shadow-menu transition-[opacity,scale] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0";
