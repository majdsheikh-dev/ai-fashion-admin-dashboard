"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { ArrowRight, CornerDownLeft, Search, X } from "lucide-react";
import { destinationFor, searchDestinations, type DashboardPath } from "@/config/navigation";
import { Button, IconButton } from "@/components/ui/button";
import { ModuleIcon } from "./module-icon";

function SearchPanel({ close }: { close: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const results = searchDestinations(query);
  const id = useId();
  const active = results[index];

  useEffect(() => {
    document.getElementById(`${id}-${index}`)?.scrollIntoView({ block: "nearest" });
  }, [id, index, query]);

  function navigate(href: DashboardPath) {
    const destination = destinationFor(href);
    if (!destination) return;
    close();
    router.push(destination.href);
  }

  return (
    <>
      <Dialog.Title className="sr-only">Search modules</Dialog.Title>
      <Dialog.Description className="sr-only">
        Type a module name or keyword. Use arrow keys to select and Enter to open.
      </Dialog.Description>
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          maxLength={96}
          type="text"
          autoComplete="off"
          role="combobox"
          aria-label="Search modules"
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={id}
          aria-activedescendant={active ? `${id}-${index}` : undefined}
          placeholder="Search modules…"
          value={query}
          className="min-w-0 flex-1 rounded-sm bg-transparent p-1 text-base placeholder:text-muted-foreground"
          onChange={(event) => {
            setQuery(event.target.value);
            setIndex(0);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || !active) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const direction = event.key === "ArrowDown" ? 1 : -1;
              setIndex((index + direction + results.length) % results.length);
            } else if (event.key === "Enter") {
              event.preventDefault();
              navigate(active.href);
            }
          }}
        />
        <Dialog.Close asChild>
          <IconButton label="Close search">
            <X />
          </IconButton>
        </Dialog.Close>
      </div>
      <p
        role="status"
        className={results.length ? "sr-only" : "p-6 text-center text-sm text-muted-foreground"}
      >
        {results.length
          ? `${results.length} results`
          : "No modules found. Try another keyword."}
      </p>
      <div
        id={id}
        role="listbox"
        aria-label="Modules"
        className="max-h-[min(48dvh,23rem)] overflow-y-auto overscroll-contain p-2"
      >
        {results.map((item, i) => (
          <button
            type="button"
            role="option"
            aria-selected={i === index}
            tabIndex={-1}
            id={`${id}-${i}`}
            key={item.href}
            className="flex min-h-12 w-full items-center gap-3 rounded-md px-3 py-2 text-start text-sm hover:bg-muted aria-selected:bg-accent aria-selected:text-accent-foreground"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => navigate(item.href)}
          >
            <ModuleIcon href={item.href} className="size-[18px] shrink-0" />
            <span className="flex-1 font-medium">{item.label}</span>
            <span className="hidden text-xs text-muted-foreground sm:inline">{item.group}</span>
            {i === index && <CornerDownLeft className="size-4" aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-4 border-t px-5 py-3 text-xs text-muted-foreground">
        <span>↑ ↓ Navigate</span>
        <span>Enter Open</span>
        <span>Esc Close</span>
      </div>
    </>
  );
}

export function NavigationSearch({ launcher = false }: { launcher?: boolean }) {
  const [open, setOpen] = useState(false);
  const shortcutOrigin = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (launcher) return;
    function shortcut(event: KeyboardEvent) {
      if (
        !(event.ctrlKey || event.metaKey) ||
        event.altKey ||
        event.shiftKey ||
        event.key.toLowerCase() !== "k" ||
        event.isComposing ||
        event.defaultPrevented
      )
        return;
      if (document.querySelector('[role="dialog"],[role="alertdialog"],[role="menu"]')) return;
      event.preventDefault();
      shortcutOrigin.current =
        document.activeElement instanceof HTMLElement &&
        document.activeElement !== document.body
          ? document.activeElement
          : null;
      setOpen(true);
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [launcher]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        {launcher ? (
          <Button>
            Browse modules
            <ArrowRight className="rtl:rotate-180" />
          </Button>
        ) : (
          <button
            type="button"
            aria-keyshortcuts="Control+k Meta+k"
            className="flex size-11 items-center justify-center gap-2 rounded-md text-sm text-muted-foreground hover:bg-muted xl:h-10 xl:w-56 xl:justify-start xl:border xl:bg-field xl:px-3"
          >
            <Search className="size-[17px]" aria-hidden="true" />
            <span className="max-xl:sr-only">Search modules</span>
            <kbd className="ms-auto hidden rounded border bg-card px-1.5 py-0.5 font-sans text-xs xl:block">
              Ctrl K
            </kbd>
          </button>
        )}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
        <Dialog.Content
          onCloseAutoFocus={(event) => {
            const origin = shortcutOrigin.current;
            shortcutOrigin.current = null;
            if (origin?.isConnected) {
              event.preventDefault();
              origin.focus();
            }
          }}
          className="enter fixed inset-x-3 top-[10dvh] z-50 mx-auto max-h-[85dvh] max-w-xl overflow-y-auto rounded-xl border bg-popover text-popover-foreground shadow-lg sm:top-[15dvh]"
        >
          <SearchPanel close={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
