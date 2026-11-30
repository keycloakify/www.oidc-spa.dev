import { Reveal } from "#components/reveal";
import { sectionClassName } from "#lib/section";
import { cn } from "#lib/utils";

/**
 * Opens one of the four pillars the features are grouped in. Bigger than a
 * section title, centered, and followed by the pillar's sections.
 */
export function PillarIntro(props: { id: string; title: string; children: React.ReactNode }) {
  const { id, title, children } = props;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(sectionClassName, "pb-0 sm:pb-0")}
    >
      <Reveal className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
        <h2
          id={`${id}-title`}
          className="text-display font-medium text-balance text-strong sm:text-display-md"
        >
          {title}
        </h2>
        <p className="max-w-2xl text-lead text-pretty text-default sm:text-lead-lg">{children}</p>
      </Reveal>
    </section>
  );
}
