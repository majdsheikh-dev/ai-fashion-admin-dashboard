"use client";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import { useId, useSyncExternalStore } from "react";

const choices = [
  ["light", Sun],
  ["dark", Moon],
  ["system", Monitor],
] as const;
const subscribe = () => () => {};

export function ThemeSelector() {
  const groupName = useId();
  const { theme, setTheme } = useTheme();
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return (
    <fieldset aria-label="Theme" className="flex shrink-0 rounded-lg border bg-background p-1">
      {choices.map(([value, Icon]) => {
        const label = value.charAt(0).toUpperCase() + value.slice(1);
        return (
          <label
            key={value}
            title={label}
            className="relative grid h-8 w-9 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground has-checked:bg-card has-checked:text-accent-foreground has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-ring"
          >
            <input
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              type="radio"
              name={groupName}
              aria-label={label}
              value={value}
              checked={ready && theme === value}
              onChange={() => setTheme(value)}
            />
            <Icon className="size-[17px]" aria-hidden="true" />
          </label>
        );
      })}
    </fieldset>
  );
}
