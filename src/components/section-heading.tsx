import { cn } from "#lib/utils";

/** Title and lead paragraph shared by every section. */
export function SectionHeading(props: {
  title: React.ReactNode;
  children?: React.ReactNode;
  align?: "center" | "start";
  /** 3 inside a pillar, whose intro holds the h2. */
  level?: 2 | 3;
  className?: string;
}) {
  const { title, children, align = "center", level = 2, className } = props;
  const Heading = level === 2 ? "h2" : "h3";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "mx-auto max-w-3xl items-center text-center" : "items-start",
        className,
      )}
    >
      <Heading className="text-title font-medium text-balance text-strong sm:text-title-lg">
        {title}
      </Heading>
      {children !== undefined && (
        <div className="flex max-w-2xl flex-col gap-3 text-lead text-pretty text-default">
          {children}
        </div>
      )}
    </div>
  );
}
