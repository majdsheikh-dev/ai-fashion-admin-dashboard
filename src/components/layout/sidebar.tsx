"use client";
import Link, { useLinkStatus } from "next/link";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/feedback";
import { useEffect, useState, useRef } from "react";
import { Dialog } from "radix-ui";
import { CodeXml, Menu, X } from "lucide-react";
import { groups, destinations, type Destination } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { IconButton } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/navigation";
import { ThemeSelector } from "@/components/shared/theme-selector";
import { ModuleIcon } from "./module-icon";

type NavigationProps = {
  appName: string;
  current: Destination | undefined;
  collapsed?: boolean;
  onNavigate?: () => void;
};

function LinkFeedback() {
  const { pending } = useLinkStatus();
  return pending ? (
    <span
      aria-hidden="true"
      className="absolute inset-y-0 start-0 flex items-center text-accent-foreground"
    >
      <Spinner className="size-3" />
    </span>
  ) : null;
}
function Navigation({ appName, current, collapsed = false, onNavigate }: NavigationProps) {
  const router = useRouter();
  const panelRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const panel = panelRef.current;
    const active = panel?.querySelector("[aria-current=page]");
    if (!panel || !active) return;
    const bounds = panel.getBoundingClientRect(),
      row = active.getBoundingClientRect();
    if (row.bottom > bounds.bottom || row.top < bounds.top)
      panel.scrollTop += row.top - bounds.top - (bounds.height - row.height) / 2;
  }, [current, collapsed]);
  return (
    <>
      <div
        className={cn(
          "flex min-h-[4.5rem] items-center gap-3 border-b border-sidebar-border",
          collapsed ? "justify-center" : "px-5",
          onNavigate && "pe-14",
        )}
      >
        <span className="logo size-9 shrink-0" aria-hidden="true" />
        <div className={collapsed ? "sr-only" : "min-w-0"}>
          <p className="text-[15px] leading-5 font-semibold tracking-tight wrap-anywhere">
            {appName}
          </p>
          <p className="text-xs text-muted-foreground">Admin Dashboard</p>
        </div>
      </div>
      <nav
        ref={panelRef}
        aria-label="Dashboard"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-width:thin]"
      >
        {groups.map((group) => (
          <div
            key={group}
            className={
              collapsed
                ? "mt-2 border-t pt-2 first:mt-0 first:border-none first:pt-0"
                : "mt-4 first:mt-0"
            }
          >
            <p
              className={
                collapsed
                  ? "sr-only"
                  : "mb-1.5 px-3 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase"
              }
            >
              {group}
            </p>
            <ul className="space-y-0.5">
              {destinations
                .filter((item) => item.group === group)
                .map((item) => {
                  const active = item.href === current?.href;
                  const link = (
                    <Link
                      tabIndex={0}
                      href={item.href}
                      prefetch={false}
                      onFocus={() => {
                        if (!active) router.prefetch(item.href);
                      }}
                      onPointerEnter={(event) => {
                        if (!active && event.pointerType === "mouse")
                          router.prefetch(item.href);
                      }}
                      aria-current={active ? "page" : undefined}
                      {...(onNavigate ? { onNavigate } : {})}
                      className={cn(
                        "relative flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors focus-visible:-outline-offset-2 lg:min-h-9",
                        active
                          ? "bg-sidebar-accent font-semibold text-accent-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        collapsed && "justify-center px-0",
                      )}
                    >
                      <LinkFeedback />
                      <ModuleIcon href={item.href} className="size-[18px] shrink-0" />
                      <span className={collapsed ? "sr-only" : "wrap-anywhere"}>
                        {item.label}
                      </span>
                    </Link>
                  );
                  return (
                    <li key={item.href}>
                      {collapsed ? <Tooltip content={item.label}>{link}</Tooltip> : link}
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </nav>
      <div
        className={cn(
          "flex min-h-16 shrink-0 items-center justify-between gap-2 border-t border-sidebar-border px-5",
          collapsed && "justify-center px-0",
        )}
      >
        <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <CodeXml aria-hidden="true" className="size-4 text-accent-foreground" />
          <span className={collapsed ? "sr-only" : ""}>Development</span>
        </span>
        {onNavigate && (
          <div className="sm:hidden">
            <ThemeSelector />
          </div>
        )}
      </div>
    </>
  );
}

const panel = "flex h-dvh flex-col bg-sidebar text-sidebar-foreground";
export function Sidebar(props: NavigationProps) {
  return (
    <aside
      id="desktop-sidebar"
      aria-label="Workspace sidebar"
      className={cn(
        panel,
        "sticky top-0 hidden shrink-0 border-e border-sidebar-border lg:flex",
        props.collapsed ? "w-[4.75rem]" : "w-[17rem]",
      )}
    >
      <Navigation {...props} />
    </aside>
  );
}

export function MobileDrawer({ appName, current }: NavigationProps) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 64rem)");
    const close = () => {
      if (wide.matches) setOpen(false);
    };
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, [open]);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <IconButton label="Open navigation" className="size-11 lg:hidden">
          <Menu />
        </IconButton>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
        <Dialog.Content
          className={cn(panel, "fixed start-0 top-0 z-50 w-[min(20rem,92vw)] shadow-lg")}
        >
          <Dialog.Title className="sr-only">Navigation</Dialog.Title>
          <Dialog.Description className="sr-only">
            Choose a dashboard module.
          </Dialog.Description>
          <Dialog.Close asChild>
            <IconButton className="absolute end-2 top-3.5 size-11" label="Close navigation">
              <X />
            </IconButton>
          </Dialog.Close>
          <Navigation appName={appName} current={current} onNavigate={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
