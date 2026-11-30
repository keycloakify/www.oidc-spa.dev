import { Reveal } from "#components/reveal";
import { sectionClassName } from "#lib/section";
import { cn } from "#lib/utils";

/**
 * Two-column section: text on one side, the visual on the other. Sections alternate
 * `textSide` down the page. Below the breakpoint the columns stack, text first.
 *
 * The visual side is moved with `order` only from the breakpoint up; the DOM (and so
 * the reading and tab order) is always text, then visual.
 */
export function SplitSection(props: {
  id?: string;
  /** Which column holds the text, from the breakpoint up. */
  textSide: "start" | "end";
  text: React.ReactNode;
  visual: React.ReactNode;
  /** Share of the width the visual takes. "wide" suits big diagrams. */
  visualWidth?: "default" | "wide";
  /** Which column stays in view while the other one scrolls past. */
  sticky?: "text" | "visual" | "none";
  /** Where the columns go side by side. "xl" for visuals that need the room. */
  breakpoint?: "lg" | "xl";
}) {
  const {
    id,
    textSide,
    text,
    visual,
    visualWidth = "default",
    sticky = "text",
    breakpoint = "lg",
  } = props;

  const isTextEnd = textSide === "end";
  const isLg = breakpoint === "lg";

  // Spelled out in full so Tailwind sees every class.
  const columns = isLg
    ? visualWidth === "wide"
      ? isTextEnd
        ? "lg:grid-cols-[minmax(0,9fr)_minmax(0,3fr)]"
        : "lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]"
      : isTextEnd
        ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
        : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    : visualWidth === "wide"
      ? isTextEnd
        ? "xl:grid-cols-[minmax(0,9fr)_minmax(0,3fr)]"
        : "xl:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]"
      : isTextEnd
        ? "xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
        : "xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]";
  const stickyClassName = isLg
    ? "lg:sticky lg:top-24 lg:self-start"
    : "xl:sticky xl:top-24 xl:self-start";

  return (
    <section id={id} className={sectionClassName}>
      <div className={cn("grid gap-10", isLg ? "lg:gap-16" : "xl:gap-16", columns)}>
        <Reveal
          className={cn(
            "flex min-w-0 flex-col gap-6",
            sticky === "text" && stickyClassName,
            isTextEnd && (isLg ? "lg:order-2" : "xl:order-2"),
          )}
        >
          {text}
        </Reveal>
        <Reveal
          className={cn(
            "flex min-w-0 flex-col gap-3",
            sticky === "visual" && stickyClassName,
            isTextEnd && (isLg ? "lg:order-1" : "xl:order-1"),
          )}
        >
          {visual}
        </Reveal>
      </div>
    </section>
  );
}
