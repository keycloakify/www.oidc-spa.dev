import { cn } from "#lib/utils";
import { CheckIcon, type LucideIcon } from "lucide-react";

/** Features with a 20px icon, a title and a description. */
export function FeatureList(props: {
  items: { Icon: LucideIcon; title: string; description: React.ReactNode }[];
  className?: string;
}) {
  const { items, className } = props;

  return (
    <ul className={cn("flex flex-col gap-6", className)}>
      {items.map(({ Icon, title, description }) => (
        <li key={title} className="flex items-start gap-4">
          <Icon aria-hidden="true" className="size-5 shrink-0 text-brand" />
          <div className="flex flex-col gap-1">
            <span className="text-card-title font-medium text-strong">{title}</span>
            <span className="text-sm text-pretty text-default">{description}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Short points, one line each, with a 14px icon. Checks by default. */
export function CheckList(props: {
  items: { key: string; content: React.ReactNode; Icon?: LucideIcon; isMuted?: boolean }[];
  className?: string;
}) {
  const { items, className } = props;

  return (
    <ul className={cn("flex flex-col gap-2", className)}>
      {items.map(({ key, content, Icon = CheckIcon, isMuted = false }) => (
        <li key={key} className="flex items-start gap-2.5 text-sm text-strong">
          <Icon
            aria-hidden="true"
            className={cn("mt-0.75 size-3.5 shrink-0", isMuted ? "text-subtle" : "text-brand")}
          />
          <span className="text-pretty">{content}</span>
        </li>
      ))}
    </ul>
  );
}
