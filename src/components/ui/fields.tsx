"use client";
import type { ComponentProps } from "react";
import {
  Checkbox as CheckBox,
  Label as FieldLabel,
  Select as List,
  Switch as Toggle,
} from "radix-ui";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const field =
  "w-full min-w-0 rounded-md border border-input bg-field px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger focus:border-ring";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input data-slot="input" className={cn(field, "h-10", className)} {...props} />;
}
export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(field, "min-h-20 resize-y", className)}
      {...props}
    />
  );
}
export function Label({ className, ...props }: ComponentProps<typeof FieldLabel.Root>) {
  return <FieldLabel.Root className={cn("text-sm font-medium", className)} {...props} />;
}
export function Checkbox({ className, ...props }: ComponentProps<typeof CheckBox.Root>) {
  return (
    <CheckBox.Root
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-[5px] border border-input bg-field text-primary-foreground data-[state=checked]:border-primary data-[state=checked]:bg-primary disabled:opacity-60",
        className,
      )}
      {...props}
    >
      <CheckBox.Indicator>
        <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
      </CheckBox.Indicator>
    </CheckBox.Root>
  );
}
export function Switch({ className, ...props }: ComponentProps<typeof Toggle.Root>) {
  return (
    <Toggle.Root
      className={cn(
        "h-6 w-11 shrink-0 rounded-full bg-input px-0.5 transition-colors data-[state=checked]:bg-primary disabled:opacity-60",
        className,
      )}
      {...props}
    >
      <Toggle.Thumb className="block size-5 rounded-full bg-primary-foreground shadow-sm transition-transform data-[state=checked]:translate-x-5 rtl:data-[state=checked]:-translate-x-5" />
    </Toggle.Root>
  );
}

type SelectProps = ComponentProps<typeof List.Root> & {
  id: string;
  placeholder: string;
  options: readonly { label: string; value: string }[];
};

// Radix hides background content from assistive technology while the list is
// open. Also take the underlying controls out of the browser's focus order.
function isolateList(list: HTMLDivElement | null) {
  if (!list?.isConnected) return;
  const background = Array.from(list.ownerDocument.body.children).filter(
    (element): element is HTMLElement =>
      element instanceof HTMLElement &&
      !element.inert &&
      !element.contains(list) &&
      !element.matches("script, style, link, [aria-live], [data-radix-focus-guard]") &&
      !element.querySelector("[aria-live]"),
  );
  for (const element of background) element.inert = true;
  return () => {
    for (const element of background) element.inert = false;
  };
}

export function Select({ id, placeholder, options, ...props }: SelectProps) {
  return (
    <List.Root {...props}>
      <List.Trigger
        id={id}
        className={cn(
          field,
          "flex h-10 items-center justify-between gap-2 text-start data-[placeholder]:text-muted-foreground [&>span]:truncate",
        )}
      >
        <List.Value placeholder={placeholder} />
        <List.Icon asChild>
          <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
        </List.Icon>
      </List.Trigger>
      <List.Portal>
        <List.Content
          ref={isolateList}
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          className="enter z-50 max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) rounded-md border bg-popover p-1 text-popover-foreground shadow-lg"
        >
          <List.Viewport>
            {options.map(({ value, label }) => (
              <List.Item
                className="flex min-h-9 items-center justify-between rounded-sm px-3 text-sm data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                key={value}
                value={value}
              >
                <List.ItemText>{label}</List.ItemText>
                <List.ItemIndicator>
                  <Check className="size-4" aria-hidden="true" />
                </List.ItemIndicator>
              </List.Item>
            ))}
          </List.Viewport>
        </List.Content>
      </List.Portal>
    </List.Root>
  );
}
