"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Bell,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserRound,
} from "lucide-react";
import { destinationFor, modules, type Destination } from "@/config/navigation";
import { ThemeSelector } from "@/components/shared/theme-selector";
import { IconButton, buttonVariants } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuItem, TooltipProvider } from "@/components/ui/navigation";
import { cn } from "@/lib/utils";
import { MobileDrawer, Sidebar } from "./sidebar";
import { NavigationSearch } from "./navigation-search";

function Breadcrumbs({
  current,
  detail,
}: {
  current: Destination | undefined;
  detail: string | undefined;
}) {
  if (!current) return null;
  return (
    <nav
      aria-label="Breadcrumb"
      className="min-w-0 text-sm max-md:order-last max-md:w-full max-md:px-2 max-md:pb-2 md:flex-1"
    >
      <ol className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        {current.href !== modules.overview.href && (
          <li className="flex items-center gap-2 text-muted-foreground">
            <Link tabIndex={0} href={modules.overview.href} className="hover:text-foreground">
              {modules.overview.label}
            </Link>
            <ChevronRight className="size-3.5 rtl:rotate-180" aria-hidden="true" />
          </li>
        )}
        <li className="flex items-center gap-2 text-muted-foreground">
          {current.group}
          <ChevronRight className="size-3.5 rtl:rotate-180" aria-hidden="true" />
        </li>
        {detail && (
          <li className="flex items-center gap-2 text-muted-foreground">
            <Link className="hover:text-foreground" href={current.href}>
              {current.label}
            </Link>
            <ChevronRight className="size-3.5 rtl:rotate-180" aria-hidden="true" />
          </li>
        )}
        <li aria-current="page" className="font-medium">
          {detail ?? current.label}
        </li>
      </ol>
    </nav>
  );
}

function AccountMenu() {
  return (
    <DropdownMenu
      trigger={
        <button
          type="button"
          aria-label="Development account preview"
          className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md p-1 text-sm font-medium hover:bg-muted"
        >
          <span className="grid size-8 place-items-center rounded-full bg-secondary text-secondary-foreground">
            <UserRound className="size-[17px]" aria-hidden="true" />
          </span>
          <span className="hidden xl:inline">Preview</span>
          <ChevronDown
            className="hidden size-4 text-muted-foreground xl:block"
            aria-hidden="true"
          />
        </button>
      }
    >
      <div className="border-b px-3 py-2 text-sm">
        <p className="font-medium">Account preview</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Development only. No active session.
        </p>
      </div>
      <DropdownMenuItem asChild>
        <Link href={modules.settings.href}>
          <Settings aria-hidden="true" />
          {modules.settings.label}
        </Link>
      </DropdownMenuItem>
    </DropdownMenu>
  );
}

export function DashboardShell({
  appName,
  children,
}: {
  appName: string;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const path = usePathname();
  const user = /^\/dashboard\/users\/usr_[a-z0-9]{8}$/.test(path);
  const wardrobe =
    path === modules.wardrobes.href + "/taxonomy"
      ? "Taxonomy"
      : path === modules.wardrobes.href + "/review"
        ? "Review queue"
        : /^\/dashboard\/wardrobes\/items\/gmt_[a-z0-9]{8}$/.test(path)
          ? "Garment details"
          : undefined;
  const audit = /^\/dashboard\/audit-logs\/aud_\d{3}$/.test(path);
  const detail = audit ? "Audit event" : user ? "User details" : wardrobe;
  const current = audit
    ? modules.audit
    : user
      ? modules.users
      : wardrobe
        ? modules.wardrobes
        : destinationFor(path);
  const Toggle = collapsed ? PanelLeftOpen : PanelLeftClose;
  return (
    <TooltipProvider delayDuration={250}>
      <a
        tabIndex={0}
        className="fixed start-3 top-3 z-50 -translate-y-[200%] rounded-md bg-primary px-4 py-2 text-primary-foreground focus:translate-y-0"
        href="#dashboard-content"
      >
        Skip to content
      </a>
      <div className="flex min-h-dvh">
        <Sidebar appName={appName} current={current} collapsed={collapsed} />
        <div className="min-w-0 flex-1">
          <header className="flex min-h-[4.5rem] flex-wrap items-center gap-x-2 gap-y-1 border-b bg-surface px-2 py-2 sm:px-5 lg:px-7">
            <MobileDrawer appName={appName} current={current} />
            <div className="flex items-center gap-2 md:hidden">
              <span className="logo size-8" aria-hidden="true" />
              <span
                className="text-xs font-medium text-muted-foreground min-[360px]:hidden"
                aria-hidden="true"
              >
                Dev
              </span>
              <span className="text-xs font-medium text-muted-foreground max-[360px]:sr-only">
                Development
              </span>
            </div>
            <IconButton
              label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-controls="desktop-sidebar"
              aria-expanded={!collapsed}
              className="hidden text-muted-foreground lg:inline-flex"
              onClick={() => setCollapsed((v) => !v)}
            >
              <Toggle className="rtl:rotate-180" />
            </IconButton>
            <span className="me-2 hidden h-5 border-s md:block" aria-hidden="true" />
            <Breadcrumbs current={current} detail={detail} />
            <div className="ms-auto flex items-center gap-1 xl:gap-3">
              <NavigationSearch />
              <div className="hidden sm:block">
                <ThemeSelector />
              </div>
              <Link
                tabIndex={0}
                aria-label={modules.notifications.label}
                href={modules.notifications.href}
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon" }),
                  "size-11 text-muted-foreground",
                )}
              >
                <Bell aria-hidden="true" />
              </Link>
              <span className="hidden h-6 border-s sm:block" aria-hidden="true" />
              <AccountMenu />
            </div>
          </header>
          <main
            id="dashboard-content"
            tabIndex={-1}
            className="mx-auto max-w-[86rem] scroll-mt-4 px-4 py-6 focus-visible:-outline-offset-4 sm:p-8 xl:p-10"
          >
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
