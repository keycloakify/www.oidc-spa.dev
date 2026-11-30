import { useTheme } from "#components/theme-provider";
import { cn } from "#lib/utils";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";

const options = [
  { value: "system", label: "System", Icon: MonitorIcon },
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
] as const;

/** Three-way theme switch, after Geist's Theme Switcher: one pill, the active option raised. */
export function ModeToggle(props: { className?: string }) {
  const { className } = props;
  const { theme, setTheme } = useTheme();

  return (
    <fieldset
      className={cn("flex h-9 items-center gap-0.5 rounded-button p-1 shadow-border", className)}
    >
      <legend className="sr-only">Theme</legend>
      {options.map(({ value, label, Icon }) => (
        <label
          key={value}
          title={label}
          className={cn(
            "relative flex size-7 cursor-pointer items-center justify-center rounded-chip text-subtle transition-[color,background-color] duration-150 ease-out hover:text-strong has-checked:bg-selected has-checked:text-strong has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
          )}
        >
          <input
            type="radio"
            name="theme"
            value={value}
            checked={theme === value}
            onChange={() => setTheme(value)}
            className="sr-only"
          />
          <Icon aria-hidden="true" className="size-3.5" />
          <span className="sr-only">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
