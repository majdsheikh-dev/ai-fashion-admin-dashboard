"use client";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Avatar as Profile, DropdownMenu as Menu, Tabs as Tab, Tooltip as Tip } from "radix-ui";
import { cn } from "@/lib/utils";

export function Avatar({ initials, label }: { initials: string; label: string }) {
  return (
    <Profile.Root
      role="img"
      aria-label={label}
      className="inline-grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground"
    >
      <Profile.Fallback>{initials}</Profile.Fallback>
    </Profile.Root>
  );
}

export const TooltipProvider = Tip.Provider;
export function Tooltip({ children, content }: { children: ReactElement; content: string }) {
  return (
    <Tip.Root>
      <Tip.Trigger asChild>{children}</Tip.Trigger>
      <Tip.Portal>
        <Tip.Content
          sideOffset={8}
          collisionPadding={8}
          className="z-50 rounded-md bg-foreground px-3 py-2 text-xs text-background shadow-lg"
        >
          {content}
        </Tip.Content>
      </Tip.Portal>
    </Tip.Root>
  );
}

export function DropdownMenu({
  trigger,
  children,
}: {
  trigger: ReactElement;
  children: ReactNode;
}) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild>{trigger}</Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          sideOffset={6}
          collisionPadding={12}
          align="end"
          className="enter z-50 min-w-44 rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
        >
          {children}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
export function DropdownMenuItem({ className, ...props }: ComponentProps<typeof Menu.Item>) {
  return (
    <Menu.Item
      className={cn(
        "flex min-h-10 items-center gap-2 rounded-sm px-3 text-sm data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export const Tabs = Tab.Root;
export function TabsList({ className, ...props }: ComponentProps<typeof Tab.List>) {
  return <Tab.List className={cn("flex flex-wrap gap-x-6 border-b", className)} {...props} />;
}
export function TabsTrigger({ className, ...props }: ComponentProps<typeof Tab.Trigger>) {
  return (
    <Tab.Trigger
      className={cn(
        "-mb-px flex min-h-12 items-center justify-center gap-2 border-b-2 border-transparent px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=active]:border-brand data-[state=active]:text-accent-foreground [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  );
}
export function TabsContent({ className, ...props }: ComponentProps<typeof Tab.Content>) {
  return <Tab.Content className={cn("mt-6", className)} {...props} />;
}
